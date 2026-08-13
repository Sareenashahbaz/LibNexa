import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaSearch, FaTimes } from "react-icons/fa";

import PublicNavbar from "../../components/public/PublicNavbar";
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
   * Keep the input synchronized with the URL.
   * Example:
   * /catalogue?search=clean
   */
  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  /*
   * Load books whenever the search query in the URL changes.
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

        /*
         * Backend currently returns an array.
         * This also safely supports { books: [...] } if the
         * response structure changes later.
         */
        const bookList = Array.isArray(response)
          ? response
          : response?.books || [];

        setBooks(bookList);
      } catch (err) {
        console.error("Catalogue loading error:", err);

        setBooks([]);
        setError("Unable to load the library catalogue.");
      } finally {
        setLoading(false);
      }
    };

    loadBooks();
  }, [searchQuery]);

  /*
   * Submit catalogue search.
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
   * Clear the current search.
   */
  const clearSearch = () => {
    setSearchInput("");
    setSearchParams({});
  };

  /*
   * Convert the backend cover path into a usable browser URL.
   *
   * Examples:
   * /uploads/books/book-image.jpg
   * -> http://localhost:5000/uploads/books/book-image.jpg
   *
   * Full URLs are left unchanged.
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

    return `http://localhost:5000${coverImage}`;
  };

  /*
   * Handles an image that exists in the database but
   * cannot actually be loaded by the browser.
   */
  const handleCoverError = (event) => {
    const image = event.currentTarget;
    const fallback = image.nextElementSibling;

    image.style.display = "none";

    if (fallback) {
      fallback.style.display = "flex";
    }
  };

  return (
    <div className="catalogue-page">
      <PublicNavbar />

      <main className="catalogue-main">
        <div className="catalogue-container">

          {/* ========================================
              HEADER
              ======================================== */}

          <div className="catalogue-header">
            <span className="catalogue-eyebrow">
              LIBNEXA CATALOGUE
            </span>

            <h1>
              {searchQuery
                ? `Results for "${searchQuery}"`
                : "Explore the Library"}
            </h1>

            <p>
              Browse the collection and discover your next book.
            </p>

            {!loading && !error && (
              <div className="catalogue-result-count">
                {books.length}{" "}
                {books.length === 1 ? "book" : "books"} available
                {searchQuery ? ` for "${searchQuery}"` : ""}
              </div>
            )}

            {/* ========================================
                SEARCH
                ======================================== */}

            <form
              className="catalogue-search"
              onSubmit={handleSearch}
            >
              <div className="catalogue-search__input-wrapper">
                <FaSearch />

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
                    className="catalogue-search__clear"
                    onClick={clearSearch}
                    aria-label="Clear search"
                  >
                    <FaTimes />
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="catalogue-search__button"
              >
                Search
              </button>
            </form>
          </div>

          {/* ========================================
              LOADING
              ======================================== */}

          {loading && (
            <div className="catalogue-state">
              Loading books...
            </div>
          )}

          {/* ========================================
              ERROR
              ======================================== */}

          {error && !loading && (
            <div
              className="catalogue-state catalogue-state--error"
              role="alert"
            >
              {error}
            </div>
          )}

          {/* ========================================
              NO RESULTS
              ======================================== */}

          {!loading && !error && books.length === 0 && (
            <div className="catalogue-state">
              <h2>No books found</h2>

              <p>
                We couldn't find any books matching your search.
              </p>

              {searchQuery && (
                <button
                  type="button"
                  className="catalogue-search-reset"
                  onClick={clearSearch}
                >
                  View all books
                </button>
              )}
            </div>
          )}

          {/* ========================================
              BOOK GRID
              ======================================== */}

          {!loading && !error && books.length > 0 && (
            <div className="catalogue-grid">
              {books.map((book) => {
                const coverUrl = getCoverUrl(book.cover_image);

                return (
                  <article
                    className="catalogue-book"
                    key={book.book_id}
                  >
                    {/* ========================================
                        BOOK COVER
                        ======================================== */}

                    <div className="catalogue-book__cover">
                      {coverUrl ? (
                        <>
                          <img
                            src={coverUrl}
                            alt={`${book.title} cover`}
                            onError={handleCoverError}
                          />

                          <div
                            className="catalogue-book__no-cover"
                            style={{ display: "none" }}
                          >
                            No cover available
                          </div>
                        </>
                      ) : (
                        <div className="catalogue-book__no-cover">
                          No cover available
                        </div>
                      )}
                    </div>

                    {/* ========================================
                        BOOK INFORMATION
                        ======================================== */}

                    <div className="catalogue-book__content">
                      <h2>{book.title}</h2>

                      <p className="catalogue-book__author">
                        {book.author}
                      </p>

                      {book.category && (
                        <span className="catalogue-book__category">
                          {book.category}
                        </span>
                      )}

                      <div className="catalogue-book__availability">
                        {Number(book.available_copies) > 0
                          ? `${book.available_copies} available`
                          : "Currently unavailable"}
                      </div>

                      <Link
                        to={`/catalogue/${book.book_id}`}
                        className="catalogue-book__button"
                      >
                        View book
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

export default Catalogue;