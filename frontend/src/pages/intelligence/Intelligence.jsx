import { useEffect, useState } from "react";
import Card from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";
import PageHeader from "../../layouts/PageHeader";
import Button from "../../components/ui/Button";
import intelligenceService from "../../services/intelligenceService";
import "./Intelligence.css";

function Intelligence() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const loadIntelligence = async () => {
    try {
      setError("");

      const [health, books, risks, insights] = await Promise.all([
        intelligenceService.health(),
        intelligenceService.acquisition(),
        intelligenceService.risks(),
        intelligenceService.insights(),
      ]);

      setData({
        health,
        books: books || [],
        risks: risks || [],
        insights: insights || [],
      });
    } catch (err) {
      console.error("Intelligence Center error:", err);

      setError(
        "Intelligence data is unavailable right now. Please try again."
      );
    }
  };

  useEffect(() => {
    loadIntelligence();
  }, []);

  if (!data && !error) {
    return <Loader text="Analyzing library data…" />;
  }

  const getSeverityClass = (severity) => {
    const value = String(severity || "").toLowerCase();

    if (value === "high") return "severity-high";
    if (value === "medium") return "severity-medium";
    if (value === "low") return "severity-low";

    return "";
  };

  const getRiskClass = (risk) => {
    const value = String(risk || "").toLowerCase();

    if (value === "high") return "risk-high";
    if (value === "medium") return "risk-medium";
    if (value === "low") return "risk-low";

    return "";
  };

  const getPriorityClass = (priority) => {
    const value = String(priority || "").toLowerCase();

    if (value === "high") return "severity-high";
    if (value === "medium") return "severity-medium";
    if (value === "low") return "severity-low";

    return "";
  };

  return (
    <section className="resource-page">

      <PageHeader
        eyebrow="Rule-Based Decision Support"
        title="Intelligence Centre"
        description="Analyze library activity, inventory, reservations, fines, and member behavior to support operational decisions."
        actions={
          <Button onClick={intelligenceService.downloadIntelligenceReport}>
            Download Intelligence Report
          </Button>
        }
      />

      {error && (
        <div className="intel-error">
          <p>{error}</p>

          <Button onClick={loadIntelligence}>
            Try Again
          </Button>
        </div>
      )}

      {data && (
        <div className="intel-grid">

          {/* =====================================================
              LIBRARY HEALTH
          ===================================================== */}

          <Card className="intel-card">

            <h2>Library Health</h2>

            <div className="health">

              <div className="health__score">
                {data.health?.health_score ?? 0}
              </div>

              <div className="health-content">

                <strong className="health-grade">
                  {data.health?.health_grade || "Unavailable"}
                </strong>

                {data.health?.issues?.length ? (
                  <ul className="health-issues">
                    {data.health.issues.map((issue, index) => (
                      <li key={index}>
                        {issue}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>
                    No current operational issues detected.
                  </p>
                )}

              </div>

            </div>

          </Card>


          {/* =====================================================
              PRIORITY INSIGHTS
          ===================================================== */}

          <Card className="intel-card">

            <h2>Priority Insights</h2>

            <div className="intel-list">

              {data.insights.length > 0 ? (

                data.insights.slice(0, 3).map((item, index) => (

                  <div
                    className={`intel-list__item ${getSeverityClass(
                      item.severity
                    )}`}
                    key={`${item.type}-${index}`}
                  >

                    <div className="insight-header">

                      <strong>
                        {item.type}
                      </strong>

                      <span className="severity-badge">
                        {item.severity}
                      </span>

                    </div>

                    <p>
                      {item.message}
                    </p>

                    {item.action && (
                      <small>
                        Action: {item.action}
                      </small>
                    )}

                  </div>

                ))

              ) : (

                <p>
                  No actionable insights detected.
                </p>

              )}

            </div>

          </Card>


          {/* =====================================================
              ACQUISITION INTELLIGENCE
          ===================================================== */}

          <Card className="intel-card full-width-card">

            <div className="intel-section-header">

              <div>
                <h2>Acquisition Intelligence</h2>

                <p>
                  Books are prioritized using borrowing demand,
                  available stock, and pending reservations.
                </p>
              </div>

            </div>

            <div className="table-wrapper">

              <table className="intel-table">

                <thead>

                  <tr>
                    <th>Book Title</th>
                    <th>Demand</th>
                    <th>Available</th>
                    <th>Reservations</th>
                    <th>Priority</th>
                    <th>Recommendation</th>
                  </tr>

                </thead>

                <tbody>

                  {data.books.length > 0 ? (

                    data.books.slice(0, 6).map((book) => (

                      <tr key={book.book_id}>

                        <td>
                          {book.title}
                        </td>

                        <td>
                          {book.borrow_count}
                        </td>

                        <td>
                          {book.available_copies}
                        </td>

                        <td>
                          {book.pending_reservations}
                        </td>

                        <td>

                          <span
                            className={`priority-badge ${getPriorityClass(
                              book.priority_level
                            )}`}
                          >
                            {book.priority_level}
                          </span>

                        </td>

                        <td>
                          {book.recommendation}
                        </td>

                      </tr>

                    ))

                  ) : (

                    <tr>
                      <td colSpan="6">
                        No acquisition data available.
                      </td>
                    </tr>

                  )}

                </tbody>

              </table>

            </div>

          </Card>


          {/* =====================================================
              MEMBER RISK
          ===================================================== */}

          <Card className="intel-card full-width-card">

            <div className="intel-section-header">

              <div>
                <h2>Member Risk Watchlist</h2>

                <p>
                  Members are classified using fine frequency
                  and accumulated unpaid fine amounts.
                </p>
              </div>

            </div>

            <div className="table-wrapper">

              <table className="intel-table">

                <thead>

                  <tr>
                    <th>Member</th>
                    <th>Fine Count</th>
                    <th>Total Fine</th>
                    <th>Risk Level</th>
                    <th>Recommendation</th>
                  </tr>

                </thead>

                <tbody>

                  {data.risks.length > 0 ? (

                    data.risks.slice(0, 6).map((member) => (

                      <tr key={member.member_id}>

                        <td>
                          {member.member_name}
                        </td>

                        <td>
                          {member.fine_count}
                        </td>

                        <td>
                          Rs.{" "}
                          {Number(member.total_fines || 0).toFixed(2)}
                        </td>

                        <td>

                          <span
                            className={`risk-badge ${getRiskClass(
                              member.risk_level
                            )}`}
                          >
                            {member.risk_level}
                          </span>

                        </td>

                        <td>
                          {member.recommendation}
                        </td>

                      </tr>

                    ))

                  ) : (

                    <tr>
                      <td colSpan="5">
                        No member risk data available.
                      </td>
                    </tr>

                  )}

                </tbody>

              </table>

            </div>

          </Card>


          {/* =====================================================
              INTELLIGENCE METHODOLOGY
          ===================================================== */}

          <Card className="intel-card full-width-card">

            <h2>Intelligence Methodology</h2>

            <div className="intel-methodology">

              <div>
                <strong>Demand Analysis</strong>
                <p>
                  Historical borrowing activity is used to identify
                  books and categories with stronger demand.
                </p>
              </div>

              <div>
                <strong>Acquisition Scoring</strong>
                <p>
                  Demand, inventory availability, and reservation
                  pressure are combined into a priority score.
                </p>
              </div>

              <div>
                <strong>Member Risk Analysis</strong>
                <p>
                  Fine frequency and accumulated fines determine
                  member risk levels.
                </p>
              </div>

              <div>
                <strong>Library Health</strong>
                <p>
                  Operational penalties are applied to reservations,
                  unpaid fines, inventory shortages, and risk members.
                </p>
              </div>

            </div>

          </Card>

        </div>
      )}

    </section>
  );
}

export default Intelligence;