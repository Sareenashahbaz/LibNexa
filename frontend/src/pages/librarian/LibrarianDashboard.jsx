import { useEffect, useState } from "react";
import {
  FaBook,
  FaUsers,
  FaExchangeAlt,
  FaClock,
  FaBookmark,
  FaMoneyBillWave,
} from "react-icons/fa";

import Card from "../../components/ui/Card";
import PageHeader from "../../layouts/PageHeader";
import useAuth from "../../hooks/useAuth";

import librarianDashboardService from "../../services/librarianDashboardService";
import transactionService from "../../services/transactionService";
import reservationService from "../../services/reservationService";

import "./LibrarianDashboard.css";

function LibrarianDashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    total_books: 0,
    total_members: 0,
    active_loans: 0,
    overdue_books: 0,
    pending_reservations: 0,
    total_fines: 0,
  });

  const [recentTransactions, setRecentTransactions] = useState([]);
  const [pendingReservations, setPendingReservations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [transactionsLoading, setTransactionsLoading] = useState(true);
  const [reservationsLoading, setReservationsLoading] = useState(true);

  const [error, setError] = useState("");
  const [transactionsError, setTransactionsError] = useState("");
  const [reservationsError, setReservationsError] = useState("");

  useEffect(() => {
    const loadDashboardStats = async () => {
      try {
        setLoading(true);
        setError("");

        const data =
          await librarianDashboardService.getDashboardStats();

        setStats({
          total_books: Number(data?.total_books || 0),
          total_members: Number(data?.total_members || 0),
          active_loans: Number(data?.active_loans || 0),
          overdue_books: Number(data?.overdue_books || 0),
          pending_reservations: Number(
            data?.pending_reservations || 0
          ),
          total_fines: Number(data?.total_fines || 0),
        });
      } catch (err) {
        console.error(
          "Error loading librarian dashboard stats:",
          err
        );

        setError(
          "We couldn’t load the latest library metrics. Please refresh the page."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboardStats();
  }, []);

  useEffect(() => {
    const loadRecentTransactions = async () => {
      try {
        setTransactionsLoading(true);
        setTransactionsError("");

        const response =
          await transactionService.getRecentTransactions();

        setRecentTransactions(
          response?.transactions || []
        );
      } catch (err) {
        console.error(
          "Error loading recent transactions:",
          err
        );

        setTransactionsError(
          "Unable to load recent transactions."
        );
      } finally {
        setTransactionsLoading(false);
      }
    };

    loadRecentTransactions();
  }, []);

  useEffect(() => {
    const loadPendingReservations = async () => {
      try {
        setReservationsLoading(true);
        setReservationsError("");

        const response =
          await reservationService.getPendingReservations();

        setPendingReservations(
          response?.reservations || []
        );
      } catch (err) {
        console.error(
          "Error loading pending reservations:",
          err
        );

        setReservationsError(
          "Unable to load pending reservations."
        );
      } finally {
        setReservationsLoading(false);
      }
    };

    loadPendingReservations();
  }, []);

  const formatFineAmount = (amount) => {
    return `Rs. ${Number(amount || 0).toLocaleString("en-PK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    if (status === "Returned") {
      return "returned";
    }

    if (status === "Overdue") {
      return "overdue";
    }

    return "issued";
  };

  return (
    <section className="librarian-dashboard">

      <PageHeader
        eyebrow="Library Operations"
        title="Librarian Dashboard"
        description="A focused overview of today's library operations and activities."
      />

      <section className="librarian-dashboard__welcome">
        <div>
          <p>
            Good to see you, {user?.username || "Librarian"}.
          </p>

          <strong>
            Your library is ready for today’s activity.
          </strong>

          <p>
            Manage circulation, members, reservations, and fines from one place.
          </p>
        </div>
      </section>

      {error && (
        <div className="librarian-dashboard__error">
          {error}
        </div>
      )}

      <section
        className="librarian-dashboard__stats"
        aria-label="Library operational statistics"
      >

        <Card className="librarian-stat-card">
          <div className="librarian-stat-card__icon">
            <FaBook />
          </div>

          <div>
            <span>Total Books</span>
            <strong>
              {loading ? "—" : stats.total_books}
            </strong>
            <small>Library collection</small>
          </div>
        </Card>


        <Card className="librarian-stat-card">
          <div className="librarian-stat-card__icon">
            <FaUsers />
          </div>

          <div>
            <span>Members</span>
            <strong>
              {loading ? "—" : stats.total_members}
            </strong>
            <small>Active members</small>
          </div>
        </Card>


        <Card className="librarian-stat-card">
          <div className="librarian-stat-card__icon">
            <FaExchangeAlt />
          </div>

          <div>
            <span>Active Loans</span>
            <strong>
              {loading ? "—" : stats.active_loans}
            </strong>
            <small>Currently issued</small>
          </div>
        </Card>


        <Card className="librarian-stat-card">
          <div className="librarian-stat-card__icon">
            <FaClock />
          </div>

          <div>
            <span>Overdue</span>
            <strong>
              {loading ? "—" : stats.overdue_books}
            </strong>
            <small>Needs attention</small>
          </div>
        </Card>


        <Card className="librarian-stat-card">
          <div className="librarian-stat-card__icon">
            <FaBookmark />
          </div>

          <div>
            <span>Reservations</span>
            <strong>
              {loading ? "—" : stats.pending_reservations}
            </strong>
            <small>Pending requests</small>
          </div>
        </Card>


        <Card className="librarian-stat-card">
          <div className="librarian-stat-card__icon">
            <FaMoneyBillWave />
          </div>

          <div>
            <span>Outstanding Fines</span>
            <strong>
              {loading
                ? "—"
                : formatFineAmount(stats.total_fines)}
            </strong>
            <small>Pending payments</small>
          </div>
        </Card>

      </section>


      <section className="librarian-dashboard__grid">

        {/* =====================================================
            RECENT TRANSACTIONS
        ===================================================== */}

        <Card className="librarian-dashboard__panel">

          <div className="librarian-dashboard__panel-header">
            <div>
              <h2>Recent Transactions</h2>
              <p>
                Latest book issues and returns.
              </p>
            </div>
          </div>

          {transactionsLoading ? (

            <div className="librarian-dashboard__empty">
              <FaExchangeAlt />
              <p>Loading recent transactions...</p>
            </div>

          ) : transactionsError ? (

            <div className="librarian-dashboard__empty">
              <FaExchangeAlt />
              <p>{transactionsError}</p>
            </div>

          ) : recentTransactions.length === 0 ? (

            <div className="librarian-dashboard__empty">
              <FaExchangeAlt />
              <p>No recent transaction activity.</p>
            </div>

          ) : (

            <div className="librarian-dashboard__transactions">

              {recentTransactions.map((transaction) => (

                <div
                  className="librarian-dashboard__transaction"
                  key={transaction.transaction_id}
                >

                  <div className="librarian-dashboard__transaction-icon">
                    <FaExchangeAlt />
                  </div>

                  <div className="librarian-dashboard__transaction-info">

                    <strong>
                      {transaction.title}
                    </strong>

                    <span>
                      {transaction.full_name}
                    </span>

                    <small>
                      {formatDate(transaction.issue_date)}
                    </small>

                  </div>

                  <span
                    className={`librarian-dashboard__status librarian-dashboard__status--${getStatusClass(
                      transaction.status
                    )}`}
                  >
                    {transaction.status}
                  </span>

                </div>

              ))}

            </div>

          )}

        </Card>


        {/* =====================================================
            PENDING RESERVATIONS
        ===================================================== */}

        <Card className="librarian-dashboard__panel">

          <div className="librarian-dashboard__panel-header">
            <div>
              <h2>Pending Reservations</h2>

              <p>
                Reservations requiring attention.
              </p>
            </div>
          </div>

          {reservationsLoading ? (

            <div className="librarian-dashboard__empty">
              <FaBookmark />
              <p>
                Loading pending reservations...
              </p>
            </div>

          ) : reservationsError ? (

            <div className="librarian-dashboard__empty">
              <FaBookmark />
              <p>
                {reservationsError}
              </p>
            </div>

          ) : pendingReservations.length === 0 ? (

            <div className="librarian-dashboard__empty">
              <FaBookmark />
              <p>
                No pending reservations.
              </p>
            </div>

          ) : (

            <div className="librarian-dashboard__reservations">

              {pendingReservations.map((reservation) => (

                <div
                  className="librarian-dashboard__reservation"
                  key={reservation.reservation_id}
                >

                  <div className="librarian-dashboard__reservation-icon">
                    <FaBookmark />
                  </div>

                  <div className="librarian-dashboard__reservation-info">

                    <strong>
                      {reservation.title}
                    </strong>

                    <span>
                      {reservation.full_name}
                    </span>

                    <small>
                      Requested{" "}
                      {formatDate(
                        reservation.reservation_date
                      )}
                    </small>

                  </div>

                  <span className="librarian-dashboard__reservation-status">
                    Pending
                  </span>

                </div>

              ))}

            </div>

          )}

        </Card>

      </section>

    </section>
  );
}

export default LibrarianDashboard;