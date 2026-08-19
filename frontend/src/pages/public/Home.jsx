import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBook,
  FaBookOpen,
  FaChartLine,
  FaSearch,
  FaUsers,
} from "react-icons/fa";

import PublicNavbar from "../../components/public/PublicNavbar";
import PublicFooter from "../../components/public/PublicFooter";

import "./Home.css";

function Home() {
  return (
    <>
      <PublicNavbar />

      <main className="home">

        {/* ========================================
            HERO SECTION
        ======================================== */}

        <section className="home__hero">
          <div className="home__hero-background" />

          <div className="home__container home__hero-container">

            <div className="home__hero-content">

              <span className="home__eyebrow">
                SMART LIBRARY MANAGEMENT SYSTEM
              </span>

              <h1 className="home__hero-title">
                Where Knowledge
                <span>Meets Intelligence.</span>
              </h1>

              <p className="home__hero-description">
                LibNexa brings modern library management, seamless
                book discovery, and intelligent library insights
                together in one powerful platform.
              </p>

              <div className="home__hero-actions">

                <Link
                  to="/catalogue"
                  className="home__button home__button--primary"
                >
                  Explore Catalogue
                  <FaArrowRight aria-hidden="true" />
                </Link>

                <Link
                  to="/about"
                  className="home__button home__button--secondary"
                >
                  Learn More
                </Link>

              </div>

              <div className="home__hero-trust">
                <span className="home__hero-trust-line" />
                <span>
                  A smarter way to connect people with knowledge.
                </span>
              </div>

            </div>

            {/* ========================================
                HERO BOOK DISPLAY
            ======================================== */}

            <div className="home__hero-visual">

              <div className="home__book-display">

                <div className="home__book-display-top">
                  <span>LIBNEXA</span>

                  <FaBookOpen aria-hidden="true" />
                </div>

                <div className="home__book-display-content">

                  <div className="home__book-icon">
                    <FaBook aria-hidden="true" />
                  </div>

                  <span className="home__book-label">
                    KNOWLEDGE
                  </span>

                  <h2>
                    Discover.
                    <br />
                    Learn.
                    <br />
                    Grow.
                  </h2>

                  <p>
                    Your library,
                    <br />
                    intelligently connected.
                  </p>

                </div>

                <div className="home__book-display-bottom">
                  <span>Smart Library Experience</span>

                  <span className="home__book-dot" />
                </div>

              </div>

              <div className="home__floating-card home__floating-card--top">

                <div className="home__floating-icon">
                  <FaSearch aria-hidden="true" />
                </div>

                <div>
                  <strong>Discover Books</strong>
                  <span>Find what you need</span>
                </div>

              </div>

              <div className="home__floating-card home__floating-card--bottom">

                <div className="home__floating-icon">
                  <FaChartLine aria-hidden="true" />
                </div>

                <div>
                  <strong>Smart Insights</strong>
                  <span>Better library decisions</span>
                </div>

              </div>

            </div>

          </div>
        </section>
        
{/* ========================================
            CATALOGUE PROMOTION
        ======================================== */}

        <section className="home__catalogue">

          <div className="home__container">

            <div className="home__catalogue-card">

              <div className="home__catalogue-content">

                <span className="home__section-label">
                  EXPLORE THE COLLECTION
                </span>

                <h2>
                  Your next book
                  <span> is waiting.</span>
                </h2>

                <p>
                  Browse the LibNexa catalogue and explore books
                  organized by title, author, and category.
                </p>

                <Link
                  to="/catalogue"
                  className="home__catalogue-button"
                >
                  Browse Catalogue
                  <FaArrowRight aria-hidden="true" />
                </Link>

              </div>

              <div className="home__catalogue-decoration">

                <div className="home__catalogue-book home__catalogue-book--one">
                  <FaBook aria-hidden="true" />
                </div>

                <div className="home__catalogue-book home__catalogue-book--two">
                  <FaBookOpen aria-hidden="true" />
                </div>

                <div className="home__catalogue-book home__catalogue-book--three">
                  <FaBook aria-hidden="true" />
                </div>

              </div>

            </div>

          </div>

        </section>

        {/* ========================================
            INTRODUCTION
        ======================================== */}

        <section className="home__introduction">

          <div className="home__container">

            <div className="home__section-heading">

              <span className="home__section-label">
                WHY LIBNEXA
              </span>

              <h2>
                A better way to
                <span> manage knowledge.</span>
              </h2>

              <p>
                LibNexa connects the everyday operations of a modern
                library with a simple and accessible experience for
                its members.
              </p>

            </div>

            <div className="home__feature-grid">

              <article className="home__feature">

                <div className="home__feature-icon">
                  <FaSearch aria-hidden="true" />
                </div>

                <h3>
                  Easy Discovery
                </h3>

                <p>
                  Search books quickly by title, author, or category
                  and discover resources that match your interests.
                </p>

              </article>

              <article className="home__feature">

                <div className="home__feature-icon">
                  <FaBookOpen aria-hidden="true" />
                </div>

                <h3>
                  Simple Access
                </h3>

                <p>
                  Make borrowing and reservations easier with a
                  connected library experience.
                </p>

              </article>

              <article className="home__feature">

                <div className="home__feature-icon">
                  <FaUsers aria-hidden="true" />
                </div>

                <h3>
                  Connected Members
                </h3>

                <p>
                  Keep members, books, and library activities
                  organized within one centralized system.
                </p>

              </article>

              <article className="home__feature">

                <div className="home__feature-icon">
                  <FaChartLine aria-hidden="true" />
                </div>

                <h3>
                  Intelligent Insights
                </h3>

                <p>
                  Use library activity and analytics to support
                  smarter planning and better decisions.
                </p>

              </article>

            </div>

          </div>

        </section>

        

        {/* ========================================
            FINAL CTA
        ======================================== */}

        <section className="home__final-cta">

          <div className="home__container">

            <div className="home__final-cta-content">

              <span className="home__section-label home__section-label--light">
                GET STARTED
              </span>

              <h2>
                Step into a smarter
                <span> library experience.</span>
              </h2>

              <p>
                Discover LibNexa and experience a modern approach
                to library management and knowledge discovery.
              </p>

              <div className="home__final-actions">

                <Link
                  to="/register"
                  className="home__final-button home__final-button--primary"
                >
                  Join the Library
                  <FaArrowRight aria-hidden="true" />
                </Link>

                <Link
                  to="/contact"
                  className="home__final-button home__final-button--secondary"
                >
                  Contact Us
                </Link>

              </div>

            </div>

          </div>

        </section>

      </main>

      <PublicFooter />
    </>
  );
}

export default Home;
