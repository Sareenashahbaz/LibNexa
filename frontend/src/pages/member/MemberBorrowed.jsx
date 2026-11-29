import { useEffect, useState } from "react";
import Card from "../../components/ui/Card";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Modal from "../../components/ui/Modal";
import { useFeedback } from "../../context/FeedbackContext";
import memberPortalService from "../../services/memberPortalService";
import { formatDate } from "../../utils/dateUtils";
import "./MemberBorrowed.css";

function MemberBorrowed() {
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [extensionDates, setExtensionDates] = useState({});
  const [extensionBook, setExtensionBook] = useState(null);
  const [returnBookObj, setReturnBookObj] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [validationMessage, setValidationMessage] = useState("");
  const { notify } = useFeedback();

  // Backend base URL for book cover images
  const API_BASE_URL = "https://libnexa-production.up.railway.app";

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

  // Display the backend's overdue calculation and keep date formatting in the UI.
  const calculateDueStatus = (book) => {
    if (Number(book.is_overdue)) {
      return {
        text: `${book.overdue_days || 0} day(s) overdue`,
        type: "overdue",
      };
    }
    if (!book.due_date) {
      return {
        text: "Pending",
        type: "active",
      };
    }
    const today = new Date();
    const due = new Date(book.due_date);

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
    (book) => book.return_date == null
  ).length;

  const overdueBooks = borrowedBooks.filter(
    (book) => {
      return (
        book.return_date == null &&
        Number(book.is_overdue)
      );
    }
  ).length;

  const dueSoonBooks = borrowedBooks.filter(
    (book) => {
      if (book.return_date != null || !book.due_date) {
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
    if (!requested_due_date) {
      setValidationMessage("Choose a requested due date first.");
      return;
    }
    setExtensionBook(book);
  };

  const confirmExtension = async () => {
    const book = extensionBook;
    if (!book) return;
    const requested_due_date = extensionDates[book.transaction_id];
    try {
      await memberPortalService.requestExtension(book.transaction_id, { requested_due_date });
      notify("Extension request submitted for staff review.");
      setExtensionBook(null);
      const data = await memberPortalService.getBorrowedBooks();
      setBorrowedBooks(Array.isArray(data) ? data : []);
    } catch (error) {
      notify(error.response?.data?.message || "Unable to request an extension.", "error");
    }
  };

  const confirmReturn = async () => {
    if (!returnBookObj) return;
    try {
      await memberPortalService.requestReturn(returnBookObj.transaction_id);
      notify("Return request submitted. Please wait for Admin or Librarian confirmation.");
      setReturnBookObj(null);
      const data = await memberPortalService.getBorrowedBooks();
      setBorrowedBooks(Array.isArray(data) ? data : []);
    } catch (error) {
      notify(error.response?.data?.message || "Unable to request a return.", "error");
    }
  };

  return (
    <section className="resource-page">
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
                        {formatDate(book.issue_date || book.requested_at)}
                      </p>
                    </div>

                    <div>
                      <small>Due Date</small>

                      <p>
                        {formatDate(book.due_date)}
                      </p>
                    </div>
                  </div>

                  {/* Due Status */}
                  {!book.return_date && (
                    <div
                      className={`due-badge ${
                        calculateDueStatus(book).type
                      }`}
                    >
                      {
                        calculateDueStatus(book).text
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
                  {book.return_request_status === "Pending" ? (
                    <div className="borrow-info"><span className="due-badge overdue">Pending Return Request</span></div>
                  ) : (
                    <div className="borrow-info">
                      <button className="book-action-btn" onClick={() => setReturnBookObj(book)}>Return Book</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>
      <ConfirmDialog
        isOpen={Boolean(extensionBook)}
        onClose={() => setExtensionBook(null)}
        onConfirm={confirmExtension}
        title="Request extension"
        message={`Request a new due date for "${extensionBook?.title}"?`}
        details={<p>Current due date: {formatDate(extensionBook?.due_date)}. Requested date: {formatDate(extensionDates[extensionBook?.transaction_id])}.</p>}
        confirmLabel="Submit request"
      />
      <ConfirmDialog
        isOpen={Boolean(returnBookObj)}
        onClose={() => setReturnBookObj(null)}
        onConfirm={confirmReturn}
        title="Request return"
        message={`Request to return "${returnBookObj?.title}"?`}
        details={<p>Your book will remain active until a librarian confirms the return.</p>}
        confirmLabel="Request return"
      />
      <Modal isOpen={Boolean(validationMessage)} onClose={() => setValidationMessage("")} title="Validation">
        <p>{validationMessage}</p>
        <div className="borrow-info"><button className="book-action-btn" onClick={() => setValidationMessage("")}>OK</button></div>
      </Modal>
    </section>
  );
}

export default MemberBorrowed;
