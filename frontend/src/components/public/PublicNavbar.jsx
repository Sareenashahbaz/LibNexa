import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import {
  FaBars,
  FaTimes,
  FaSignInAlt,
  FaUserPlus,
} from "react-icons/fa";

import libnexaLogo from "../../assets/images/libnexa-logo.png";

import "./PublicNavbar.css";

function PublicNavbar() {
  const location = useLocation();

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  /*
   * Close the mobile navigation whenever
   * the current route changes.
   */
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname, location.search]);

  /*
   * Prevent background page scrolling while
   * the mobile menu is open.
   */
  useEffect(() => {
    if (isMenuOpen) {
      document.body.classList.add("public-navbar-menu-open");
    } else {
      document.body.classList.remove("public-navbar-menu-open");
    }

    return () => {
      document.body.classList.remove("public-navbar-menu-open");
    };
  }, [isMenuOpen]);

  /*
   * Close mobile navigation with the Escape key.
   */
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  const toggleMenu = () => {
    setIsMenuOpen((previous) => !previous);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const getNavLinkClass = ({ isActive }) =>
    `public-navbar__link${isActive ? " public-navbar__link--active" : ""}`;

  return (
    <header className="public-navbar">
      <div className="public-navbar__container">

        {/* ========================================
            BRAND
        ======================================== */}

        <Link
          to="/"
          className="public-navbar__brand"
          aria-label="LIBNEXA home"
          onClick={closeMenu}
        >
          <img
            src={libnexaLogo}
            alt="LIBNEXA"
            className="public-navbar__logo"
          />
          <span className="public-navbar__brand-copy">
            <span className="public-navbar__brand-name">LIBNEXA</span>
            <span className="public-navbar__brand-tagline">
              Smart Library Management System
            </span>
          </span>
        </Link>


        {/* ========================================
            DESKTOP NAVIGATION
        ======================================== */}

        <nav
          className="public-navbar__desktop-nav"
          aria-label="Primary navigation"
        >
          <NavLink
            to="/"
            end
            className={getNavLinkClass}
          >
            Home
          </NavLink>

          <NavLink
            to="/catalogue"
            className={getNavLinkClass}
          >
            Catalogue
          </NavLink>

          <NavLink
            to="/about"
            className={getNavLinkClass}
          >
            About
          </NavLink>

          <NavLink
            to="/contact"
            className={getNavLinkClass}
          >
            Contact
          </NavLink>
        </nav>


        {/* ========================================
            DESKTOP ACTIONS
        ======================================== */}

        <div className="public-navbar__actions">

          <Link
            to="/login"
            className="public-navbar__login"
          >
            <FaSignInAlt aria-hidden="true" />
            <span>Login</span>
          </Link>

          <Link
            to="/register"
            className="public-navbar__join"
          >
            <FaUserPlus aria-hidden="true" />
            <span>Join the Library</span>
          </Link>

        </div>


        {/* ========================================
            MOBILE MENU BUTTON
        ======================================== */}

        <button
          type="button"
          className={`public-navbar__menu-button${
            isMenuOpen
              ? " public-navbar__menu-button--open"
              : ""
          }`}
          onClick={toggleMenu}
          aria-label={
            isMenuOpen
              ? "Close navigation menu"
              : "Open navigation menu"
          }
          aria-expanded={isMenuOpen}
          aria-controls="public-mobile-navigation"
        >
          {isMenuOpen ? (
            <FaTimes aria-hidden="true" />
          ) : (
            <FaBars aria-hidden="true" />
          )}
        </button>

      </div>


      {/* ========================================
          MOBILE NAVIGATION
      ======================================== */}

      <div
        id="public-mobile-navigation"
        className={`public-navbar__mobile-menu${
          isMenuOpen
            ? " public-navbar__mobile-menu--open"
            : ""
        }`}
        aria-hidden={!isMenuOpen}
      >
        <nav
          className="public-navbar__mobile-nav"
          aria-label="Mobile navigation"
        >

          <NavLink
            to="/"
            end
            className={getNavLinkClass}
            tabIndex={isMenuOpen ? 0 : -1}
            onClick={closeMenu}
          >
            Home
          </NavLink>

          <NavLink
            to="/catalogue"
            className={getNavLinkClass}
            tabIndex={isMenuOpen ? 0 : -1}
            onClick={closeMenu}
          >
            Catalogue
          </NavLink>

          <NavLink
            to="/about"
            className={getNavLinkClass}
            tabIndex={isMenuOpen ? 0 : -1}
            onClick={closeMenu}
          >
            About
          </NavLink>

          <NavLink
            to="/contact"
            className={getNavLinkClass}
            tabIndex={isMenuOpen ? 0 : -1}
            onClick={closeMenu}
          >
            Contact
          </NavLink>


          <div className="public-navbar__mobile-divider" />


          <Link
            to="/login"
            className="public-navbar__mobile-login"
            tabIndex={isMenuOpen ? 0 : -1}
            onClick={closeMenu}
          >
            <FaSignInAlt aria-hidden="true" />
            <span>Login</span>
          </Link>

          <Link
            to="/register"
            className="public-navbar__mobile-join"
            tabIndex={isMenuOpen ? 0 : -1}
            onClick={closeMenu}
          >
            <FaUserPlus aria-hidden="true" />
            <span>Join the Library</span>
          </Link>

        </nav>
      </div>

    </header>
  );
}

export default PublicNavbar;