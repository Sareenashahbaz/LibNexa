import { useEffect, useState } from "react";
import PageHeader from "../../layouts/PageHeader";
import Card from "../../components/ui/Card";
import memberPortalService from "../../services/memberPortalService";
import "./MemberReservations.css";

function MemberReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Backend base URL for book cover images
  const API_BASE_URL = "http://localhost:5000";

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

  // Load reservations
  useEffect(() => {
    const loadReservations = async () => {
      try {
        const data =
          await memberPortalService.getReservations();

        setReservations(
          Array.isArray(data) ? data : []
        );
      } catch (error) {
        console.error(
          "Failed to load reservations",
          error
        );

        setReservations([]);
      } finally {
        setLoading(false);
      }
    };

    loadReservations();
  }, []);

  // Summary counts
  const pendingCount = reservations.filter(
    (item) => item.status === "Pending"
  ).length;

  const cancelledCount = reservations.filter(
    (item) => item.status === "Cancelled"
  ).length;

  return (
    <section className="resource-page">
      <PageHeader
        title="My Reservations"
        description="View your reserved books and reservation status."
      />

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

            <p>
              Reserve unavailable books to see them here.
            </p>
          </div>
        ) : (
          <div className="reservation-grid">
            {reservations.map((reservation) => {
              const coverUrl =
                getBookCoverUrl(
                  reservation.cover_image
                );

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
                          e.currentTarget.style.display =
                            "none";
                        }}
                      />
                    )}
                  </div>

                  {/* Book Header */}
                  <div className="reservation-header">
                    <h3>
                      {reservation.title}
                    </h3>

                    <span
                      className={
                        reservation.status === "Pending"
                          ? "pending"
                          : "cancelled"
                      }
                    >
                      {reservation.status}
                    </span>
                  </div>

                  {/* Reservation Information */}
                  <div className="reservation-info">
                    <div>
                      <small>
                        Reserved On
                      </small>

                      <p>
                        {new Date(
                          reservation.reservation_date
                        ).toLocaleDateString(
                          "en-US",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </p>
                    </div>

                    <div>
                      <small>
                        Reservation ID
                      </small>

                      <p>
                        #{reservation.reservation_id}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </section>
  );
}

export default MemberReservations;