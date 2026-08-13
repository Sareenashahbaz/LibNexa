import { useEffect, useState } from "react";
import Card from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";
import PageHeader from "../../layouts/PageHeader";
import Button from "../../components/ui/Button";
import aiService from "../../services/intelligenceService";
import "./Intelligence.css";

function Intelligence() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      aiService.health(),
      aiService.acquisition(),
      aiService.risks(),
      aiService.insights(),
    ])
      .then(([health, books, risks, insights]) =>
        setData({ health, books, risks, insights })
      )
      .catch(() =>
        setError("Intelligence data is unavailable right now.")
      );
  }, []);

  if (!data && !error)
    return <Loader text="Building intelligence overview…" />;

  const getSeverityClass = (severity) => {
    const value = severity?.toLowerCase();

    if (value === "high") return "severity-high";
    if (value === "medium") return "severity-medium";
    if (value === "low") return "severity-low";

    return "";
  };

  const getRiskClass = (risk) => {
    const value = risk?.toLowerCase();

    if (value === "high") return "risk-high";
    if (value === "medium") return "risk-medium";
    if (value === "low") return "risk-low";

    return "";
  };

  return (
    <section className="resource-page">

      <PageHeader
        eyebrow="Decision Support"
        title="Intelligence Centre"
        description="Turn circulation and inventory signals into clear next actions."
        actions={
          <Button onClick={aiService.downloadIntelligenceReport}>
            Download Intelligence Report
          </Button>
        }
      />

      {error && <p className="intel-error">{error}</p>}


      {data && (
        <div className="intel-grid">


          {/* Health Card */}

          <Card className="intel-card">

            <h2>Library Health</h2>

            <div className="health">

              <div className="health__score">
                {data.health.health_score}
              </div>


              <div className="health-content">

                <strong className="health-grade">
                  {data.health.health_grade}
                </strong>


                {data.health.issues?.length ? (

                  <ul className="health-issues">

                    {data.health.issues.map((issue,index)=>(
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




          {/* Insights */}

          <Card className="intel-card">

            <h2>Priority Insights</h2>

            <div className="intel-list">

              {data.insights.slice(0,3).map((item,index)=>(

                <div 
                  className={`intel-list__item ${getSeverityClass(item.severity)}`}
                  key={index}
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


                </div>

              ))}

            </div>

          </Card>





          {/* Acquisition */}

          <Card className="intel-card full-width-card">

            <h2>Acquisition Signals</h2>


            <div className="table-wrapper">

            <table className="intel-table">

              <thead>

                <tr>
                  <th>Book Title</th>
                  <th>Priority</th>
                  <th>Recommendation</th>
                </tr>

              </thead>


              <tbody>

              {data.books.slice(0,6).map((book,index)=>(

                <tr key={index}>

                  <td>{book.title}</td>

                  <td>
                    <span className="priority-badge">
                      {book.priority_level}
                    </span>
                  </td>

                  <td>
                    {book.recommendation}
                  </td>

                </tr>

              ))}

              </tbody>


            </table>

            </div>

          </Card>





          {/* Member Risk */}

          <Card className="intel-card full-width-card">

            <h2>Member Risk Watchlist</h2>


            <div className="table-wrapper">

            <table className="intel-table">

              <thead>

                <tr>
                  <th>Member</th>
                  <th>Risk Level</th>
                  <th>Total Fine</th>
                </tr>

              </thead>


              <tbody>

              {data.risks.slice(0,6).map((member)=>(

                <tr key={member.member_id}>

                  <td>
                    {member.member_name}
                  </td>


                  <td>

                    <span className={`risk-badge ${getRiskClass(member.risk_level)}`}>
                      {member.risk_level}
                    </span>

                  </td>


                  <td>
                    Rs. {member.total_fines}
                  </td>


                </tr>

              ))}


              </tbody>

            </table>

            </div>

          </Card>


        </div>
      )}

    </section>
  );
}


export default Intelligence;