import { useEffect, useState } from "react";
import {
  FaBook,
  FaBookmark,
  FaClock,
  FaCoins,
  FaExclamationTriangle,
  FaUsers
} from "react-icons/fa";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import Card from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";
import StatCard from "../../components/ui/StatCard";
import PageHeader from "../../layouts/PageHeader";
import analyticsService from "../../services/analyticsService";
import useAuth from "../../hooks/useAuth";

import "./Dashboard.css";


const formatNumber = (value) =>
  new Intl.NumberFormat("en-PK").format(Number(value) || 0);


const currency = (value) =>
  `Rs. ${new Intl.NumberFormat("en-PK").format(
    Number(value) || 0
  )}`;


function Dashboard() {

  const { user } = useAuth();

  const [data, setData] = useState(null);

  const [error, setError] = useState("");


  useEffect(() => {

    let active = true;


    Promise.all([
      analyticsService.getDashboardStats(),
      analyticsService.getBorrowTrends(),
      analyticsService.getPopularBooks()
    ])

      .then(([stats, trends, books]) => {

        if (active) {

          setData({
            stats,
            trends,
            books
          });

        }

      })

      .catch(() => {

        if (active) {

          setError(
            "We couldn’t load the latest library metrics. Please refresh the page."
          );

        }

      });


    return () => {

      active = false;

    };

  }, []);



  if (!data && !error) {

    return (
      <Loader text="Loading library overview…" />
    );

  }



  const stats = data?.stats ?? {};



  const statItems = [

    [
      "Total books",
      stats.total_books,
      <FaBook />,
      "blue",
      "Available catalogue"
    ],

    [
      "Members",
      stats.total_members,
      <FaUsers />,
      "purple",
      "Active accounts"
    ],

    [
      "Active loans",
      stats.active_loans,
      <FaClock />,
      "teal",
      "Currently issued"
    ],

    [
      "Overdue",
      stats.overdue_books,
      <FaExclamationTriangle />,
      "red",
      "Needs attention"
    ],

    [
      "Reservations",
      stats.reserved_books,
      <FaBookmark />,
      "orange",
      "Awaiting fulfilment"
    ],

    [
      "Fine balance",
      currency(stats.total_fines),
      <FaCoins />,
      "green",
      "Total recorded"
    ]

  ];



  return (

    <section className="dashboard">


      <PageHeader
        eyebrow="Overview"
        title="Library command center"
        description="A real-time view of circulation, inventory, and member activity."
      />



      {error && (

        <div
          className="dashboard__error"
          role="alert"
        >
          {error}
        </div>

      )}



      <section className="dashboard__welcome">

        <p>
          Good to see you, {user?.username || "there"}.
        </p>

        <strong>
          Your library is ready for today’s activity.
        </strong>

        <p>
          Use this overview to stay ahead of lending demand and overdue returns.
        </p>

      </section>



      <section
        className="dashboard__stats"
        aria-label="Library statistics"
      >

        {statItems.map(
          ([label, value, icon, tone, detail]) => (

            <StatCard
              key={label}
              label={label}
              value={
                typeof value === "string" &&
                value.startsWith("Rs.")
                  ? value
                  : formatNumber(value)
              }
              icon={icon}
              tone={tone}
              detail={detail}
            />

          )
        )}

      </section>



      {data && (

        <section className="dashboard__grid">


          <Card className="dashboard__card">

            <div className="dashboard__card-header">

              <div>

                <h2 className="dashboard__card-title">
                  Borrowing activity
                </h2>

                <p className="dashboard__card-caption">
                  Loans issued over time
                </p>

              </div>

            </div>



            <div className="dashboard__chart">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <AreaChart data={data.trends}>

                  <defs>

                    <linearGradient
                      id="loanGradient"
                      x1="0"
                      x2="0"
                      y1="0"
                      y2="1"
                    >

                      <stop
                        offset="0%"
                        stopColor="#3567e8"
                        stopOpacity=".3"
                      />

                      <stop
                        offset="100%"
                        stopColor="#3567e8"
                        stopOpacity="0"
                      />

                    </linearGradient>

                  </defs>



                  <CartesianGrid
                    vertical={false}
                    stroke="#e9edf5"
                  />



                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fill: "#718096",
                      fontSize: 12
                    }}
                  />



                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fill: "#718096",
                      fontSize: 12
                    }}
                  />



                  <Tooltip
                    contentStyle={{
                      border: "1px solid #e4e9f2",
                      borderRadius: 12,
                      boxShadow:
                        "0 10px 30px rgba(15,23,42,.1)"
                    }}
                  />



                  <Area
                    type="monotone"
                    dataKey="total_borrows"
                    name="Loans"
                    stroke="#3567e8"
                    strokeWidth={2.5}
                    fill="url(#loanGradient)"
                  />

                </AreaChart>

              </ResponsiveContainer>

            </div>

          </Card>



          <Card className="dashboard__card">

            <div className="dashboard__card-header">

              <div>

                <h2 className="dashboard__card-title">
                  Most borrowed
                </h2>

                <p className="dashboard__card-caption">
                  Top books by circulation
                </p>

              </div>

            </div>



            <div className="dashboard__books">

              {data.books.length ? (

                data.books.map((book, index) => (

                  <div
                    className="dashboard__book"
                    key={book.book_id}
                  >

                    <span className="dashboard__rank">
                      {index + 1}
                    </span>



                    <div className="dashboard__book-name">

                      <strong>
                        {book.title}
                      </strong>

                      <span>
                        {book.author}
                      </span>

                    </div>



                    <span className="dashboard__book-count">

                      {formatNumber(book.borrow_count)} loans

                    </span>

                  </div>

                ))

              ) : (

                <p className="dashboard__empty">
                  No borrowing history is available yet.
                </p>

              )}

            </div>

          </Card>


        </section>

      )}


    </section>

  );

}


export default Dashboard;