import { useState } from "react";
import {
  FaFileExcel,
  FaFilePdf,
  FaChartPie,
  FaEye,
} from "react-icons/fa";

import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Table from "../../components/ui/Table";
import Loader from "../../components/ui/Loader";
import PageHeader from "../../layouts/PageHeader";
import reportService from "../../services/reportService";

import "./Reports.css";


/* ======================================================
   REPORT DEFINITIONS
====================================================== */

const reports = [
  [
    "borrowed-books",
    "Borrowed books",
    "A current circulation list for all books still on loan.",
  ],
  [
    "overdue-books",
    "Overdue books",
    "Prioritize follow-up with readers whose due dates have passed.",
  ],
  [
    "fines",
    "Fine collection",
    "Review fine balances and payment status across the library.",
  ],
  [
    "reservations",
    "Reservation queue",
    "Understand wait-list pressure and pending requests.",
  ],
  [
    "member-activity",
    "Member activity",
    "Measure engagement and borrowing patterns by member.",
  ],
];


/* ======================================================
   HELPERS
====================================================== */

const titleCase = (key) =>
  key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );


/*
 * Check whether a value looks like a date/time value.
 *
 * This is intentionally conservative so normal text,
 * numbers, IDs, and other report fields are not changed.
 */
const isDateValue = (value) => {
  if (value === null || value === undefined) {
    return false;
  }

  if (value instanceof Date) {
    return !Number.isNaN(value.getTime());
  }

  if (typeof value !== "string") {
    return false;
  }

  const trimmedValue = value.trim();

  /*
   * ISO-style date/time:
   * 2026-08-24T13:42:15.000Z
   * 2026-08-24T13:42:15
   */
  const isoDateTimePattern =
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

  /*
   * MySQL-style date/time:
   * 2026-08-24 13:42:15
   */
  const sqlDateTimePattern =
    /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/;

  /*
   * Date only:
   * 2026-08-24
   */
  const dateOnlyPattern =
    /^\d{4}-\d{2}-\d{2}$/;

  return (
    isoDateTimePattern.test(trimmedValue) ||
    sqlDateTimePattern.test(trimmedValue) ||
    dateOnlyPattern.test(trimmedValue)
  );
};


/*
 * Format a date value for the Reports preview.
 *
 * Only the date is displayed.
 * Time/timestamp information is removed.
 */
const formatReportDate = (value) => {
  if (!isDateValue(value)) {
    return value;
  }

  const date = value instanceof Date
    ? value
    : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
};


/* ======================================================
   ADAPTIVE PREVIEW DIMENSIONS
====================================================== */

function getPreviewDimensions(
  rowCount,
  columnCount
) {
  let width = "92vw";
  let maxHeight = "84vh";

  if (columnCount >= 8) {
    width = "96vw";
  } else if (columnCount >= 6) {
    width = "94vw";
  } else if (columnCount >= 4) {
    width = "92vw";
  } else {
    width = "88vw";
  }

  if (rowCount >= 50) {
    maxHeight = "92vh";
  } else if (rowCount >= 20) {
    maxHeight = "90vh";
  } else if (rowCount >= 10) {
    maxHeight = "88vh";
  } else {
    maxHeight = "82vh";
  }

  return {
    width,
    maxHeight,
  };
}


/* ======================================================
   ADAPTIVE MODAL SIZE
====================================================== */

function getPreviewSize(columnCount) {
  if (columnCount >= 8) {
    return "wide";
  }

  return "large";
}


/* ======================================================
   REPORTS COMPONENT
====================================================== */

function Reports() {
  const [previewKey, setPreviewKey] =
    useState(null);

  const [previewTitle, setPreviewTitle] =
    useState("");

  const [rows, setRows] =
    useState([]);

  const [columns, setColumns] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");


  /* ====================================================
     EXPORT REPORT
  ==================================================== */

  const exportReport = (key, type) =>
    reportService.download(
      `/reports/${key}/${type}`,
      `${key}.${type === "excel" ? "xlsx" : "pdf"}`
    );


  /* ====================================================
     OPEN PREVIEW
  ==================================================== */

  const openPreview = async (
    key,
    title
  ) => {
    setPreviewKey(key);

    setPreviewTitle(title);

    setLoading(true);

    setError("");

    setRows([]);

    setColumns([]);


    try {
      const data =
        await reportService.get(key);


      setRows(data);


      if (data.length > 0) {
        setColumns(
          Object.keys(data[0]).map(
            (field) => ({
              header: titleCase(field),
              accessor: field,

              /*
               * Format only date/time values in
               * the Reports preview.
               */
              render: (row) =>
                formatReportDate(
                  row[field]
                ),
            })
          )
        );
      } else {
        setColumns([]);
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Couldn't load this report's data. You may not have permission."
      );
    } finally {
      setLoading(false);
    }
  };


  /* ====================================================
     CLOSE PREVIEW
  ==================================================== */

  const closePreview = () => {
    if (loading) return;

    setPreviewKey(null);
  };


  /* ====================================================
     ADAPTIVE PREVIEW
  ==================================================== */

  const previewDimensions =
    getPreviewDimensions(
      rows.length,
      columns.length
    );

  const previewSize =
    getPreviewSize(
      columns.length
    );


  /* ====================================================
     RENDER
  ==================================================== */

  return (
    <section className="resource-page">

      <PageHeader
        eyebrow="Analytics & exports"
        title="Reports"
        description="Create polished, shareable reports from live library records."
      />


      <div className="report-grid">

        {reports.map(
          ([
            key,
            title,
            description,
          ]) => (

            <Card
              className="report-card"
              key={key}
            >

              <div className="report-card__icon">
                <FaChartPie />
              </div>


              <h2>
                {title}
              </h2>


              <p>
                {description}
              </p>


              <div className="report-card__actions">

                <Button
                  size="small"
                  variant="outline"
                  onClick={() =>
                    openPreview(
                      key,
                      title
                    )
                  }
                >
                  <FaEye />
                  Preview
                </Button>


                <Button
                  size="small"
                  onClick={() =>
                    exportReport(
                      key,
                      "pdf"
                    )
                  }
                >
                  <FaFilePdf />
                  PDF
                </Button>


                <Button
                  size="small"
                  variant="outline"
                  onClick={() =>
                    exportReport(
                      key,
                      "excel"
                    )
                  }
                >
                  <FaFileExcel />
                  Excel
                </Button>

              </div>

            </Card>

          )
        )}

      </div>


      {/* ==================================================
          REPORT PREVIEW
      ================================================== */}

      <Modal
        isOpen={!!previewKey}
        onClose={closePreview}
        title={`${previewTitle} — Preview`}
        className="report-preview-modal"
        size={previewSize}
        width={previewDimensions.width}
        maxHeight={previewDimensions.maxHeight}
      >

        {error && (
          <div
            className="resource-page__error"
            role="alert"
          >
            {error}
          </div>
        )}


        {loading ? (

          <Loader
            text="Loading report data…"
          />

        ) : (

          <div className="report-preview-table">

            <Table
              columns={columns}
              data={rows}
              loading={false}
            />

          </div>

        )}

      </Modal>

    </section>
  );
}


export default Reports;