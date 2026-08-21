import { useEffect, useState } from "react";

import {
  FaQuestionCircle,
  FaEnvelope,
  FaUser,
  FaTag,
  FaCommentAlt,
  FaPaperPlane,
  FaCheckCircle,
  FaExclamationCircle,
} from "react-icons/fa";

import memberPortalService from "../../services/memberPortalService";
import useMemberProfile from "../../hooks/useMemberProfile";

import "./MemberContact.css";


function MemberContact() {

  const {
    profile,
    loading: profileLoading,
  } = useMemberProfile();


  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });


  const [loading, setLoading] = useState(false);

  const [success, setSuccess] = useState("");

  const [error, setError] = useState("");


  // ==========================================
  // LOAD MEMBER INFORMATION
  // ==========================================

  useEffect(() => {

    if (!profile) {
      return;
    }

    setFormData((previous) => ({
      ...previous,
      name: profile.full_name || "",
      email: profile.email || "",
    }));

  }, [profile]);


  // ==========================================
  // HANDLE INPUT
  // ==========================================

  const handleChange = (event) => {

    const {
      name,
      value,
    } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) {
      setError("");
    }

    if (success) {
      setSuccess("");
    }

  };


  // ==========================================
  // SUBMIT INQUIRY
  // ==========================================

  const handleSubmit = async (event) => {

    event.preventDefault();

    setError("");
    setSuccess("");


    // ----------------------------------------
    // Validate member profile
    // ----------------------------------------

    if (!profile) {

      setError(
        "Unable to identify your member account. Please refresh the page and try again."
      );

      return;
    }


    // ----------------------------------------
    // Validation
    // ----------------------------------------

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.subject.trim() ||
      !formData.message.trim()
    ) {

      setError(
        "Please complete all fields before submitting."
      );

      return;
    }


    try {

      setLoading(true);


      await memberPortalService.submitInquiry({

        name: formData.name.trim(),

        email: formData.email.trim(),

        subject: formData.subject.trim(),

        message: formData.message.trim(),

      });


      setSuccess(
        "Your message has been submitted successfully. Our library team will review it and respond to you."
      );


      setFormData((previous) => ({
        ...previous,
        subject: "",
        message: "",
      }));


    } catch (err) {

      console.error(
        "Member contact submission error:",
        err
      );


      setError(
        err.response?.data?.message ||
        "Unable to submit your message. Please try again."
      );

    } finally {

      setLoading(false);

    }

  };


  // ==========================================
  // PROFILE LOADING
  // ==========================================

  if (profileLoading) {

    return (

      <div className="member-contact-page">

        <div className="member-contact-header">

          <div className="member-contact-title-row">

            <div className="member-contact-title-icon">
              <FaQuestionCircle />
            </div>

            <div>

              <h1>
                Contact Library
              </h1>

              <p>
                Loading your member information...
              </p>

            </div>

          </div>

        </div>

      </div>

    );

  }


  // ==========================================
  // RENDER
  // ==========================================

  return (

    <div className="member-contact-page">


      {/* ======================================
          PAGE HEADER
      ====================================== */}

      <div className="member-contact-header">

        <div className="member-contact-title-row">

          <div className="member-contact-title-icon">
            <FaQuestionCircle />
          </div>

          <div>

            <h1>
              Contact Library
            </h1>

            <p>
              Need help? Send a message to the
              LibNexa library team.
            </p>

          </div>

        </div>

      </div>


      {/* ======================================
          CONTENT
      ====================================== */}

      <div className="member-contact-content">


        {/* ====================================
            INFORMATION CARD
        ==================================== */}

        <div className="member-contact-info-card">

          <div className="member-contact-info-icon">
            <FaQuestionCircle />
          </div>


          <h2>
            Need Help?
          </h2>


          <p>
            If you have a question about books,
            borrowing, reservations, fines,
            payments, or your library account,
            send us a message.
          </p>


          <div className="member-contact-info-list">

            <div>

              <FaCheckCircle />

              <span>
                Your inquiry will be reviewed
                by the library team.
              </span>

            </div>


            <div>

              <FaCheckCircle />

              <span>
                An administrator may assign
                your inquiry to a librarian.
              </span>

            </div>


            <div>

              <FaCheckCircle />

              <span>
                You will receive a response
                at the email address associated
                with your account.
              </span>

            </div>

          </div>

        </div>


        {/* ====================================
            CONTACT FORM
        ==================================== */}

        <div className="member-contact-form-card">

          <div className="member-contact-form-header">

            <h2>
              Send a Message
            </h2>

            <p>
              Please provide enough detail so
              our team can assist you efficiently.
            </p>

          </div>


          {/* ==================================
              SUCCESS
          ================================== */}

          {success && (

            <div className="member-contact-alert success">

              <FaCheckCircle />

              <span>
                {success}
              </span>

            </div>

          )}


          {/* ==================================
              ERROR
          ================================== */}

          {error && (

            <div className="member-contact-alert error">

              <FaExclamationCircle />

              <span>
                {error}
              </span>

            </div>

          )}


          <form
            className="member-contact-form"
            onSubmit={handleSubmit}
          >


            {/* ==================================
                NAME
            ================================== */}

            <div className="member-contact-field">

              <label htmlFor="member-contact-name">
                Full Name
              </label>


              <div className="member-contact-input-wrapper">

                <FaUser />

                <input
                  id="member-contact-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  maxLength={100}
                  disabled
                />

              </div>

            </div>


            {/* ==================================
                EMAIL
            ================================== */}

            <div className="member-contact-field">

              <label htmlFor="member-contact-email">
                Email Address
              </label>


              <div className="member-contact-input-wrapper">

                <FaEnvelope />

                <input
                  id="member-contact-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Your account email"
                  maxLength={150}
                  disabled
                />

              </div>

            </div>


            {/* ==================================
                SUBJECT
            ================================== */}

            <div className="member-contact-field">

              <label htmlFor="member-contact-subject">
                Subject
              </label>


              <div className="member-contact-input-wrapper">

                <FaTag />

                <input
                  id="member-contact-subject"
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="What do you need help with?"
                  maxLength={200}
                  disabled={loading}
                />

              </div>

            </div>


            {/* ==================================
                MESSAGE
            ================================== */}

            <div className="member-contact-field">

              <label htmlFor="member-contact-message">
                Message
              </label>


              <div className="member-contact-textarea-wrapper">

                <FaCommentAlt />

                <textarea
                  id="member-contact-message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Describe your question or problem..."
                  rows={6}
                  maxLength={2000}
                  disabled={loading}
                />

              </div>

            </div>


            {/* ==================================
                SUBMIT
            ================================== */}

            <button
              type="submit"
              className="member-contact-submit-btn"
              disabled={
                loading ||
                profileLoading ||
                !profile
              }
            >

              <FaPaperPlane />

              <span>

                {loading
                  ? "Sending..."
                  : "Send Message"}

              </span>

            </button>


          </form>

        </div>

      </div>

    </div>

  );

}


export default MemberContact;