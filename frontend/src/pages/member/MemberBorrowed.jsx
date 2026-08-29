import { useEffect, useState } from "react";
import PageHeader from "../../layouts/PageHeader";
import Card from "../../components/ui/Card";
import memberPortalService from "../../services/memberPortalService";
import "./MemberBorrowed.css";

function MemberBorrowed() {
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [extensionDates, setExtensionDates] = useState({});

  // Backend base URL for book cover images
  const API_BASE_URL = "http://localhost:5000";

  // Build the correct book cover URL
  const getBookCoverUrl = (coverImage) => {
    if (!coverImage) {
      return null;
    }

    // If backend already returns a complete URL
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

  // Load borrowed books
  useEffect(() => {
    const fetchBorrowedBooks = async () => {
      try {
        const data =
          await memberPortalService.getBorrowedBooks();

        setBorrowedBooks(
          Array.isArray(data) ? data : []
        );
      } catch (error) {
        console.error(
          "Failed to load borrowed books",
          error
        );

        setBorrowedBooks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBorrowedBooks();
  }, []);

  // Calculate due status
  const calculateDueStatus = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);

    const difference = Math.ceil(
      (due - today) /
        (1000 * 60 * 60 * 24)
    );

    if (difference < 0) {
      return {
        text: `${Math.abs(
          difference
        )} day(s) overdue`,
        type: "overdue",
      };
    }

    return {
      text: `${difference} day(s) remaining`,
      type: "active",
    };
  };

  /* ===== Dashboard Summary ===== */

  const today = new Date();

  const activeLoans = borrowedBooks.filter(
    (book) => book.return_date === null
  ).length;

  const overdueBooks = borrowedBooks.filter(
    (book) => {
      return (
        book.return_date === null &&
        new Date(book.due_date) < today
      );
    }
  ).length;

  const dueSoonBooks = borrowedBooks.filter(
    (book) => {
      if (book.return_date !== null) {
        return false;
      }

      const diff =
        (new Date(book.due_date) - today) /
        (1000 * 60 * 60 * 24);

      return diff >= 0 && diff <= 3;
    }
  ).length;

  const requestExtension = async (book) => {
    const requested_due_date = extensionDates[book.transaction_id];
    if (!requested_due_date) return alert("Choose a requested due date first.");
    try {
      await memberPortalService.requestExtension(book.transaction_id, { requested_due_date });
      alert("Extension request submitted for staff review.");
      const data = await memberPortalService.getBorrowedBooks();
      setBorrowedBooks(Array.isArray(data) ? data : []);
    } catch (error) {
      alert(error.response?.data?.message || "Unable to request an extension.");
    }
  };

  return (
    <section className="resource-page">
      <PageHeader
        title="My Borrowed Books"
        description="Track your borrowed books, due dates and loan status."
      />

      {/* Summary */}
      <div className="borrow-summary">
        <div className="summary-card">
          <h4>Total Borrowed</h4>
          <span>{borrowedBooks.length}</span>
        </div>

        <div className="summary-card">
          <h4>Active Loans</h4>
          <span>{activeLoans}</span>
        </div>

        <div className="summary-card">
          <h4>Overdue</h4>
          <span>{overdueBooks}</span>
        </div>

        <div className="summary-card">
          <h4>Due Soon</h4>
          <span>{dueSoonBooks}</span>
        </div>
      </div>

      <Card>
        {loading ? (
          <p>Loading borrowed books...</p>
        ) : borrowedBooks.length === 0 ? (
          <div className="empty-state">
            <h3>No borrowed books</h3>

            <p>
              You have not borrowed any books yet.
            </p>
          </div>
        ) : (
          <div className="borrowed-grid">
            {borrowedBooks.map((book) => {
              const coverUrl =
                getBookCoverUrl(
                  book.cover_image
                );

              return (
                <div
                  className="borrowed-card"
                  key={book.transaction_id}
                >
                  {/* Book Cover */}
                  <div className="borrowed-book-cover">
                    {coverUrl && (
                      <img
                        src={coverUrl}
                        alt={`${book.title} cover`}
                        className="borrowed-book-cover-image"
                        onError={(e) => {
                          e.currentTarget.style.display =
                            "none";
                        }}
                      />
                    )}
                  </div>

                  {/* Book Header */}
                  <div className="borrowed-header">
                    <h3>{book.title}</h3>

                    <span className="loan-status">
                      {book.status}
                    </span>
                  </div>

                  {/* Borrow Information */}
                  <div className="borrow-info">
                    <div>
                      <small>Borrowed On</small>

                      <p>
                        {new Date(
                          book.issue_date
                        ).toLocaleDateString()}
                      </p>
                    </div>

                    <div>
                      <small>Due Date</small>

                      <p>
                        {new Date(
                          book.due_date
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Due Status */}
                  {!book.return_date && (
                    <div
                      className={`due-badge ${
                        calculateDueStatus(
                          book.due_date
                        ).type
                      }`}
                    >
                      {
                        calculateDueStatus(
                          book.due_date
                        ).text
                      }
                    </div>
                  )}
                  <p><small>Extension:</small> {book.extension_status || "None requested"}</p>
                  {book.extension_status === "Rejected" && book.reviewer_reason && <p>{book.reviewer_reason}</p>}
                  {book.extension_status !== "Pending" && (
                    <div className="borrow-info">
                      <input type="date" min={String(book.due_date).slice(0, 10)} value={extensionDates[book.transaction_id] || ""} onChange={(event) => setExtensionDates({ ...extensionDates, [book.transaction_id]: event.target.value })} />
                      <button className="book-action-btn" onClick={() => requestExtension(book)}>Request Extension</button>
                    </div>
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

export default MemberBorrowed;
