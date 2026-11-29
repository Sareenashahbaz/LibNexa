import { useEffect, useState } from "react";
import memberPortalService from "../../services/memberPortalService";
import Card from "../../components/ui/Card";
import bookService from "../../services/bookService";
import Loader from "../../components/ui/Loader";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { useFeedback } from "../../context/FeedbackContext";
import "./MemberBooks.css";

function MemberBooks() {
  const [books, setBooks] = useState([]);
  const [member, setMember] = useState(null);
  const [userTransactions, setUserTransactions] = useState([]);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [borrowing, setBorrowing] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const { notify } = useFeedback();

  // Backend base URL for book cover images
  const API_BASE_URL = "https://libnexa-production.up.railway.app";

  // Build the correct book cover URL
  const getBookCoverUrl = (coverImage) => {
    if (!coverImage) {
      return null;
    }

    if (
      coverImage.startsWith("http://") ||
      coverImage.startsWith("https://")
    ) {
      return coverImage;
    }

    const normalizedPath = coverImage.startsWith("/")
      ? coverImage
      : `/${coverImage}`;

    return `${API_BASE_URL}${normalizedPath}`;
  };

  // Load member profile & user transactions
  useEffect(() => {
    const loadMemberData = async () => {
      try {
        const [memberData, txData] = await Promise.all([
          memberPortalService.getProfile().catch(() => null),
          memberPortalService.getBorrowedBooks().catch(() => []),
        ]);
        if (memberData) setMember(memberData);
        if (Array.isArray(txData)) setUserTransactions(txData);
      } catch (error) {
        console.error("Member data error:", error);
      }
    };

    loadMemberData();
  }, []);

  const refreshUserTransactions = async () => {
    try {
      const txData = await memberPortalService.getBorrowedBooks();
      if (Array.isArray(txData)) setUserTransactions(txData);
    } catch (err) {
      console.error("Failed to refresh user transactions", err);
    }
  };

  // Load books
  const loadBooks = async () => {
    try {
      setLoading(true);

      let data;
      if (search.trim()) {
        data = await bookService.search(search);
      } else {
        data = await bookService.getAll();
      }

      setBooks(data);
      await refreshUserTransactions();
    } catch (error) {
      console.error("Books loading error:", error);
      setBooks([]);
    } finally {
      setLoading(false);
    }
  };

  // Search debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Reload books whenever search changes
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const [data, txData] = await Promise.all([
          search.trim() ? bookService.search(search) : bookService.getAll(),
          memberPortalService.getBorrowedBooks().catch(() => []),
        ]);
        if (!cancelled) {
          setBooks(data);
          if (Array.isArray(txData)) setUserTransactions(txData);
        }
      } catch (error) {
        console.error("Books loading error:", error);
        if (!cancelled) setBooks([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [search]);

  // Borrow book
  const handleBorrow = async (book) => {
    if (!member) {
      notify("Member profile is still loading. Please try again.", "error");
      return;
    }

    setConfirmation({ type: "borrow", book });
  };

  const confirmAction = async () => {
    const { type, book } = confirmation;
    try {
      if (type === "borrow") {
        setBorrowing(book.book_id);
        await memberPortalService.borrowBook({ book_id: book.book_id });
        setFeedback({ type: "success", message: "Borrow request submitted successfully. Awaiting library issuance." });
      } else {
        await memberPortalService.reserveBook({ book_id: book.book_id });
        setFeedback({ type: "success", message: "Book reservation submitted successfully." });
      }

      await loadBooks();
      setConfirmation(null);
    } catch (error) {
      console.error(`${type} error:`, error);
      const msg = error.response?.data?.message || `Unable to ${type} book.`;
      setFeedback({ type: "error", message: msg });
      notify(msg, "error");
    } finally {
      setBorrowing(null);
    }
  };

  // Reserve book
  const handleReserve = async (book) => {
    setConfirmation({ type: "reserve", book });
  };

  return (
    <section className="resource-page">
      {feedback && <div className={`member-page-feedback member-page-feedback--${feedback.type}`} role="alert">{feedback.message}<button type="button" aria-label="Dismiss message" onClick={() => setFeedback(null)}>×</button></div>}
      <Card>
        <div className="member-search-wrapper">
          <input
            className="member-book-search"
            type="text"
            placeholder="Search books by title or author..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        {loading ? (
          <Loader />
        ) : books.length === 0 ? (
          <div className="empty-state">
            <h3>No Books Found</h3>

            <p>
              Try searching with another keyword.
            </p>
          </div>
        ) : (
          <div className="member-book-grid">
            {books.map((book) => {
              const coverUrl = getBookCoverUrl(book.cover_image);

              // Check if member already has active transaction/request for this book
              const activeTx = userTransactions.find(
                (t) => Number(t.book_id) === Number(book.book_id) && ["Pending", "Issued", "Overdue"].includes(t.status) && !t.return_date
              );

              return (
                <div
                  className="member-book-card"
                  key={book.book_id}
                >
                  {/* Book Cover */}
                  <div className="member-book-cover">
                    {coverUrl ? (
                      <img
                        src={coverUrl}
                        alt={`${book.title} cover`}
                        className="member-book-cover-image"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="member-book-cover-placeholder">
                        <span>📚</span>
                        <p>No Book Cover Available</p>
                      </div>
                    )}
                  </div>

                  <div className="member-book-content">
                    <div className="book-header">
                      <h3>{book.title}</h3>

                      <span
                        className={
                          book.available_copies > 0
                            ? "available"
                            : "unavailable"
                        }
                      >
                        {book.available_copies > 0
                          ? "Available"
                          : "Unavailable"}
                      </span>
                    </div>

                    <p>
                      <strong>Author:</strong> {book.author}
                    </p>

                    <p>
                      <strong>Category:</strong> {book.category}
                    </p>

                    <p>
                      <strong>Copies:</strong> {book.available_copies}
                    </p>
                  </div>

                  <div className="member-book-actions">
                    {activeTx ? (
                      <button className="book-action-btn" disabled style={{ opacity: 0.7, cursor: "not-allowed" }}>
                        {activeTx.status === "Pending" ? "Requested" : "Borrowed"}
                      </button>
                    ) : book.available_copies > 0 ? (
                      <button className="book-action-btn" disabled={borrowing === book.book_id} onClick={() => handleBorrow(book)}>
                        {borrowing === book.book_id ? "Requesting..." : "Request to Borrow"}
                      </button>
                    ) : (
                      <button className="book-action-btn reserve" onClick={() => handleReserve(book)}>Reserve Book</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
      <ConfirmDialog
        isOpen={Boolean(confirmation)}
        onClose={() => borrowing === null && setConfirmation(null)}
        onConfirm={confirmAction}
        loading={Boolean(borrowing)}
        title={confirmation?.type === "reserve" ? "Reserve book" : "Request to borrow"}
        message={confirmation?.type === "reserve"
          ? `Reserve "${confirmation?.book.title}" for your next visit?`
          : `Submit a borrow request for "${confirmation?.book.title}"?`}
        details={confirmation?.type === "reserve"
          ? <p>This places the book in your reservation queue. It will not be issued automatically.</p>
          : <p>This creates a pending request. The book is only borrowed after a librarian issues it.</p>}
        confirmLabel={confirmation?.type === "reserve" ? "Confirm reservation" : "Submit request"}
      />
    </section>
  );
}

export default MemberBooks;
