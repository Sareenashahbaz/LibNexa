import { Link } from "react-router-dom";
import {
  FaBookOpen,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhoneAlt,
} from "react-icons/fa";

import libnexaLogo from "../../assets/images/libnexa-logo.png";

import "./PublicFooter.css";

function PublicFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="public-footer">
      <div className="public-footer__container">

        {/* ========================================
            BRAND / ABOUT
        ======================================== */}

        <div className="public-footer__brand-section">
          <Link
            to="/"
            className="public-footer__brand"
            aria-label="LIBNEXA home"
          >
            <img
              src={libnexaLogo}
              alt="LIBNEXA"
              className="public-footer__logo"
            />
          </Link>
          <div className="public-footer__tagline">
            <span>Where Knowledge Meets Intelligence.</span>
          </div>
          <p className="public-footer__description">
            A smart library management system designed to make
            discovering, accessing, and managing knowledge simple.
          </p>

        </div>


        {/* ========================================
            QUICK LINKS
        ======================================== */}

        <div className="public-footer__column">
          <h2 className="public-footer__heading">
            Quick Links
          </h2>

          <nav
            className="public-footer__links"
            aria-label="Footer navigation"
          >
            <Link to="/">Home</Link>
            <Link to="/catalogue">Catalogue</Link>
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact</Link>
          </nav>
        </div>


        {/* ========================================
            ACCOUNT
        ======================================== */}

        <div className="public-footer__column">
          <h2 className="public-footer__heading">
            Account
          </h2>

          <nav className="public-footer__links">
            <Link to="/login">Login</Link>
            <Link to="/register">Join the Library</Link>
          </nav>
        </div>


        {/* ========================================
            CONTACT
        ======================================== */}

        <div className="public-footer__column public-footer__contact-column">
          <h2 className="public-footer__heading">
            Contact
          </h2>

          <div className="public-footer__contact-list">

            <div className="public-footer__contact-item">
              <FaMapMarkerAlt aria-hidden="true" />

              <span>
                LibNexa Library
              </span>
            </div>

            <a
              href="mailto:info@libnexa.com"
              className="public-footer__contact-item"
            >
              <FaEnvelope aria-hidden="true" />

              <span>
                info@libnexa.com
              </span>
            </a>

            <a
              href="tel:+923001234567"
              className="public-footer__contact-item"
            >
              <FaPhoneAlt aria-hidden="true" />

              <span>
                +92 300 1234567
              </span>
            </a>

          </div>
        </div>

      </div>


      {/* ========================================
          FOOTER BOTTOM
      ======================================== */}

      <div className="public-footer__bottom">
        <div className="public-footer__bottom-container">

          <p className="public-footer__copyright">
            © {currentYear} LIBNEXA. All rights reserved.
          </p>

          <p className="public-footer__bottom-text">
            Smart Library Management System
          </p>

        </div>
      </div>
    </footer>
  );
}

export default PublicFooter;