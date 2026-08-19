import { Link } from "react-router-dom";
import {
  FaArrowLeft,
  FaArrowRight,
  FaBookOpen,
  FaBrain,
  FaShieldAlt,
  FaUsers,
} from "react-icons/fa";

import PublicNavbar from "../../components/public/PublicNavbar";
import PublicFooter from "../../components/public/PublicFooter";

import "./About.css";

function About() {
  return (
    <div className="public-about-page">
      <PublicNavbar />

      <main>
        {/* ========================================
            HERO
        ======================================== */}

        <section className="public-about-hero">
          <div className="public-about-hero-background" />

          <div className="public-about-container public-about-hero__container">
            <Link
              to="/"
              className="public-about-back-button"
            >
              <FaArrowLeft aria-hidden="true" />
              Back to Home
            </Link>

            <span className="public-section-label">
              ABOUT LIBNEXA
            </span>

            <h1>
              A modern library experience,
              <span>built around knowledge.</span>
            </h1>

            <p>
              LibNexa is a smart library management platform designed
              to make discovering, managing, and accessing library
              resources simpler, more connected, and more efficient.
            </p>
          </div>
        </section>

        {/* ========================================
            INTRODUCTION
        ======================================== */}

        <section className="public-about-introduction">
          <div className="public-about-container public-about-introduction__grid">
            <div className="public-about-section-label">
              <span className="public-section-label">
                OUR APPROACH
              </span>
            </div>

            <div className="public-about-introduction__content">
              <h2>
                More than managing books.
              </h2>

              <p>
                A library is more than shelves, records, and
                transactions. It is a place where people discover
                ideas, learn new skills, and connect with knowledge.
              </p>

              <p>
                LibNexa brings these experiences together through a
                centralized digital platform. Members can explore
                available resources, while library staff can manage
                everyday operations through dedicated tools.
              </p>

              <p>
                The platform combines familiar library workflows with
                modern technology to create a clearer, more accessible,
                and more efficient experience for everyone.
              </p>
            </div>
          </div>
        </section>

        {/* ========================================
            FEATURES
        ======================================== */}

        <section className="public-about-features">
          <div className="public-about-container">
            <div className="public-about-heading">
              <span className="public-section-label">
                WHAT LIBNEXA BRINGS TOGETHER
              </span>

              <h2>
                One platform for the complete
                <span> library experience.</span>
              </h2>

              <p>
                From discovering a book to managing library operations,
                LibNexa connects the important parts of the library
                in one intelligent system.
              </p>
            </div>

            <div className="public-about-feature-grid">
              <article className="public-about-feature-card">
                <div className="public-about-feature-icon">
                  <FaBookOpen aria-hidden="true" />
                </div>

                <h3>
                  Discover Resources
                </h3>

                <p>
                  Browse the library catalogue, search for books,
                  and explore available resources before deciding
                  what to read.
                </p>
              </article>

              <article className="public-about-feature-card">
                <div className="public-about-feature-icon">
                  <FaUsers aria-hidden="true" />
                </div>

                <h3>
                  Connected Library
                </h3>

                <p>
                  Members and library staff work through connected
                  portals designed around their specific needs
                  and responsibilities.
                </p>
              </article>

              <article className="public-about-feature-card">
                <div className="public-about-feature-icon">
                  <FaBrain aria-hidden="true" />
                </div>

                <h3>
                  Intelligent Insights
                </h3>

                <p>
                  Library data can support smarter decisions through
                  analytics, recommendations, and intelligent
                  operational insights.
                </p>
              </article>

              <article className="public-about-feature-card">
                <div className="public-about-feature-icon">
                  <FaShieldAlt aria-hidden="true" />
                </div>

                <h3>
                  Role-Based Access
                </h3>

                <p>
                  Different users receive access according to their
                  role, helping keep library operations organized
                  and appropriately controlled.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* ========================================
            EXPERIENCE
        ======================================== */}

        <section className="public-about-experience">
          <div className="public-about-container public-about-experience__grid">
            <div className="public-about-experience__content">
              <span className="public-section-label">
                DESIGNED FOR PEOPLE
              </span>

              <h2>
                Simple for members.
                <span> Powerful for library teams.</span>
              </h2>

              <p>
                LibNexa separates public discovery from authenticated
                library operations. Visitors can explore the catalogue
                freely, while members can sign in when they need
                personalized library services.
              </p>

              <p>
                Administrators and librarians receive dedicated
                management environments so that each role can focus
                on the tasks relevant to them.
              </p>

              <Link
                to="/catalogue"
                className="public-about-link"
              >
                Explore the Catalogue
                <FaArrowRight aria-hidden="true" />
              </Link>
            </div>

            <div className="public-about-experience__panel">
              <div className="public-about-experience__panel-item">
                <strong>01</strong>

                <div>
                  <h3>
                    Explore
                  </h3>

                  <p>
                    Discover books through the public catalogue.
                  </p>
                </div>
              </div>

              <div className="public-about-experience__panel-item">
                <strong>02</strong>

                <div>
                  <h3>
                    Connect
                  </h3>

                  <p>
                    Sign in to access your personalized library
                    services.
                  </p>
                </div>
              </div>

              <div className="public-about-experience__panel-item">
                <strong>03</strong>

                <div>
                  <h3>
                    Manage
                  </h3>

                  <p>
                    Library teams manage resources and operations
                    through dedicated portals.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================
            FINAL CTA
        ======================================== */}

        <section className="public-about-cta">
          <div className="public-about-container">
            <div className="public-about-cta__content">
              <span className="public-section-label public-section-label--light">
                START EXPLORING
              </span>

              <h2>
                Your next discovery could be
                <span> one search away.</span>
              </h2>

              <p>
                Explore the LibNexa catalogue and discover what
                your library has to offer.
              </p>

              <div className="public-about-cta__actions">
                <Link
                  to="/catalogue"
                  className="public-about-cta__button public-about-cta__button--primary"
                >
                  Explore Catalogue
                  <FaArrowRight aria-hidden="true" />
                </Link>

                <Link
                  to="/"
                  className="public-about-cta__button public-about-cta__button--secondary"
                >
                  Back to Home
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

export default About;