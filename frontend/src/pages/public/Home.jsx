import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import PublicNavbar from "../../components/public/PublicNavbar";
import libnexaLogo from "../../assets/images/libnexa-logo.png";
import bookService from "../../services/bookService";

import "./Home.css";

function Home() {
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [searching, setSearching] = useState(false);

  const handleSearch = async (event) => {
  event.preventDefault();

  const keyword = searchTerm.trim();

  if (!keyword) {
    return;
  }

  try {
    setSearching(true);

    await bookService.search(keyword, "all");

    navigate(`/catalogue?search=${encodeURIComponent(keyword)}`);
  } catch (error) {
    console.error("Homepage book search failed:", error);

    navigate(`/catalogue?search=${encodeURIComponent(keyword)}`);
  } finally {
    setSearching(false);
  }
};

  return (
    <div className="home-page">
      <PublicNavbar />

      <main className="home-hero">
        <div className="home-hero__container">

          {/* Hero Content */}
          <section className="home-hero__content">

            <span className="home-hero__eyebrow">
              SMART LIBRARY MANAGEMENT SYSTEM
            </span>

            <h1 className="home-hero__title">
              Where knowledge
              <span>meets intelligence.</span>
            </h1>

            <p className="home-hero__description">
              Discover books, explore the library catalogue, and find
              something worth reading. LIBNEXA brings your library experience
              together in one intelligent platform.
            </p>

            <div className="home-hero__actions">
              <a href="#catalogue" className="home-hero__primary">
                Explore the Library
              </a>

              <a href="#about" className="home-hero__secondary">
                How LIBNEXA works
              </a>
            </div>

            {/* Functional Book Search */}
            <form
              className="home-hero__search"
              id="catalogue"
              onSubmit={handleSearch}
            >
              <span className="home-hero__search-icon">
                ⌕
              </span>

              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search by title, author, or ISBN..."
                aria-label="Search books"
              />

              <button
                type="submit"
                disabled={searching || !searchTerm.trim()}
              >
                {searching ? "Searching..." : "Search"}
              </button>
            </form>

          </section>

          {/* Logo / Visual */}
          <section className="home-hero__visual">
            <div className="home-hero__logo-card">
              <img
                src={libnexaLogo}
                alt="LIBNEXA - Where Knowledge Meets Intelligence"
                className="home-hero__logo"
              />
            </div>

            <div className="home-hero__visual-note">
              <span className="home-hero__visual-dot"></span>
              Your library, intelligently connected.
            </div>
          </section>

        </div>
      </main>

      <section className="home-intro" id="about">
        <div className="home-intro__container">
          <span>LIBNEXA</span>

          <h2>
            A smarter way to discover your library.
          </h2>

          <p>
            Browse the catalogue freely. When you're ready to borrow,
            reserve, or manage your account, simply sign in.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Home;