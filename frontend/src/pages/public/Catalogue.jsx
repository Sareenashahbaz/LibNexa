import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  FaArrowLeft,
  FaArrowRight,
  FaBookOpen,
  FaSearch,
  FaTimes,
} from "react-icons/fa";

import PublicNavbar from "../../components/public/PublicNavbar";
import PublicFooter from "../../components/public/PublicFooter";

import bookService from "../../services/bookService";

import "./Catalogue.css";

function Catalogue() {
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get("search") || "";

  const [searchInput, setSearchInput] = useState(searchQuery);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /*
   * Keep search input synchronized with URL.
   */
  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  /*
   * Load catalogue books.
   */
  useEffect(() => {
    const loadBooks = async () => {
      try {
        setLoading(true);
        setError("");

        let response;

        if (searchQuery.trim()) {
          response = await bookService.search(searchQuery, "all");
        } else {
          response = await bookService.getAll();
        }

        const bookList = Array.isArray(response)
          ? response
          : response?.books || [];

        setBooks(bookList);
      } catch (err) {
        console.error("Catalogue loading error:", err);

        setBooks([]);
        setError(
          "We couldn't load the catalogue right now. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    loadBooks();
  }, [searchQuery]);

  /*
   * Submit search.
   */
  const handleSearch = (event) => {
    event.preventDefault();

    const value = searchInput.trim();

    if (value) {
      setSearchParams({ search: value });
    } else {
      setSearchParams({});
    }
  };

  /*
   * Clear search.
   */
  const clearSearch = () => {
    setSearchInput("");
    setSearchParams({});
  };

  /*
   * Backend/API base URL.
   *
   * VITE_API_URL can be configured in the frontend .env file.
   * Example:
   * VITE_API_URL=https://libnexa-production.up.railway.app
   */
  const getCoverUrl = (coverImage) => {
    if (!coverImage || typeof coverImage !== "string") {
      return null;
    }

    if (
      coverImage.startsWith("http://") ||
      coverImage.startsWith("https://")
    ) {
      return coverImage;
    }

    const apiBaseUrl =
      import.meta.env.VITE_API_URL || "https://libnexa-production.up.railway.app";

    return `${apiBaseUrl.replace(/\/$/, "")}/${coverImage.replace(
      /^\//,
      ""
    )}`;
  };

  /*
   * Fallback when a cover cannot be loaded.
   */
  const handleCoverError = (event) => {
    const image = event.currentTarget;
    const fallback = image.nextElementSibling;

    image.style.display = "none";

    if (fallback) {
      fallback.style.display = "flex";
    }
  };

  const resultText = searchQuery
    ? `Showing results for "${searchQuery}"`
    : "Browse the books available in the LibNexa collection.";

  return (
    <div className="public-catalogue-page">
      <PublicNavbar />

      <main className="public-catalogue-main">

        {/* ========================================
            HERO / HEADER
        ======================================== */}

        <section className="public-catalogue-hero">
          <div className="public-catalogue-container">

            <Link
              to="/"
              className="public-catalogue-back-link"
            >
              <FaArrowLeft />
              Back to Home
            </Link>

            <div className="public-catalogue-hero__content">

              <span className="public-section-label">
                LIBNEXA CATALOGUE
              </span>

              <h1>
                {searchQuery
                  ? `Results for "${searchQuery}"`
                  : "Explore the Library"}
              </h1>

              <p>
                {resultText}
              </p>

            </div>

            {/* ========================================
                SEARCH
            ======================================== */}

            <form
              className="public-catalogue-search"
              onSubmit={handleSearch}
            >
              <div className="public-catalogue-search__field">

                <FaSearch
                  className="public-catalogue-search__icon"
                  aria-hidden="true"
                />

                <input
                  type="text"
                  value={searchInput}
                  onChange={(event) =>
                    setSearchInput(event.target.value)
                  }
                  placeholder="Search by title, author, or category..."
                  aria-label="Search catalogue"
                />

                {searchInput && (
                  <button
                    type="button"
                    className="public-catalogue-search__clear"
                    onClick={clearSearch}
                    aria-label="Clear search"
                  >
                    <FaTimes />
                  </button>
                )}

              </div>

              <button
                type="submit"
                className="public-catalogue-search__button"
              >
                Search
              </button>
            </form>

          </div>
        </section>


        {/* ========================================
            CATALOGUE CONTENT
        ======================================== */}

        <section className="public-catalogue-content">
          <div className="public-catalogue-container">

            {!loading && !error && (
              <div className="public-catalogue-results-bar">

                <div>
                  <span className="public-catalogue-results-count">
                    {books.length}
                  </span>

                  <span>
                    {books.length === 1
                      ? " book"
                      : " books"}
                  </span>

                  <span className="public-catalogue-results-muted">
                    {" "}available
                  </span>
                </div>

                {searchQuery && (
                  <button
                    type="button"
                    className="public-catalogue-clear-search"
                    onClick={clearSearch}
                  >
                    Clear search
                  </button>
                )}

              </div>
            )}


            {/* ========================================
                LOADING
            ======================================== */}

            {loading && (
              <div
                className="public-catalogue-state"
                aria-live="polite"
              >
                <div className="public-catalogue-state__icon">
                  <FaBookOpen />
                </div>

                <h2>
                  Loading catalogue
                </h2>

                <p>
                  Please wait while we retrieve the available books.
                </p>
              </div>
            )}


            {/* ========================================
                ERROR
            ======================================== */}

            {error && !loading && (
              <div
                className="public-catalogue-state public-catalogue-state--error"
                role="alert"
              >
                <div className="public-catalogue-state__icon">
                  <FaBookOpen />
                </div>

                <h2>
                  Catalogue unavailable
                </h2>

                <p>
                  {error}
                </p>

                <button
                  type="button"
                  className="public-catalogue-state__button"
                  onClick={() => window.location.reload()}
                >
                  Try Again
                </button>
              </div>
            )}


            {/* ========================================
                EMPTY STATE
            ======================================== */}

            {!loading && !error && books.length === 0 && (
              <div className="public-catalogue-state">

                <div className="public-catalogue-state__icon">
                  <FaSearch />
                </div>

                <h2>
                  No books found
                </h2>

                <p>
                  We couldn't find any books matching your search.
                  Try another title, author, or category.
                </p>

                {searchQuery && (
                  <button
                    type="button"
                    className="public-catalogue-state__button"
                    onClick={clearSearch}
                  >
                    View All Books
                  </button>
                )}

              </div>
            )}


            {/* ========================================
                BOOK GRID
            ======================================== */}

            {!loading && !error && books.length > 0 && (
              <div className="public-catalogue-grid">

                {books.map((book) => {
                  const coverUrl = getCoverUrl(book.cover_image);

                  const availableCopies =
                    Number(book.available_copies) || 0;

                  return (
                    <article
                      className="public-catalogue-book-card"
                      key={book.book_id}
                    >

                      {/* BOOK COVER */}

                      <Link
                        to={`/catalogue/${book.book_id}`}
                        className="public-catalogue-book-card__cover-link"
                        aria-label={`View ${book.title}`}
                      >
                        <div className="public-catalogue-book-card__cover">

                          {coverUrl ? (
                            <>
                              <img
                                src={coverUrl}
                                alt={`${book.title} cover`}
                                onError={handleCoverError}
                              />

                              <div
                                className="public-catalogue-book-card__no-cover"
                                style={{ display: "none" }}
                              >
                                <FaBookOpen />
                                <span>
                                  Cover unavailable
                                </span>
                              </div>
                            </>
                          ) : (
                            <div className="public-catalogue-book-card__no-cover">
                              <FaBookOpen />
                              <span>
                                No cover available
                              </span>
                            </div>
                          )}

                        </div>
                      </Link>


                      {/* BOOK INFORMATION */}

                      <div className="public-catalogue-book-card__content">

                        {book.category && (
                          <span className="public-catalogue-book-card__category">
                            {book.category}
                          </span>
                        )}

                        <h2>
                          {book.title}
                        </h2>

                        <p className="public-catalogue-book-card__author">
                          {book.author}
                        </p>

                        <div className="public-catalogue-book-card__footer">

                          <span
                            className={
                              availableCopies > 0
                                ? "public-catalogue-book-card__availability public-catalogue-book-card__availability--available"
                                : "public-catalogue-book-card__availability public-catalogue-book-card__availability--unavailable"
                            }
                          >
                            {availableCopies > 0
                              ? `${availableCopies} available`
                              : "Currently unavailable"}
                          </span>

                          <Link
                            to={`/catalogue/${book.book_id}`}
                            className="public-catalogue-book-card__view"
                          >
                            View
                            <FaArrowRight />
                          </Link>

                        </div>

                      </div>

                    </article>
                  );
                })}

              </div>
            )}

          </div>
        </section>


        {/* ========================================
            BOTTOM NAVIGATION
        ======================================== */}

        <section className="public-catalogue-bottom">
          <div className="public-catalogue-container">

            <Link
              to="/"
              className="public-catalogue-bottom__link"
            >
              <FaArrowLeft />
              Back to Home
            </Link>

          </div>
        </section>

      </main>

      <PublicFooter />
    </div>
  );
}

export default Catalogue;