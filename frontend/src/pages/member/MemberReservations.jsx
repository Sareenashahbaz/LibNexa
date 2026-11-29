import { useEffect, useState } from "react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { useFeedback } from "../../context/FeedbackContext";
import memberPortalService from "../../services/memberPortalService";
import { formatDateTime } from "../../utils/dateUtils";
import "./MemberReservations.css";

function MemberReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelConfirm, setCancelConfirm] = useState(null);
  const [borrowConfirm, setBorrowConfirm] = useState(null);
  const [processing, setProcessing] = useState(false);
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

  const loadReservations = async () => {
    try {
      const data = await memberPortalService.getReservations();
      setReservations(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load reservations", error);
      setReservations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReservations();
  }, []);

  // Summary counts
  const pendingCount = reservations.filter(
    (item) => item.status === "Pending"
  ).length;

  const completedCount = reservations.filter(
    (item) => item.status === "Completed"
  ).length;

  const cancelledCount = reservations.filter(
    (item) => item.status === "Cancelled"
  ).length;

  const handleCancelReservation = async () => {
    if (!cancelConfirm) return;
    try {
      setProcessing(true);
      await memberPortalService.cancelReservation(cancelConfirm.reservation_id);
      notify("Reservation cancelled successfully.");
      setCancelConfirm(null);
      await loadReservations();
    } catch (error) {
      notify(error.response?.data?.message || "Unable to cancel reservation.", "error");
    } finally {
      setProcessing(false);
    }
  };

  const handleBorrowRequest = async () => {
    if (!borrowConfirm) return;
    try {
      setProcessing(true);
      await memberPortalService.borrowBook({
        book_id: borrowConfirm.book_id,
        reservation_id: borrowConfirm.reservation_id,
      });
      notify("Borrow request submitted successfully! Please collect the book after it is issued by library staff.");
      setBorrowConfirm(null);
      await loadReservations();
    } catch (error) {
      notify(error.response?.data?.message || "Unable to submit borrow request.", "error");
    } finally {
      setProcessing(false);
    }
  };

  const renderStatusBadge = (reservation) => {
    if (reservation.status === "Completed") {
      return <span className="status-badge completed">Completed</span>;
    }
    if (reservation.status === "Cancelled") {
      return <span className="status-badge cancelled">Cancelled</span>;
    }
    if (reservation.pending_transaction_id) {
      return <span className="status-badge requested">Borrow Requested</span>;
    }
    if (reservation.can_issue) {
      return <span className="status-badge ready">Available for You</span>;
    }
    return <span className="status-badge in-queue">In Queue (#{reservation.queue_position || 1})</span>;
  };

  return (
    <section className="resource-page">
      {/* Reservation Summary */}
      <div className="reservation-summary">
        <div className="summary-card">
          <h4>Total Reservations</h4>
          <span>{reservations.length}</span>
        </div>

        <div className="summary-card">
          <h4>Pending</h4>
          <span>{pendingCount}</span>
        </div>

        <div className="summary-card">
          <h4>Completed</h4>
          <span>{completedCount}</span>
        </div>

        <div className="summary-card">
          <h4>Cancelled</h4>
          <span>{cancelledCount}</span>
        </div>
      </div>

      <Card>
        {loading ? (
          <p>Loading reservations...</p>
        ) : reservations.length === 0 ? (
          <div className="empty-state">
            <h3>No Reservations</h3>
            <p>Reserve unavailable books to see them here.</p>
          </div>
        ) : (
          <div className="reservation-grid">
            {reservations.map((reservation) => {
              const coverUrl = getBookCoverUrl(reservation.cover_image);
              const isAvailablePriority = reservation.status === "Pending" && Boolean(reservation.can_issue);
              const hasPendingRequest = Boolean(reservation.pending_transaction_id);

              return (
                <div
                  className="reservation-card"
                  key={reservation.reservation_id}
                >
                  {/* Book Cover */}
                  <div className="reservation-book-cover">
                    {coverUrl && (
                      <img
                        src={coverUrl}
                        alt={`${reservation.title} cover`}
                        className="reservation-book-cover-image"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}
                  </div>

                  {/* Book Header */}
                  <div className="reservation-header">
                    <h3>{reservation.title}</h3>
                    {renderStatusBadge(reservation)}
                  </div>

                  {/* Reservation Information */}
                  <div className="reservation-info">
                    <div>
                      <small>Reserved On</small>
                      <p>{formatDateTime(reservation.reservation_date)}</p>
                    </div>

                    <div>
                      <small>Reservation ID</small>
                      <p>#{reservation.reservation_id}</p>
                    </div>
                  </div>

                  {/* Priority / Queue Status Banner */}
                  {reservation.status === "Pending" && (
                    <div className="reservation-banner-wrapper">
                      {hasPendingRequest ? (
                        <div className="reservation-priority-banner requested-banner">
                          <span>Your borrowing request has been submitted to library staff for approval.</span>
                        </div>
                      ) : isAvailablePriority ? (
                        <div className="reservation-priority-banner ready-banner">
                          <span>A copy is now available. You have first priority to borrow this book.</span>
                        </div>
                      ) : reservation.available_copies > 0 ? (
                        <div className="reservation-priority-banner waiting-banner">
                          <span>A copy is available for an earlier reservation. (Position #{reservation.queue_position})</span>
                        </div>
                      ) : (
                        <div className="reservation-priority-banner queue-banner">
                          <span>Waiting for returned copies. (Position #{reservation.queue_position || 1})</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action Buttons */}
                  {reservation.status === "Pending" && (
                    <div className="reservation-actions">
                      {isAvailablePriority && !hasPendingRequest && (
                        <Button
                          size="small"
                          className="reservation-borrow-btn"
                          onClick={() => setBorrowConfirm(reservation)}
                        >
                          Request to Borrow
                        </Button>
                      )}
                      <Button
                        size="small"
                        variant={isAvailablePriority && !hasPendingRequest ? "outline" : "primary"}
                        className={isAvailablePriority && !hasPendingRequest ? "reservation-cancel-outline-btn" : "reservation-cancel-btn"}
                        onClick={() => setCancelConfirm(reservation)}
                      >
                        Cancel Reservation
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Cancel Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(cancelConfirm)}
        onClose={() => !processing && setCancelConfirm(null)}
        onConfirm={handleCancelReservation}
        loading={processing}
        title="Cancel Reservation"
        message={`Are you sure you want to cancel your reservation for "${cancelConfirm?.title}"?`}
        confirmLabel="Cancel Reservation"
        variant="danger"
      />

      {/* Borrow Request Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(borrowConfirm)}
        onClose={() => !processing && setBorrowConfirm(null)}
        onConfirm={handleBorrowRequest}
        loading={processing}
        title="Request book for borrowing"
        message="This book is now available. Your reservation gives you priority for this book. Would you like to submit a borrowing request for staff approval?"
        confirmLabel="Request to Borrow"
        variant="primary"
      />
    </section>
  );
}

export default MemberReservations;
