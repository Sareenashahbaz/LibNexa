import { Link } from "react-router-dom";
import "./PublicNavbar.css";
import libnexaLogo from "../../assets/images/libnexa-logo.png";

function PublicNavbar() {
  return (
    <header className="public-navbar">
      <div className="public-navbar__container">

        {/* LIBNEXA Logo */}
        <Link to="/" className="public-navbar__brand">
          <img
            src={libnexaLogo}
            alt="LIBNEXA - Where Knowledge Meets Intelligence"
            className="public-navbar__logo"
          />
        </Link>

        {/* Main Navigation */}
        <nav className="public-navbar__nav">
          <Link to="/" className="public-navbar__link">
            Home
          </Link>
          <Link to="/catalogue" className="public-navbar__link">
            Catalogue
          </Link>
          <Link to="/books" className="public-navbar__link">
            Browse
          </Link>

          <Link to="/categories" className="public-navbar__link">
            Categories
          </Link>

          <Link to="/about" className="public-navbar__link">
            About
          </Link>
        </nav>

        {/* Account Actions */}
        <div className="public-navbar__actions">
          <Link to="/login" className="public-navbar__login">
            Log in
          </Link>

          <Link to="/register" className="public-navbar__signup">
            Join the Library
          </Link>
        </div>

      </div>
    </header>
  );
}

export default PublicNavbar;