
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft, FaBookOpen, FaSignInAlt } from "react-icons/fa";

import PublicNavbar from "../../components/public/PublicNavbar";
import bookService from "../../services/bookService";
import "./CatalogueBookDetails.css";

function CatalogueBookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadBook = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await bookService.getById(id);

        if (!data || data.length === 0) {
          setError("Book not found.");
          return;
        }

        setBook(Array.isArray(data) ? data[0] : data);
      } catch (err) {
        console.error("Failed to load book:", err);
        setError("Unable to load this book.");
      } finally {
        setLoading(false);
      }
    };

    loadBook();
  }, [id]);

  const getCoverUrl = (coverImage) => {
    if (!coverImage) return null;

    if (coverImage.startsWith("http")) {
      return coverImage;
    }

    return `http://localhost:5000${coverImage}`;
  };

  if (loading) {
    return (
      <div className="catalogue-details-page">
        <PublicNavbar />

        <main className="catalogue-details-main">
          <div className="catalogue-details-state">
            Loading book details...
          </div>
        </main>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="catalogue-details-page">
        <PublicNavbar />

        <main className="catalogue-details-main">
          <div className="catalogue-details-state catalogue-details-state--error">
            <h2>Book Not Found</h2>
            <p>{error || "This book could not be found."}</p>

            <Link to="/catalogue" className="catalogue-details-back">
              <FaArrowLeft />
              Back to Catalogue
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const coverUrl = getCoverUrl(book.cover_image);

  return (
    <div className="catalogue-details-page">
      <PublicNavbar />

      <main className="catalogue-details-main">
        <div className="catalogue-details-container">

          <button
            className="catalogue-details-back-button"
            onClick={() => navigate("/catalogue")}
          >
            <FaArrowLeft />
            Back to Catalogue
          </button>

          <section className="catalogue-details-card">

            <div className="catalogue-details-cover">
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt={`${book.title} cover`}
                />
              ) : (
                <div className="catalogue-details-cover-placeholder">
                  <FaBookOpen />
                  <span>No Cover Available</span>
                </div>
              )}
            </div>

            <div className="catalogue-details-content">

              <span className="catalogue-details-eyebrow">
                LIBNEXA CATALOGUE
              </span>

              <h1>{book.title}</h1>

              <p className="catalogue-details-author">
                by {book.author}
              </p>

              {book.category && (
                <span className="catalogue-details-category">
                  {book.category}
                </span>
              )}

              <p className="catalogue-details-description">
                Explore this title in the LIBNEXA library catalogue.
                Sign in to your member account when you are ready to
                borrow or reserve this book.
              </p>

              <div className="catalogue-details-info">

                <div>
                  <span>ISBN</span>
                  <strong>{book.isbn || "Not available"}</strong>
                </div>

                <div>
                  <span>Publisher</span>
                  <strong>{book.publisher || "Not available"}</strong>
                </div>

                <div>
                  <span>Publication Year</span>
                  <strong>
                    {book.publication_year || "Not available"}
                  </strong>
                </div>

                <div>
                  <span>Availability</span>
                  <strong>
                    {book.available_copies} of {book.total_copies} copies
                  </strong>
                </div>

              </div>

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
    </div>
  );
}

export default CatalogueBookDetails;