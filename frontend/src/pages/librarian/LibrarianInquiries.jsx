import { useEffect, useMemo, useState } from "react";

import {
  FaEnvelope,
  FaSearch,
  FaEye,
  FaFilter,
  FaTimes,
  FaClock,
  FaCheckCircle,
  FaReply,
  FaUser,
} from "react-icons/fa";

import {
  getAssignedInquiries,
  getInquiryById,
  updateInquiry,
} from "../../services/contactInquiryService";

import "./LibrarianInquiries.css";


function LibrarianInquiries() {

  /*
  ==================================================
  STATE
  ==================================================
  */

  const [inquiries, setInquiries] = useState([]);

  const [selectedInquiry, setSelectedInquiry] =
    useState(null);

  const [searchTerm, setSearchTerm] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("All");

  const [priorityFilter, setPriorityFilter] =
    useState("All");

  const [loading, setLoading] =
    useState(true);

  const [detailsLoading, setDetailsLoading] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [editStatus, setEditStatus] =
    useState("");

  const [editPriority, setEditPriority] =
    useState("");

  const [editResponse, setEditResponse] =
    useState("");


  /*
  ==================================================
  LOAD ASSIGNED INQUIRIES
  ==================================================
  */

  const loadInquiries = async () => {

    try {

      setLoading(true);
      setError("");

      const data =
        await getAssignedInquiries();

      setInquiries(
        data.inquiries || []
      );

    } catch (err) {

      console.error(
        "Load assigned inquiries error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to load assigned inquiries."
      );

    } finally {

      setLoading(false);

    }

  };


  /*
  ==================================================
  INITIAL LOAD
  ==================================================
  */

  useEffect(() => {

    loadInquiries();

  }, []);


  /*
  ==================================================
  FILTER INQUIRIES
  ==================================================
  */

  const filteredInquiries = useMemo(() => {

    return inquiries.filter(
      (inquiry) => {

        const search =
          searchTerm
            .toLowerCase()
            .trim();

        const matchesSearch =
          !search ||
          inquiry.name
            ?.toLowerCase()
            .includes(search) ||
          inquiry.email
            ?.toLowerCase()
            .includes(search) ||
          inquiry.subject
            ?.toLowerCase()
            .includes(search);

        const matchesStatus =
          statusFilter === "All" ||
          inquiry.status === statusFilter;

        const matchesPriority =
          priorityFilter === "All" ||
          inquiry.priority === priorityFilter;

        return (
          matchesSearch &&
          matchesStatus &&
          matchesPriority
        );

      }
    );

  }, [
    inquiries,
    searchTerm,
    statusFilter,
    priorityFilter,
  ]);


  /*
  ==================================================
  OPEN INQUIRY
  ==================================================
  */

  const handleOpenInquiry = async (
    inquiryId
  ) => {

    try {

      setDetailsLoading(true);
      setError("");
      setSuccess("");

      const data =
        await getInquiryById(
          inquiryId
        );

      const inquiry =
        data.inquiry;

      setSelectedInquiry(
        inquiry
      );

      setEditStatus(
        inquiry.status || ""
      );

      setEditPriority(
        inquiry.priority || ""
      );

      setEditResponse(
        inquiry.admin_response || ""
      );

    } catch (err) {

      console.error(
        "Load inquiry details error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to load inquiry details."
      );

    } finally {

      setDetailsLoading(false);

    }

  };


  /*
  ==================================================
  CLOSE DETAILS
  ==================================================
  */

  const closeDetails = () => {

    if (saving) {
      return;
    }

    setSelectedInquiry(null);

    setEditStatus("");
    setEditPriority("");
    setEditResponse("");

  };


  /*
  ==================================================
  SAVE RESPONSE / UPDATE
  ==================================================
  */

  const handleSave = async () => {

    if (!selectedInquiry) {
      return;
    }

    /*
    ------------------------------------------
    Response validation
    ------------------------------------------
    */

    if (
      editResponse.trim() &&
      editResponse.trim().length < 2
    ) {

      setError(
        "Please enter a valid response."
      );

      return;

    }


    try {

      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {

        status:
          editStatus,

        priority:
          editPriority,

        /*
        ------------------------------------------
        IMPORTANT:
        Librarian does NOT send assigned_to.
        The backend keeps the existing assignment.
        ------------------------------------------
        */

        admin_response:
          editResponse.trim()

      };


      await updateInquiry(
        selectedInquiry.inquiry_id,
        payload
      );


      setSuccess(
        "Inquiry response updated successfully."
      );


      /*
      ------------------------------------------
      Refresh list
      ------------------------------------------
      */

      await loadInquiries();


      /*
      ------------------------------------------
      Refresh current inquiry
      ------------------------------------------
      */

      const refreshed =
        await getInquiryById(
          selectedInquiry.inquiry_id
        );

      const refreshedInquiry =
        refreshed.inquiry;

      setSelectedInquiry(
        refreshedInquiry
      );

      setEditStatus(
        refreshedInquiry.status || ""
      );

      setEditPriority(
        refreshedInquiry.priority || ""
      );

      setEditResponse(
        refreshedInquiry.admin_response || ""
      );


    } catch (err) {

      console.error(
        "Update librarian inquiry error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to update inquiry."
      );

    } finally {

      setSaving(false);

    }

  };


  /*
  ==================================================
  STATISTICS
  ==================================================
  */

  const totalCount =
    inquiries.length;

  const newCount =
    inquiries.filter(
      (item) =>
        item.status === "New"
    ).length;

  const progressCount =
    inquiries.filter(
      (item) =>
        item.status === "In Progress"
    ).length;

  const repliedCount =
    inquiries.filter(
      (item) =>
        item.status === "Replied"
    ).length;

  const resolvedCount =
    inquiries.filter(
      (item) =>
        item.status === "Resolved"
    ).length;


  const statCards = [

    {
      label: "Assigned",
      value: totalCount,
      icon: <FaEnvelope />,
      className: "total",
    },

    {
      label: "New",
      value: newCount,
      icon: <FaClock />,
      className: "new",
    },

    {
      label: "In Progress",
      value: progressCount,
      icon: <FaReply />,
      className: "progress",
    },

    {
      label: "Replied",
      value: repliedCount,
      icon: <FaCheckCircle />,
      className: "replied",
    },

    {
      label: "Resolved",
      value: resolvedCount,
      icon: <FaCheckCircle />,
      className: "resolved",
    },

  ];


  /*
  ==================================================
  RENDER
  ==================================================
  */

  return (

    <div className="librarian-inquiries-page">

      {/* ==========================================
          PAGE HEADER
      =========================================== */}

      <div className="librarian-inquiries-header">

        <div className="librarian-inquiries-title-row">

          <div className="librarian-inquiries-title-icon">
            <FaEnvelope />
          </div>

          <div>

            <h1>
              Assigned Inquiries
            </h1>

            <p>
              Review and respond to inquiries
              assigned to you.
            </p>

          </div>

        </div>

      </div>


      {/* ==========================================
          ALERTS
      =========================================== */}

      {error && (

        <div className="librarian-inquiry-alert error">

          <span>
            {error}
          </span>

          <button
            onClick={() =>
              setError("")
            }
            aria-label="Close error"
          >
            <FaTimes />
          </button>

        </div>

      )}


      {success && (

        <div className="librarian-inquiry-alert success">

          <span>
            {success}
          </span>

          <button
            onClick={() =>
              setSuccess("")
            }
            aria-label="Close success"
          >
            <FaTimes />
          </button>

        </div>

      )}


      {/* ==========================================
          STATISTICS
      =========================================== */}

      <div className="librarian-inquiry-stat-grid">

        {statCards.map(
          (stat) => (

            <div
              key={stat.label}
              className="librarian-inquiry-stat-card"
            >

              <div
                className={`librarian-inquiry-stat-icon ${stat.className}`}
              >
                {stat.icon}
              </div>

              <div>

                <span>
                  {stat.label}
                </span>

                <strong>
                  {stat.value}
                </strong>

              </div>

            </div>

          )
        )}

      </div>


      {/* ==========================================
          FILTER TOOLBAR
      =========================================== */}

      <div className="librarian-inquiry-toolbar">

        <div className="librarian-inquiry-search">

          <FaSearch />

          <input
            type="text"
            placeholder="Search by name, email or subject..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(
                event.target.value
              )
            }
          />

        </div>


        <div className="librarian-inquiry-filter">

          <FaFilter />

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value
              )
            }
          >

            <option value="All">
              All Statuses
            </option>

            <option value="New">
              New
            </option>

            <option value="In Progress">
              In Progress
            </option>

            <option value="Replied">
              Replied
            </option>

            <option value="Resolved">
              Resolved
            </option>

            <option value="Archived">
              Archived
            </option>

          </select>

        </div>


        <div className="librarian-inquiry-filter">

          <select
            value={priorityFilter}
            onChange={(event) =>
              setPriorityFilter(
                event.target.value
              )
            }
          >

            <option value="All">
              All Priorities
            </option>

            <option value="Low">
              Low
            </option>

            <option value="Normal">
              Normal
            </option>

            <option value="High">
              High
            </option>

            <option value="Urgent">
              Urgent
            </option>

          </select>

        </div>

      </div>


      {/* ==========================================
          TABLE
      =========================================== */}

      <div className="librarian-inquiry-table-card">

        <div className="librarian-inquiry-table-header">

          <div>

            <h2>
              My Assigned Inquiries
            </h2>

            <span>
              {filteredInquiries.length}{" "}
              {filteredInquiries.length === 1
                ? "inquiry"
                : "inquiries"}
            </span>

          </div>

        </div>


        {loading ? (

          <div className="librarian-inquiry-state">

            <div className="librarian-inquiry-spinner" />

            <p>
              Loading assigned inquiries...
            </p>

          </div>

        ) : filteredInquiries.length === 0 ? (

          <div className="librarian-inquiry-state">

            <FaEnvelope />

            <h3>
              No assigned inquiries
            </h3>

            <p>
              You currently have no inquiries
              matching your filters.
            </p>

          </div>

        ) : (

          <div className="librarian-inquiry-table-wrapper">

            <table className="librarian-inquiry-table">

              <thead>

                <tr>

                  <th>
                    Inquiry
                  </th>

                  <th>
                    Subject
                  </th>

                  <th>
                    Priority
                  </th>

                  <th>
                    Status
                  </th>

                  <th>
                    Date
                  </th>

                  <th>
                    Action
                  </th>

                </tr>

              </thead>

              <tbody>

                {filteredInquiries.map(
                  (inquiry) => (

                    <tr
                      key={
                        inquiry.inquiry_id
                      }
                    >

                      {/* Inquiry */}

                      <td>

                        <div className="librarian-inquiry-person">

                          <div className="librarian-inquiry-avatar">

                            {inquiry.name
                              ?.charAt(0)
                              ?.toUpperCase()}

                          </div>

                          <div>

                            <strong>
                              {inquiry.name}
                            </strong>

                            <span>
                              {inquiry.email}
                            </span>

                          </div>

                        </div>

                      </td>


                      {/* Subject */}

                      <td>

                        <div className="librarian-inquiry-subject">

                          <strong>
                            {inquiry.subject}
                          </strong>

                          <span>
                            {inquiry.message}
                          </span>

                        </div>

                      </td>


                      {/* Priority */}

                      <td>

                        <span
                          className={`librarian-inquiry-badge priority-${inquiry.priority
                            ?.toLowerCase()}`}
                        >
                          {inquiry.priority}
                        </span>

                      </td>


                      {/* Status */}

                      <td>

                        <span
                          className={`librarian-inquiry-badge status-${inquiry.status
                            ?.toLowerCase()
                            .replace(
                              /\s+/g,
                              "-"
                            )}`}
                        >
                          {inquiry.status}
                        </span>

                      </td>


                      {/* Date */}

                      <td>

                        <span className="librarian-inquiry-date">

                          {new Date(
                            inquiry.created_at
                          ).toLocaleDateString(
                            undefined,
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }
                          )}

                        </span>

                      </td>


                      {/* Action */}

                      <td>

                        <button
                          className="librarian-view-inquiry-btn"
                          onClick={() =>
                            handleOpenInquiry(
                              inquiry.inquiry_id
                            )
                          }
                        >

                          <FaEye />

                          View

                        </button>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* ==========================================
          DETAILS MODAL
      =========================================== */}

      {selectedInquiry && (

        <div
          className="librarian-inquiry-modal-overlay"
          onMouseDown={(event) => {

            if (
              event.target ===
              event.currentTarget
            ) {

              closeDetails();

            }

          }}
        >

          <div className="librarian-inquiry-modal">

            {/* Modal Header */}

            <div className="librarian-inquiry-modal-header">

              <div>

                <span>
                  Inquiry #
                  {selectedInquiry.inquiry_id}
                </span>

                <h2>
                  {selectedInquiry.subject}
                </h2>

              </div>


              <button
                className="librarian-modal-close-btn"
                onClick={closeDetails}
                disabled={saving}
                aria-label="Close"
              >
                <FaTimes />
              </button>

            </div>


            {detailsLoading ? (

              <div className="librarian-inquiry-state">

                <div className="librarian-inquiry-spinner" />

                <p>
                  Loading inquiry...
                </p>

              </div>

            ) : (

              <>

                <div className="librarian-inquiry-modal-body">

                  {/* ==================================
                      CONTACT INFORMATION
                  =================================== */}

                  <div className="librarian-inquiry-detail-section">

                    <h3>
                      Contact Information
                    </h3>

                    <div className="librarian-contact-info-grid">

                      <div>

                        <span>
                          <FaUser />
                          Name
                        </span>

                        <strong>
                          {selectedInquiry.name}
                        </strong>

                      </div>


                      <div>

                        <span>
                          <FaEnvelope />
                          Email
                        </span>

                        <strong>
                          {selectedInquiry.email}
                        </strong>

                      </div>

                    </div>

                  </div>


                  {/* ==================================
                      ORIGINAL MESSAGE
                  =================================== */}

                  <div className="librarian-inquiry-detail-section">

                    <h3>
                      Original Message
                    </h3>

                    <div className="librarian-inquiry-message-box">

                      {selectedInquiry.message}

                    </div>

                  </div>


                  {/* ==================================
                      MANAGEMENT
                  =================================== */}

                  <div className="librarian-inquiry-detail-section">

                    <h3>
                      Inquiry Management
                    </h3>

                    <div className="librarian-inquiry-edit-grid">

                      {/* Status */}

                      <div className="librarian-inquiry-field">

                        <label>
                          Status
                        </label>

                        <select
                          value={editStatus}
                          onChange={(event) =>
                            setEditStatus(
                              event.target.value
                            )
                          }
                        >

                          <option value="New">
                            New
                          </option>

                          <option value="In Progress">
                            In Progress
                          </option>

                          <option value="Replied">
                            Replied
                          </option>

                          <option value="Resolved">
                            Resolved
                          </option>

                          <option value="Archived">
                            Archived
                          </option>

                        </select>

                      </div>


                      {/* Priority */}

                      <div className="librarian-inquiry-field">

                        <label>
                          Priority
                        </label>

                        <select
                          value={editPriority}
                          onChange={(event) =>
                            setEditPriority(
                              event.target.value
                            )
                          }
                        >

                          <option value="Low">
                            Low
                          </option>

                          <option value="Normal">
                            Normal
                          </option>

                          <option value="High">
                            High
                          </option>

                          <option value="Urgent">
                            Urgent
                          </option>

                        </select>

                      </div>

                    </div>


                    {/* Response */}

                    <div className="librarian-inquiry-field response-field">

                      <label>
                        Response
                      </label>

                      <textarea
                        rows="7"
                        placeholder="Write your response to the member..."
                        value={editResponse}
                        onChange={(event) =>
                          setEditResponse(
                            event.target.value
                          )
                        }
                      />

                      <small>
                        Saving a response records it
                        against this inquiry. If your
                        backend email integration is
                        enabled, the response can also
                        be emailed to the inquiry sender.
                      </small>

                    </div>

                  </div>


                  {/* ==================================
                      EXISTING RESPONSE
                  =================================== */}

                  {selectedInquiry.admin_response && (

                    <div className="librarian-inquiry-detail-section">

                      <h3>
                        Current Recorded Response
                      </h3>

                      <div className="librarian-existing-response">

                        <FaReply />

                        <p>
                          {selectedInquiry.admin_response}
                        </p>

                      </div>

                    </div>

                  )}


                  {/* ==================================
                      METADATA
                  =================================== */}

                  <div className="librarian-inquiry-detail-section">

                    <h3>
                      Inquiry Information
                    </h3>

                    <div className="librarian-inquiry-meta-grid">

                      <div>

                        <span>
                          Created
                        </span>

                        <strong>
                          {new Date(
                            selectedInquiry.created_at
                          ).toLocaleString()}
                        </strong>

                      </div>


                      <div>

                        <span>
                          Last Updated
                        </span>

                        <strong>
                          {new Date(
                            selectedInquiry.updated_at
                          ).toLocaleString()}
                        </strong>

                      </div>


                      <div>

                        <span>
                          Responded
                        </span>

                        <strong>
                          {selectedInquiry.responded_at
                            ? new Date(
                                selectedInquiry.responded_at
                              ).toLocaleString()
                            : "Not yet responded"}
                        </strong>

                      </div>

                    </div>

                  </div>

                </div>


                {/* Modal Footer */}

                <div className="librarian-inquiry-modal-footer">

                  <button
                    className="librarian-secondary-action-btn"
                    onClick={closeDetails}
                    disabled={saving}
                  >
                    Cancel
                  </button>


                  <button
                    className="librarian-primary-action-btn"
                    onClick={handleSave}
                    disabled={saving}
                  >

                    {saving
                      ? "Saving..."
                      : "Save Response"}

                  </button>

                </div>

              </>

            )}

          </div>

        </div>

      )}

    </div>

  );

}


export default LibrarianInquiries;