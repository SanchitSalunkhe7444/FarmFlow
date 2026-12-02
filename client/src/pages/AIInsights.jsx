
import { useState } from "react";
import Navbar from "../components/Navbar";
import "./AIInsights.css";

function AIInsights() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generateReport = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "https://farmflow-backend-248s.onrender.com/api/insights/generate",
        { method: "POST" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to generate report");
      }

      setReport(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const total = report?.totalTasks ?? 0;
  const completed = report?.completedTasks ?? 0;
  const pending = report?.pendingTasks ?? 0;
  const progress = report?.inProgressTasks ?? 0;
  const productivity = report?.productivityScore ?? 0;

  const chartStyle = {
    background: `conic-gradient(
      #299653 0% ${total ? completed / total * 100 : 0}%,
      #e9b44c ${total ? completed / total * 100 : 0}% ${total ? (completed + pending) / total * 100 : 0}%,
      #5598d4 ${total ? (completed + pending) / total * 100 : 0}% 100%
    )`,
  };

  const bars = [
    { label: "Completed", value: completed, color: "#299653" },
    { label: "Pending", value: pending, color: "#e9b44c" },
    { label: "In Progress", value: progress, color: "#5598d4" },
  ];

  const downloadReport = () => {
    if (!report) return;

    const rows = [
      ["FarmFlow AI Insights Report"],
      ["Generated At", report.generatedAt || ""],
      ["Total Workers", report.totalWorkers],
      ["Total Tasks", total],
      ["Completed Tasks", completed],
      ["Pending Tasks", pending],
      ["In Progress Tasks", progress],
      ["Productivity", `${productivity}%`],
      ["AI Summary", report.aiSummary || ""],
      ["Recommendations"],
      ...(report.recommendations || []).map((item) => [item]),
    ];

    const csv = rows
      .map((row) =>
        row.map((value) =>
          `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "FarmFlow-AI-Insights.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const recommendations = report?.recommendations || [];

  return (
    <div className="ai-page">
      <Navbar />

      <main className="ai-container">
        <header className="ai-header">
          <div>
            <span className="ai-tag">SMART FARM ANALYTICS</span>
            <h1>🌾 AI Farm Insights</h1>
            <p>Monitor farm productivity and discover intelligent insights.</p>
          </div>

          <div className="ai-actions">
            {report && (
              <button className="ai-export" onClick={downloadReport}>
                <span>↓</span> Download CSV
              </button>
            )}

            <button
              className="ai-btn"
              onClick={generateReport}
              disabled={loading}
            >
              {loading ? "Analyzing..." : "✦ Generate AI Report"}
            </button>
          </div>
        </header>

        {error && <div className="ai-error">⚠ {error}</div>}

        <div className="ai-report-info">
          <span>● {report ? "Report Generated" : "Waiting for Analysis"}</span>
          <span>
            {report?.generatedAt
              ? `Last Updated: ${new Date(report.generatedAt).toLocaleString()}`
              : "Generate a report to view live analytics"}
          </span>
        </div>

        <section className="ai-stats">
          <div className="ai-card workers-card">
            <div className="ai-card-top">
              <span className="ai-icon">👨‍🌾</span>
              <span className="ai-card-label">WORKFORCE</span>
            </div>
            <h2>{report?.totalWorkers ?? "--"}</h2>
            <p>Total Active Workers</p>
          </div>

          <div className="ai-card tasks-card">
            <div className="ai-card-top">
              <span className="ai-icon">📋</span>
              <span className="ai-card-label">ALL TASKS</span>
            </div>
            <h2>{report ? total : "--"}</h2>
            <p>Total Assigned Tasks</p>
          </div>

          <div className="ai-card completed-card">
            <div className="ai-card-top">
              <span className="ai-icon">✅</span>
              <span className="ai-card-label">COMPLETED</span>
            </div>
            <h2>{report ? completed : "--"}</h2>
            <p>Successfully Completed</p>
          </div>

          <div className="ai-card pending-card">
            <div className="ai-card-top">
              <span className="ai-icon">⏳</span>
              <span className="ai-card-label">PENDING</span>
            </div>
            <h2>{report ? pending + progress : "--"}</h2>
            <p>Pending + In Progress</p>
          </div>
        </section>

        <section className="ai-main-grid">
          <div className="ai-panel ai-productivity">
            <div className="ai-section-heading">
              <div>
                <span className="ai-overline">PERFORMANCE</span>
                <h3>Productivity Overview</h3>
              </div>
              <span className="ai-live">● LIVE DATA</span>
            </div>

            <div className="ai-productivity-body">
              <div
                className="ai-donut"
                style={{
                  background: `conic-gradient(#299653 ${productivity}%, #eaf0eb ${productivity}% 100%)`,
                }}
              >
                <div className="ai-donut-inner">
                  <strong>{report ? `${productivity}%` : "--"}</strong>
                  <span>Productivity</span>
                </div>
              </div>

              <div className="ai-productivity-details">
                <h4>Farm Performance</h4>
                <p>
                  {report
                    ? `${completed} out of ${total} tasks completed successfully.`
                    : "Generate an AI report to analyze farm performance."}
                </p>

                <div className="ai-progress">
                  <span style={{ width: `${productivity}%` }} />
                </div>

                <span className="ai-muted">
                  {report ? `${productivity}% task completion rate` : "No report available"}
                </span>
              </div>
            </div>
          </div>

          <div className="ai-panel ai-task-chart">
            <div className="ai-section-heading">
              <div>
                <span className="ai-overline">TASK ANALYTICS</span>
                <h3>Task Status Breakdown</h3>
              </div>
              <span className="ai-chart-icon">▥</span>
            </div>

            {report && total > 0 ? (
              <>
                <div className="ai-chart-body">
                  <div className="ai-status-donut" style={chartStyle}>
                    <div className="ai-status-inner">
                      <strong>{total}</strong>
                      <span>Total Tasks</span>
                    </div>
                  </div>

                  <div className="ai-legend">
                    {bars.map((item) => (
                      <div className="ai-legend-item" key={item.label}>
                        <span style={{ background: item.color }} />
                        <div>
                          <strong>{item.value}</strong>
                          <small>{item.label}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="ai-chart-empty">
                {report ? "No tasks available for chart." : "Generate report to view task distribution."}
              </div>
            )}
          </div>
        </section>

        <section className="ai-main-grid ai-lower-grid">
          <div className="ai-panel">
            <div className="ai-section-heading">
              <div>
                <span className="ai-overline">WORK DETAILS</span>
                <h3>Task Analytics</h3>
              </div>
              <span className="ai-chart-icon">▤</span>
            </div>

            {report ? (
              <div className="ai-bars">
                {bars.map((item) => (
                  <div className="ai-bar-row" key={item.label}>
                    <div className="ai-bar-label">
                      <span>{item.label}</span>
                      <strong>{item.value}</strong>
                    </div>
                    <div className="ai-bar-track">
                      <span
                        style={{
                          width: `${total ? item.value / total * 100 : 0}%`,
                          background: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="ai-empty">Analytics will appear after report generation.</p>
            )}

            <div className="ai-total-box">
              <span>Total Tasks</span>
              <strong>{report ? total : "--"}</strong>
            </div>
          </div>

          <div className="ai-panel ai-summary-panel">
            <div className="ai-section-heading">
              <div>
                <span className="ai-overline">GEMINI POWERED</span>
                <h3>✦ AI Farm Summary</h3>
              </div>
              <span className="ai-ai-badge">GEMINI AI</span>
            </div>

            {report?.aiSummary ? (
              <p className="ai-summary-text">{report.aiSummary}</p>
            ) : (
              <p className="ai-empty">
                Gemini AI summary will appear here after analyzing farm records.
              </p>
            )}
          </div>
        </section>

        <section className="ai-panel ai-recommendations-panel">
          <div className="ai-section-heading">
            <div>
              <span className="ai-overline">SMART SUGGESTIONS</span>
              <h3>💡 AI Recommendations</h3>
            </div>
            <span className="ai-ai-badge">AI GENERATED</span>
          </div>

          {recommendations.length > 0 ? (
            <div className="ai-recommendations">
              {recommendations.map((item, index) => (
                <div className="ai-recommendation" key={index}>
                  <span className="ai-rec-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p>{item.replace(/\*\*/g, "").replace(/^[-*]\s*/, "")}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="ai-empty">
              Generate a report to receive intelligent farm recommendations.
            </p>
          )}
        </section>

        <footer className="ai-footer">
          <span>🌱 FarmFlow AI Analytics</span>
          <span>Powered by Google Gemini</span>
        </footer>
      </main>
    </div>
  );
}

export default AIInsights;
