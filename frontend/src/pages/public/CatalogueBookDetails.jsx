import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaBookOpen,
  FaSignInAlt,
} from "react-icons/fa";

import PublicNavbar from "../../components/public/PublicNavbar";
import PublicFooter from "../../components/public/PublicFooter";

import bookService from "../../services/bookService";

import "./CatalogueBookDetails.css";

function CatalogueBookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /*
   * Determine where the visitor came from.
   *
   * Home:
   * Home → Book Details → Back to Home
   *
   * Catalogue:
   * Catalogue → Book Details → Back to Catalogue
   *
   * Direct URL:
   * /catalogue/:id → Back to Catalogue
   */
  const cameFromHome = location.state?.from === "home";

  const backPath = cameFromHome ? "/" : "/catalogue";
  const backLabel = cameFromHome
    ? "Back to Home"
    : "Back to Catalogue";

  useEffect(() => {
    const loadBook = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await bookService.getById(id);

        /*
         * Support both:
         * - direct object response
         * - array response
         */
        const bookData = Array.isArray(response)
          ? response[0]
          : response;

        if (!bookData) {
          setBook(null);
          setError("Book not found.");
          return;
        }

        setBook(bookData);
      } catch (err) {
        console.error("Failed to load book details:", err);

        setBook(null);
        setError("Unable to load this book.");
      } finally {
        setLoading(false);
      }
    };

    loadBook();
  }, [id]);

  /*
   * Convert backend cover path into a usable URL.
   *
   * Full URLs are preserved.
   * Relative backend paths are prefixed with the API server.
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

    return `https://libnexa-production.up.railway.app${coverImage}`;
  };

  /*
   * Loading state
   */
  if (loading) {
    return (
      <div className="catalogue-details-page">
        <PublicNavbar />

        <main className="catalogue-details-main">
          <div className="catalogue-details-state">
            <div className="catalogue-details-loading-indicator">
              Loading
            </div>

            <p>Loading book details...</p>
          </div>
        </main>

        <PublicFooter />
      </div>
    );
  }

  /*
   * Error / not found state
   */
  if (error || !book) {
    return (
      <div className="catalogue-details-page">
        <PublicNavbar />

        <main className="catalogue-details-main">
          <div
            className="catalogue-details-state catalogue-details-state--error"
            role="alert"
          >
            <div className="catalogue-details-state__icon">
              <FaBookOpen />
            </div>

            <h1>Book Not Found</h1>

            <p>
              {error || "This book could not be found in the catalogue."}
            </p>

            <button
              type="button"
              className="catalogue-details-back-button catalogue-details-back-button--primary"
              onClick={() => navigate(backPath)}
            >
              <FaArrowLeft />
              {backLabel}
            </button>
          </div>
        </main>

        <PublicFooter />
      </div>
    );
  }

  const coverUrl = getCoverUrl(book.cover_image);

  const availableCopies = Number(book.available_copies) || 0;
  const totalCopies = Number(book.total_copies) || 0;
  const isAvailable = availableCopies > 0;

  return (
    <div className="catalogue-details-page">
      <PublicNavbar />

      <main className="catalogue-details-main">
        <div className="catalogue-details-container">

          {/* ========================================
              BACK NAVIGATION
          ======================================== */}

          <button
            type="button"
            className="catalogue-details-back-button"
            onClick={() => navigate(backPath)}
          >
            <FaArrowLeft />
            {backLabel}
          </button>


          {/* ========================================
              BOOK DETAILS
          ======================================== */}

          <section className="catalogue-details-card">

            {/* ========================================
                BOOK COVER
            ======================================== */}

            <div className="catalogue-details-cover">

              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt={`${book.title} book cover`}
                />
              ) : (
                <div className="catalogue-details-cover-placeholder">
                  <FaBookOpen />

                  <span>
                    No Cover Available
                  </span>
                </div>
              )}

            </div>


            {/* ========================================
                BOOK INFORMATION
            ======================================== */}

            <div className="catalogue-details-content">

              <span className="public-section-label">
                LIBNEXA CATALOGUE
              </span>

              <h1>
                {book.title}
              </h1>

              <p className="catalogue-details-author">
                by {book.author || "Unknown author"}
              </p>

              {book.category && (
                <span className="catalogue-details-category">
                  {book.category}
                </span>
              )}


              {/* ========================================
                  AVAILABILITY STATUS
              ======================================== */}

              <div
                className={`catalogue-details-availability ${
                  isAvailable
                    ? "catalogue-details-availability--available"
                    : "catalogue-details-availability--unavailable"
                }`}
              >
                <span className="catalogue-details-availability__dot" />

                <span>
                  {isAvailable
                    ? `${availableCopies} ${
                        availableCopies === 1 ? "copy" : "copies"
                      } available`
                    : "Currently unavailable"}
                </span>
              </div>


              {/* ========================================
                  DESCRIPTION
              ======================================== */}

              <p className="catalogue-details-description">
                Explore this title in the LIBNEXA library catalogue.
                Sign in to your member account when you are ready to
                borrow or reserve this book.
              </p>


              {/* ========================================
                  BOOK INFORMATION
              ======================================== */}

              <div className="catalogue-details-info">

                <div className="catalogue-details-info__item">
                  <span>ISBN</span>

                  <strong>
                    {book.isbn || "Not available"}
                  </strong>
                </div>


                <div className="catalogue-details-info__item">
                  <span>Publisher</span>

                  <strong>
                    {book.publisher || "Not available"}
                  </strong>
                </div>


                <div className="catalogue-details-info__item">
                  <span>Publication Year</span>

                  <strong>
                    {book.publication_year || "Not available"}
                  </strong>
                </div>


                <div className="catalogue-details-info__item">
                  <span>Copies</span>

                  <strong>
                    {totalCopies > 0
                      ? `${availableCopies} of ${totalCopies} available`
                      : "Not available"}
                  </strong>
                </div>

              </div>


              {/* ========================================
                  ACTIONS
              ======================================== */}

              <div className="catalogue-details-actions">

                <Link
                  to="/login"
                  className="catalogue-details-primary-button"
                >
                  <FaSignInAlt />

                  Sign in to Borrow
                </Link>


                <Link
                  to="/register"
                  className="catalogue-details-secondary-button"
                >
                  Create Member Account
                </Link>

              </div>

            </div>

          </section>

        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

export default CatalogueBookDetails;