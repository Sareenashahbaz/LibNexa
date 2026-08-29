import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaEnvelope,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaClock,
  FaPaperPlane,
  FaArrowLeft,
} from "react-icons/fa";

import PublicNavbar from "../../components/public/PublicNavbar";
import PublicFooter from "../../components/public/PublicFooter";
import catalogueImage from "../../assets/images/Catelogue image.jpg";

import contactInquiryService from "../../services/contactInquiryService";

import "./Contact.css";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (submitted) {
      setSubmitted(false);
    }

    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitted(false);
    setError("");
    setLoading(true);

    try {
      await contactInquiryService.submitInquiry(formData);

      setSubmitted(true);

      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (err) {
      console.error("Contact inquiry submission error:", err);

      const backendMessage =
        err?.response?.data?.message;

      setError(
        backendMessage ||
          "Unable to submit your message. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="public-contact-page">
      <PublicNavbar />

      <main>
        {/* ========================================
            HERO
        ======================================== */}

        <section className="public-contact-hero">
          <div
            className="public-contact-hero__background"
            style={{ backgroundImage: `url("${catalogueImage}")` }}
            aria-hidden="true"
          />

          <div className="public-contact-container public-contact-hero__container">

            <Link
              to="/"
              className="public-contact-back"
            >
              <FaArrowLeft />
              Back to Home
            </Link>

            <span className="public-section-label">
              GET IN TOUCH
            </span>

            <h1>
              We are here to help.
              <span>Let's stay connected.</span>
            </h1>

            <p>
              Have a question about LIBNEXA, the library catalogue,
              or your library experience? Get in touch with us and
              we will be happy to help.
            </p>

          </div>
        </section>


        {/* ========================================
            CONTACT INFORMATION + FORM
        ======================================== */}

        <section className="public-contact-main">
          <div className="public-contact-container public-contact-main__grid">

            {/* ========================================
                CONTACT INFORMATION
            ======================================== */}

            <div className="public-contact-info">

              <div className="public-contact-section-heading">

                <span className="public-section-label">
                  CONTACT INFORMATION
                </span>

                <h2>
                  Let's start a conversation.
                </h2>

                <p>
                  Reach out through any of the channels below.
                  Whether you need assistance or simply want to
                  learn more about LIBNEXA, we are ready to help.
                </p>

              </div>


              <div className="public-contact-info-list">

                <div className="public-contact-info-item">

                  <div className="public-contact-info-icon">
                    <FaEnvelope />
                  </div>

                  <div>
                    <span>Email</span>

                    <a href="mailto:info@libnexa.com">
                      info@libnexa.com
                    </a>
                  </div>

                </div>


                <div className="public-contact-info-item">

                  <div className="public-contact-info-icon">
                    <FaPhoneAlt />
                  </div>

                  <div>
                    <span>Phone</span>

                    <a href="tel:+920000000000">
                      +92 000 0000000
                    </a>
                  </div>

                </div>


                <div className="public-contact-info-item">

                  <div className="public-contact-info-icon">
                    <FaMapMarkerAlt />
                  </div>

                  <div>
                    <span>Location</span>

                    <p>
                      Library Information Centre
                    </p>
                  </div>

                </div>


                <div className="public-contact-info-item">

                  <div className="public-contact-info-icon">
                    <FaClock />
                  </div>

                  <div>
                    <span>Library Hours</span>

                    <p>
                      Monday – Friday
                      <br />
                      8:00 AM – 5:00 PM
                    </p>
                  </div>

                </div>

              </div>

            </div>


            {/* ========================================
                CONTACT FORM
            ======================================== */}

            <div className="public-contact-form-wrapper">

              <div className="public-contact-form-header">

                <span className="public-section-label">
                  SEND A MESSAGE
                </span>

                <h2>
                  How can we help?
                </h2>

              </div>


              {/* SUCCESS MESSAGE */}

              {submitted && (
                <div
                  className="public-contact-success"
                  role="status"
                  aria-live="polite"
                >
                  <strong>Message received.</strong>

                  <span>
                    Your message has been recorded successfully.
                    We will get back to you soon.
                  </span>
                </div>
              )}


              {/* ERROR MESSAGE */}

              {error && (
                <div
                  className="public-contact-success"
                  role="alert"
                  aria-live="assertive"
                >
                  <strong>Unable to send message.</strong>

                  <span>
                    {error}
                  </span>
                </div>
              )}


              <form
                className="public-contact-form"
                onSubmit={handleSubmit}
              >

                {/* NAME + EMAIL */}

                <div className="public-contact-form-row">

                  <div className="public-contact-field">

                    <label htmlFor="contact-name">
                      Your Name
                    </label>

                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      autoComplete="name"
                      required
                      disabled={loading}
                    />

                  </div>


                  <div className="public-contact-field">

                    <label htmlFor="contact-email">
                      Email Address
                    </label>

                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                      disabled={loading}
                    />

                  </div>

                </div>


                {/* SUBJECT */}

                <div className="public-contact-field">

                  <label htmlFor="contact-subject">
                    Subject
                  </label>

                  <input
                    id="contact-subject"
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="What would you like to ask?"
                    required
                    disabled={loading}
                  />

                </div>


                {/* MESSAGE */}

                <div className="public-contact-field">

                  <label htmlFor="contact-message">
                    Message
                  </label>

                  <textarea
                    id="contact-message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Write your message here..."
                    rows="6"
                    required
                    disabled={loading}
                  />

                </div>


                {/* SUBMIT */}

                <button
                  type="submit"
                  className="public-contact-submit"
                  disabled={loading}
                >
                  <span>
                    {loading
                      ? "Sending..."
                      : "Send Message"}
                  </span>

                  {!loading && <FaPaperPlane />}
                </button>

              </form>

            </div>

          </div>
        </section>


        {/* ========================================
            HELP / CATALOGUE
        ======================================== */}

        <section className="public-contact-help">
          <div className="public-contact-container">

            <div className="public-contact-help__content">

              <span className="public-section-label">
                NEED QUICK HELP?
              </span>

              <h2>
                Looking for something in the library?
              </h2>

              <p>
                You can explore the public catalogue without
                signing in. Search by book title, author, or
                category and discover available resources.
              </p>

              <Link
                to="/catalogue"
                className="public-contact-help__button"
              >
                Explore Catalogue
              </Link>

            </div>

          </div>
        </section>

      </main>

      <PublicFooter />
    </div>
  );
}

export default Contact;