import { useEffect, useState } from "react";
import memberPortalService from "../../services/memberPortalService";
import PageHeader from "../../layouts/PageHeader";
import Card from "../../components/ui/Card";
import bookService from "../../services/bookService";
import Loader from "../../components/ui/Loader";
import "./MemberBooks.css";

function MemberBooks() {
  const [books, setBooks] = useState([]);
  const [member, setMember] = useState(null);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [borrowing, setBorrowing] = useState(null);

  // Backend base URL for book cover images
  const API_BASE_URL = "http://localhost:5000";

  // Build the correct book cover URL
  const getBookCoverUrl = (coverImage) => {
    if (!coverImage) {
      return null;
    }

    // If the backend already returns a complete URL
    if (
      coverImage.startsWith("http://") ||
      coverImage.startsWith("https://")
    ) {
      return coverImage;
    }

    // Remove accidental leading slash duplication
    const normalizedPath = coverImage.startsWith("/")
      ? coverImage
      : `/${coverImage}`;

    return `${API_BASE_URL}${normalizedPath}`;
  };

  // Load member profile
  useEffect(() => {
    const loadMember = async () => {
      try {
        const data = await memberPortalService.getProfile();
        setMember(data);
      } catch (error) {
        console.error("Member profile error:", error);
      }
    };

    loadMember();
  }, []);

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
    loadBooks();
  }, [search]);

  // Borrow book
  const handleBorrow = async (book) => {
    if (!member) {
      alert("Member profile loading...");
      return;
    }

    try {
      setBorrowing(book.book_id);

      const borrowData = { book_id: book.book_id };

      await memberPortalService.borrowBook(borrowData);

      alert("Borrow request submitted. It is pending library issuance and is not yet officially borrowed.");

      loadBooks();
    } catch (error) {
      console.error("Borrow error:", error);

      alert(
        error.response?.data?.message ||
          "Unable to borrow book"
      );
    } finally {
      setBorrowing(null);
    }
  };

  // Reserve book
  const handleReserve = async (book) => {
    try {
      const response = await memberPortalService.reserveBook({
        book_id: book.book_id,
      });

      console.log("Reservation successful:", response);

      alert("Book reserved successfully");

      await loadBooks();
    } catch (error) {
      console.error(
        "Reservation failed:",
        error.response?.data || error
      );

      alert(
        error.response?.data?.message ||
          "Unable to reserve book"
      );
    }
  };

  return (
    <section className="resource-page">
      <PageHeader
        title="Explore Books"
        description="Search the catalogue and request books for library issuance."
      />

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
              const coverUrl = getBookCoverUrl(
                book.cover_image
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

                  {/* Book Information */}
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
                    <strong>Author:</strong>{" "}
                    {book.author}
                  </p>

                  <p>
                    <strong>Category:</strong>{" "}
                    {book.category}
                  </p>

                  <p>
                    <strong>Copies:</strong>{" "}
                    {book.available_copies}
                  </p>

                  {/* Book Actions */}
                  {book.available_copies > 0 ? (
                    <button
                      className="book-action-btn"
                      disabled={
                        borrowing === book.book_id
                      }
                      onClick={() =>
                        handleBorrow(book)
                      }
                    >
                      {borrowing === book.book_id
                        ? "Requesting..."
                        : "Request to Borrow"}
                    </button>
                  ) : (
                    <button
                      className="book-action-btn reserve"
                      onClick={() =>
                        handleReserve(book)
                      }
                    >
                      Reserve Book
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </section>
  );
}

export default MemberBooks;
