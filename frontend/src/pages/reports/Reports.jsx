import { useState } from "react";
import { FaFileExcel, FaFilePdf, FaChartPie, FaEye } from "react-icons/fa";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Table from "../../components/ui/Table";
import Loader from "../../components/ui/Loader";
import PageHeader from "../../layouts/PageHeader";
import reportService from "../../services/reportService";
import "./Reports.css";

const reports = [
  ["borrowed-books", "Borrowed books", "A current circulation list for all books still on loan."],
  ["overdue-books", "Overdue books", "Prioritize follow-up with readers whose due dates have passed."],
  ["fines", "Fine collection", "Review fine balances and payment status across the library."],
  ["reservations", "Reservation queue", "Understand wait-list pressure and pending requests."],
  ["member-activity", "Member activity", "Measure engagement and borrowing patterns by member."],
];

const titleCase = (key) =>
  key.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

function Reports() {
  const [previewKey, setPreviewKey] = useState(null);
  const [previewTitle, setPreviewTitle] = useState("");
  const [rows, setRows] = useState([]);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const exportReport = (key, type) =>
    reportService.download(
      `/reports/${key}/${type}`,
      `${key}.${type === "excel" ? "xlsx" : "pdf"}`
    );

  const openPreview = async (key, title) => {
    setPreviewKey(key);
    setPreviewTitle(title);
    setLoading(true);
    setError("");
    setRows([]);

    try {
      const data = await reportService.get(key);

      setRows(data);

      if (data.length > 0) {
        setColumns(
          Object.keys(data[0]).map((field) => ({
            header: titleCase(field),
            accessor: field,
          }))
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

  const closePreview = () => {
    if (loading) return;
    setPreviewKey(null);
  };


  return (
    <section className="resource-page">

      <PageHeader
        eyebrow="Analytics & exports"
        title="Reports"
        description="Create polished, shareable reports from live library records."
      />


      <div className="report-grid">

        {reports.map(([key, title, description]) => (

          <Card className="report-card" key={key}>

            <div className="report-card__icon">
              <FaChartPie />
            </div>

            <h2>{title}</h2>

            <p>{description}</p>


            <div className="report-card__actions">

              <Button
                size="small"
                variant="outline"
                onClick={() => openPreview(key, title)}
              >
                <FaEye /> Preview
              </Button>


              <Button
                size="small"
                onClick={() => exportReport(key, "pdf")}
              >
                <FaFilePdf /> PDF
              </Button>


              <Button
                size="small"
                variant="outline"
                onClick={() => exportReport(key, "excel")}
              >
                <FaFileExcel /> Excel
              </Button>

            </div>

          </Card>

        ))}

      </div>



      <Modal
        isOpen={!!previewKey}
        onClose={closePreview}
        title={`${previewTitle} — Preview`}
        className="report-preview-modal"
      >


        {error && (
          <div className="resource-page__error" role="alert">
            {error}
          </div>
        )}


        {loading ? (

          <Loader text="Loading report data…" />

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