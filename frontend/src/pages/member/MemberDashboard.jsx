import { useEffect, useState } from "react";
import {
  FaBookOpen,
  FaBookmark,
  FaMoneyBillWave,
  FaUser,
  FaCreditCard
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";

import Card from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";
import StatCard from "../../components/ui/StatCard";
import PageHeader from "../../layouts/PageHeader";
import memberPortalService from "../../services/memberPortalService";
import useAuth from "../../hooks/useAuth";

import "./MemberDashboard.css";


function MemberDashboard() {

  const { user } = useAuth();

  const navigate = useNavigate();

  const [data, setData] = useState(null);

  const [error, setError] = useState("");


  /* =========================================
     LOAD DASHBOARD DATA
  ========================================= */

  useEffect(() => {

    let active = true;


    const loadDashboard = async () => {

      try {

        const [
          profile,
          borrowed,
          reservations,
          fines,
          payments
        ] = await Promise.all([

          memberPortalService.getProfile(),

          memberPortalService.getBorrowedBooks(),

          memberPortalService.getReservations(),

          memberPortalService.getFines(),

          memberPortalService.getPayments()

        ]);


        if (active) {

          setData({

            profile,

            borrowed:
              Array.isArray(borrowed)
                ? borrowed
                : [],

            reservations:
              Array.isArray(reservations)
                ? reservations
                : [],

            fines:
              Array.isArray(fines)
                ? fines
                : [],

            payments:
              Array.isArray(payments)
                ? payments
                : []

          });

        }

      }
      catch (error) {

        console.error(
          "Dashboard loading error:",
          error
        );

        if (active) {

          setError(
            "Unable to load your member dashboard."
          );

        }

      }

    };


    loadDashboard();


    return () => {

      active = false;

    };

  }, []);


  /* =========================================
     LOADING STATE
  ========================================= */

  if (!data && !error) {

    return (
      <Loader text="Loading member dashboard..." />
    );

  }


  /* =========================================
     UNPAID FINE
  ========================================= */

  const unpaidAmount =

    data?.fines

      ?.filter(
        fine =>
          fine.paid_status === "Unpaid"
      )

      .reduce(

        (sum, fine) =>
          sum + Number(fine.fine_amount || 0),

        0

      ) || 0;


  /* =========================================
     DASHBOARD STATS
  ========================================= */

  const stats = [

    {
      label: "Borrowed Books",

      value:
        data?.borrowed?.length || 0,

      icon: <FaBookOpen />,

      tone: "blue",

      detail: "Currently issued"
    },


    {
      label: "Reservations",

      value:
        data?.reservations?.length || 0,

      icon: <FaBookmark />,

      tone: "orange",

      detail: "Pending requests"
    },


    {
      label: "Outstanding Fine",

      value:
        `Rs. ${unpaidAmount.toLocaleString()}`,

      icon: <FaMoneyBillWave />,

      tone: "red",

      detail: "Pending payment"
    },


    {
      label: "Payments",

      value:
        data?.payments?.length || 0,

      icon: <FaCreditCard />,

      tone: "green",

      detail: "Completed payments"
    },


    {
      label: "Membership",

      value:
        data?.profile?.status || "Active",

      icon: <FaUser />,

      tone: "green",

      detail: "Account status"
    }

  ];


  /* =========================================
     UPCOMING RETURNS
  ========================================= */

  const upcomingReturns =

    data.borrowed.filter(book => {

      if (book.return_date) {
        return false;
      }

      const days =

        (
          new Date(book.due_date) -
          new Date()
        ) /

        (1000 * 60 * 60 * 24);


      return days <= 3;

    });


  /* =========================================
     BOOK COVER URL
  ========================================= */

  const getCoverUrl = (coverImage) => {

    if (!coverImage) {
      return null;
    }


    if (
      coverImage.startsWith("http://") ||
      coverImage.startsWith("https://")
    ) {

      return coverImage;

    }


    const cleanPath =
      coverImage.startsWith("/")
        ? coverImage
        : `/${coverImage}`;


    return `http://localhost:5000${cleanPath}`;

  };


  /* =========================================
     BOOK COVER COMPONENT
  ========================================= */

  const BookCover = ({
    coverImage,
    title,
    className = ""
  }) => {

    const coverUrl =
      getCoverUrl(coverImage);


    return (

      <div
        className={`dashboard-book-cover ${className}`}
      >

        {coverUrl && (

          <img

            src={coverUrl}

            alt={
              title
                ? `${title} cover`
                : "Book cover"
            }

            onError={(event) => {

              event.currentTarget.style.visibility =
                "hidden";

            }}

          />

        )}

      </div>

    );

  };


  /* =========================================
     RENDER
  ========================================= */

  return (

    <section className="member-dashboard">


      <PageHeader

        eyebrow="Member Portal"

        title="Your Library Dashboard"

        description="Track your books, reservations, fines, payments, and membership activity."

      />


      {/* =====================================
          ERROR
      ===================================== */}

      {error && (

        <div className="member-dashboard__error">

          {error}

        </div>

      )}


      {/* =====================================
          WELCOME
      ===================================== */}

      <section className="member-dashboard__welcome">

        <p>
          Welcome back,
        </p>

        <strong>
          Manage your library activity from one place.
        </strong>

      </section>


      {/* =====================================
          STATS
      ===================================== */}

      <section className="member-dashboard__stats">

        {stats.map(item => (

          <StatCard

            key={item.label}

            label={item.label}

            value={item.value}

            icon={item.icon}

            tone={item.tone}

            detail={item.detail}

          />

        ))}

      </section>


      {/* =====================================
          UPCOMING RETURNS
      ===================================== */}

      {upcomingReturns.length > 0 && (

        <Card>

          <h2>
            Upcoming Returns
          </h2>


          <div className="dashboard-book-list">

            {upcomingReturns.map(book => (

              <div

                className="dashboard-list-item dashboard-book-item"

                key={book.transaction_id}

              >

                <BookCover

                  coverImage={
                    book.cover_image
                  }

                  title={
                    book.title
                  }

                />


                <div className="dashboard-book-content">

                  <strong>
                    {book.title}
                  </strong>

                  <p>

                    Due Date:{" "}

                    {new Date(
                      book.due_date
                    ).toLocaleDateString()}

                  </p>

                </div>

              </div>

            ))}

          </div>

        </Card>

      )}


      {/* =====================================
          BORROWED + RESERVATIONS
      ===================================== */}

      <section className="member-dashboard__grid">


        {/* ===================================
            RECENT BORROWED
        =================================== */}

        <Card>

          <h2>
            Recent Borrowed Books
          </h2>


          {data.borrowed.length > 0 ? (

            <div className="dashboard-book-list">

              {data.borrowed

                .slice(0, 5)

                .map(book => (

                  <div

                    className="dashboard-list-item dashboard-book-item"

                    key={book.transaction_id}

                  >

                    <BookCover

                      coverImage={
                        book.cover_image
                      }

                      title={
                        book.title
                      }

                    />


                    <div className="dashboard-book-content">

                      <strong>
                        {book.title}
                      </strong>


                      <p>

                        Due Date:{" "}

                        {new Date(
                          book.due_date
                        ).toLocaleDateString()}

                      </p>


                      <span>
                        {book.status}
                      </span>

                    </div>

                  </div>

                ))}

            </div>

          ) : (

            <p>
              No borrowed books.
            </p>

          )}

        </Card>


        {/* ===================================
            RECENT RESERVATIONS
        =================================== */}

        <Card>

          <h2>
            Recent Reservations
          </h2>


          {data.reservations.length > 0 ? (

            <div className="dashboard-book-list">

              {data.reservations

                .slice(0, 5)

                .map(item => (

                  <div

                    className="dashboard-list-item dashboard-book-item"

                    key={
                      item.reservation_id
                    }

                  >

                    <BookCover

                      coverImage={
                        item.cover_image
                      }

                      title={
                        item.title
                      }

                    />


                    <div className="dashboard-book-content">

                      <strong>
                        {item.title}
                      </strong>


                      <p>

                        Reserved on:{" "}

                        {new Date(
                          item.reservation_date
                        ).toLocaleDateString()}

                      </p>


                      <span>
                        {item.status}
                      </span>

                    </div>

                  </div>

                ))}

            </div>

          ) : (

            <p>
              No reservations yet.
            </p>

          )}

        </Card>


      </section>


      {/* =====================================
          QUICK ACTIONS
      ===================================== */}

      <Card>

        <h2>
          Quick Actions
        </h2>


        <div className="dashboard-actions">


          <button
            onClick={() =>
              navigate("/member/books")
            }
          >
            Browse Books
          </button>


          <button
            onClick={() =>
              navigate("/member/borrowed")
            }
          >
            My Borrowed Books
          </button>


          <button
            onClick={() =>
              navigate("/member/reservations")
            }
          >
            My Reservations
          </button>


          <button
            onClick={() =>
              navigate("/member/fines")
            }
          >
            Pay Fines
          </button>


          <button
            onClick={() =>
              navigate("/member/payments")
            }
          >
            Payment History
          </button>


        </div>

      </Card>


    </section>

  );

}


export default MemberDashboard;