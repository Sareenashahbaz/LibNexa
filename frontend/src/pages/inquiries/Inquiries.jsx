import { useEffect, useMemo, useState } from "react";

import {
  FaEnvelope,
  FaSearch,
  FaEye,
  FaFilter,
  FaTimes,
  FaUserTie,
  FaClock,
  FaCheckCircle,
  FaReply,
} from "react-icons/fa";

import {
  getAllInquiries,
  getInquiryStatistics,
  getInquiryById,
  updateInquiry,
  getAllLibrarians,
} from "../../services/contactInquiryService";

import "./Inquiries.css";


function Inquiries() {

  /*
  ==================================================
  STATE
  ==================================================
  */

  const [inquiries, setInquiries] = useState([]);

  const [statistics, setStatistics] = useState(null);

  const [librarians, setLibrarians] = useState([]);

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

  const [editAssignedTo, setEditAssignedTo] =
    useState("");

  const [editResponse, setEditResponse] =
    useState("");


  /*
  ==================================================
  LOAD INQUIRIES
  ==================================================
  */

  const loadInquiries = async () => {

    try {

      setLoading(true);
      setError("");

      const data = await getAllInquiries();

      setInquiries(
        data.inquiries || []
      );

    } catch (err) {

      console.error(
        "Load inquiries error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to load inquiries."
      );

    } finally {

      setLoading(false);

    }

  };


  /*
  ==================================================
  LOAD STATISTICS
  ==================================================
  */

  const loadStatistics = async () => {

    try {

      const data =
        await getInquiryStatistics();

      setStatistics(
        data.counts || null
      );

    } catch (err) {

      console.error(
        "Load inquiry statistics error:",
        err
      );

    }

  };


  /*
  ==================================================
  LOAD LIBRARIANS
  ==================================================
  */

  const loadLibrarians = async () => {

    try {

      const data =
        await getAllLibrarians();

      setLibrarians(
        data.librarians || []
      );

    } catch (err) {

      console.error(
        "Load librarians error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to load librarians."
      );

    }

  };


  /*
  ==================================================
  INITIAL LOAD
  ==================================================
  */

  useEffect(() => {

    loadInquiries();
    loadStatistics();
    loadLibrarians();

  }, []);


  /*
  ==================================================
  FILTERED INQUIRIES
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

      setEditAssignedTo(
        inquiry.assigned_to
          ? String(inquiry.assigned_to)
          : ""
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
    setEditAssignedTo("");
    setEditResponse("");

  };


  /*
  ==================================================
  SAVE INQUIRY
  ==================================================
  */

  const handleSave = async () => {

    if (!selectedInquiry) {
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

        assigned_to:
          editAssignedTo
            ? Number(editAssignedTo)
            : null,

        admin_response:
          editResponse.trim()

      };


      await updateInquiry(
        selectedInquiry.inquiry_id,
        payload
      );


      setSuccess(
        "Inquiry updated successfully."
      );


      await Promise.all([
        loadInquiries(),
        loadStatistics(),
      ]);


      const refreshed =
        await getInquiryById(
          selectedInquiry.inquiry_id
        );


      setSelectedInquiry(
        refreshed.inquiry
      );

      setEditStatus(
        refreshed.inquiry.status || ""
      );

      setEditPriority(
        refreshed.inquiry.priority || ""
      );

      setEditAssignedTo(
        refreshed.inquiry.assigned_to
          ? String(
              refreshed.inquiry.assigned_to
            )
          : ""
      );

      setEditResponse(
        refreshed.inquiry.admin_response || ""
      );


    } catch (err) {

      console.error(
        "Update inquiry error:",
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
  STAT CARD DATA
  ==================================================
  */

  const statCards = [

    {
      label: "Total",
      value:
        statistics?.total_inquiries ??
        inquiries.length ??
        0,
      icon: <FaEnvelope />,
      className: "total",
    },

    {
      label: "New",
      value:
        statistics?.new_inquiries ??
        0,
      icon: <FaClock />,
      className: "new",
    },

    {
      label: "In Progress",
      value:
        statistics?.in_progress_inquiries ??
        0,
      icon: <FaReply />,
      className: "progress",
    },

    {
      label: "Replied",
      value:
        statistics?.replied_inquiries ??
        0,
      icon: <FaCheckCircle />,
      className: "replied",
    },

    {
      label: "Resolved",
      value:
        statistics?.resolved_inquiries ??
        0,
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

    <div className="inquiries-page">

      {/* ==========================================
          PAGE HEADER
      =========================================== */}

      <div className="inquiries-header">

        <div>

          <div className="inquiries-title-row">

            <div className="inquiries-title-icon">
              <FaEnvelope />
            </div>

            <div>

              <h1>
                Contact Inquiries
              </h1>

              <p>
                Review, assign and manage
                public contact inquiries.
              </p>

            </div>

          </div>

        </div>

      </div>


      {/* ==========================================
          ALERTS
      =========================================== */}

      {error && (

        <div className="inquiry-alert error">

          {error}

          <button
            onClick={() => setError("")}
            aria-label="Close error"
          >
            <FaTimes />
          </button>

        </div>

      )}


      {success && (

        <div className="inquiry-alert success">

          {success}

          <button
            onClick={() => setSuccess("")}
            aria-label="Close success"
          >
            <FaTimes />
          </button>

        </div>

      )}


      {/* ==========================================
          STATISTICS
      =========================================== */}

      <div className="inquiry-stat-grid">

        {statCards.map((stat) => (

          <div
            key={stat.label}
            className="inquiry-stat-card"
          >

            <div
              className={`inquiry-stat-icon ${stat.className}`}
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

        ))}

      </div>


      {/* ==========================================
          FILTERS
      =========================================== */}

      <div className="inquiry-toolbar">

        <div className="inquiry-search">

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


        <div className="inquiry-filter">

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


        <div className="inquiry-filter">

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

      <div className="inquiry-table-card">

        <div className="inquiry-table-header">

          <div>

            <h2>
              All Inquiries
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

          <div className="inquiry-state">

            <div className="inquiry-spinner" />

            <p>
              Loading inquiries...
            </p>

          </div>

        ) : filteredInquiries.length === 0 ? (

          <div className="inquiry-state">

            <FaEnvelope />

            <h3>
              No inquiries found
            </h3>

            <p>
              No inquiries match your
              current filters.
            </p>

          </div>

        ) : (

          <div className="inquiry-table-wrapper">

            <table className="inquiry-table">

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
                    Assigned To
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

                      <td>

                        <div className="inquiry-person">

                          <div className="inquiry-avatar">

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


                      <td>

                        <div className="inquiry-subject">

                          <strong>
                            {inquiry.subject}
                          </strong>

                          <span>
                            {inquiry.message}
                          </span>

                        </div>

                      </td>


                      <td>

                        <span
                          className={`inquiry-badge priority-${inquiry.priority
                            ?.toLowerCase()}`}
                        >
                          {inquiry.priority}
                        </span>

                      </td>


                      <td>

                        <span
                          className={`inquiry-badge status-${inquiry.status
                            ?.toLowerCase()
                            .replace(
                              /\s+/g,
                              "-"
                            )}`}
                        >
                          {inquiry.status}
                        </span>

                      </td>


                      <td>

                        {inquiry.assigned_username ? (

                          <div className="assigned-user">

                            <FaUserTie />

                            <span>
                              {
                                inquiry.assigned_username
                              }
                            </span>

                          </div>

                        ) : (

                          <span className="unassigned">
                            Unassigned
                          </span>

                        )}

                      </td>


                      <td>

                        <span className="inquiry-date">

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


                      <td>

                        <button
                          className="view-inquiry-btn"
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
          className="inquiry-modal-overlay"
          onMouseDown={(event) => {

            if (
              event.target ===
              event.currentTarget
            ) {
              closeDetails();
            }

          }}
        >

          <div className="inquiry-modal">

            <div className="inquiry-modal-header">

              <div>

                <span>
                  Inquiry #
                  {
                    selectedInquiry.inquiry_id
                  }
                </span>

                <h2>
                  {
                    selectedInquiry.subject
                  }
                </h2>

              </div>


              <button
                className="modal-close-btn"
                onClick={closeDetails}
                disabled={saving}
                aria-label="Close"
              >
                <FaTimes />
              </button>

            </div>


            {detailsLoading ? (

              <div className="inquiry-state">

                <div className="inquiry-spinner" />

                <p>
                  Loading inquiry...
                </p>

              </div>

            ) : (

              <>

                <div className="inquiry-modal-body">

                  {/* Contact Information */}

                  <div className="inquiry-detail-section">

                    <h3>
                      Contact Information
                    </h3>

                    <div className="contact-info-grid">

                      <div>

                        <span>
                          Name
                        </span>

                        <strong>
                          {
                            selectedInquiry.name
                          }
                        </strong>

                      </div>

                      <div>

                        <span>
                          Email
                        </span>

                        <strong>
                          {
                            selectedInquiry.email
                          }
                        </strong>

                      </div>

                    </div>

                  </div>


                  {/* Message */}

                  <div className="inquiry-detail-section">

                    <h3>
                      Message
                    </h3>

                    <div className="inquiry-message-box">

                      {
                        selectedInquiry.message
                      }

                    </div>

                  </div>


                  {/* Management */}

                  <div className="inquiry-detail-section">

                    <h3>
                      Inquiry Management
                    </h3>


                    <div className="inquiry-edit-grid">

                      {/* STATUS */}

                      <div className="inquiry-field">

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


                      {/* PRIORITY */}

                      <div className="inquiry-field">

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


                      {/* ASSIGNED LIBRARIAN */}

                      <div className="inquiry-field">

                        <label>
                          Assigned Librarian
                        </label>

                        <select
                          value={editAssignedTo}
                          onChange={(event) =>
                            setEditAssignedTo(
                              event.target.value
                            )
                          }
                        >

                          <option value="">
                            Unassigned
                          </option>

                          {librarians.map(
                            (librarian) => (

                              <option
                                key={
                                  librarian.user_id
                                }
                                value={
                                  librarian.user_id
                                }
                              >
                                {librarian.username}
                              </option>

                            )
                          )}

                        </select>

                        <small>
                          Select a Librarian to handle
                          this inquiry.
                        </small>

                      </div>

                    </div>


                    {/* RESPONSE */}

                    <div className="inquiry-field response-field">

                      <label>
                        Response
                      </label>

                      <textarea
                        rows="6"
                        placeholder="Write a response to the inquiry..."
                        value={
                          editResponse
                        }
                        onChange={(event) =>
                          setEditResponse(
                            event.target.value
                          )
                        }
                      />

                    </div>

                  </div>


                  {/* Metadata */}

                  <div className="inquiry-detail-section">

                    <h3>
                      Inquiry Information
                    </h3>

                    <div className="inquiry-meta-grid">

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
                          {
                            selectedInquiry.responded_at
                              ? new Date(
                                  selectedInquiry.responded_at
                                ).toLocaleString()
                              : "Not yet responded"
                          }
                        </strong>

                      </div>

                    </div>

                  </div>

                </div>


                <div className="inquiry-modal-footer">

                  <button
                    className="secondary-action-btn"
                    onClick={closeDetails}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    className="primary-action-btn"
                    onClick={handleSave}
                    disabled={saving}
                  >

                    {saving
                      ? "Saving..."
                      : "Save Changes"}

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


export default Inquiries;