import { useState } from "react";
import {
  FaEnvelope,
  FaQuestionCircle,
  FaHeadset,
  FaInfoCircle,
} from "react-icons/fa";

import "./MemberHelp.css";

function MemberHelp() {
  const [formData, setFormData] = useState({
    subject: "",
    message: "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    // Backend integration will be added in the next controlled step.
    console.log("Member help form:", formData);
  };

  return (
    <div className="member-help-page">

      {/* Page Header */}
      <div className="member-help-header">

        <div className="member-help-title-row">

          <div className="member-help-title-icon">
            <FaHeadset />
          </div>

          <div>
            <h1>Contact & Need Help</h1>

            <p>
              Have a question or need assistance?
              Send a message to the LibNexa team.
            </p>
          </div>

        </div>

      </div>


      {/* Main Content */}
      <div className="member-help-grid">

        {/* Information Card */}
        <div className="member-help-info-card">

          <div className="member-help-info-icon">
            <FaQuestionCircle />
          </div>

          <h2>How can we help?</h2>

          <p>
            If you are experiencing an issue with your
            library account, borrowing, reservations,
            fines, or anything else related to LibNexa,
            you can contact our library team here.
          </p>


          <div className="member-help-info-item">

            <FaEnvelope />

            <div>
              <strong>Send us a message</strong>

              <span>
                Describe your question or problem clearly
                so our team can assist you.
              </span>
            </div>

          </div>


          <div className="member-help-info-item">

            <FaInfoCircle />

            <div>
              <strong>What happens next?</strong>

              <span>
                Your inquiry will be reviewed by the
                library team and handled by an authorized
                staff member.
              </span>
            </div>

          </div>

        </div>


        {/* Contact Form */}
        <div className="member-help-form-card">

          <div className="member-help-form-header">

            <h2>Send a Message</h2>

            <p>
              Fill in the details below and submit your
              inquiry.
            </p>

          </div>


          <form onSubmit={handleSubmit}>

            <div className="member-help-field">

              <label htmlFor="subject">
                Subject
              </label>

              <input
                id="subject"
                name="subject"
                type="text"
                placeholder="What do you need help with?"
                value={formData.subject}
                onChange={handleChange}
                required
              />

            </div>


            <div className="member-help-field">

              <label htmlFor="message">
                Message
              </label>

              <textarea
                id="message"
                name="message"
                rows="7"
                placeholder="Describe your question or issue..."
                value={formData.message}
                onChange={handleChange}
                required
              />

            </div>


            <button
              type="submit"
              className="member-help-submit-btn"
            >
              <FaEnvelope />

              Send Inquiry
            </button>

          </form>

        </div>

      </div>

    </div>
  );
}

export default MemberHelp;