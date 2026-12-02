
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../App.css";

function AdminAttendance() {
  const navigate = useNavigate();

  const [attendance, setAttendance] = useState([]);
  const [summary, setSummary] = useState({
    totalWorkers: 0,
    presentWorkers: 0,
    absentWorkers: 0,
    checkedOutWorkers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "https://farmflow-backend-248s.onrender.com/api/attendance/admin/all"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch attendance");
      }

      setAttendance(data.attendance || []);
      setSummary(data.summary || {});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const formatTime = (time) => {
    if (!time) return "--";
    return new Date(time).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="admin-page">
      <Navbar />

      <main className="admin-content">
        <div className="dashboard-heading">
          <div>
            <span className="dashboard-tag">
              FARM MANAGEMENT SYSTEM
            </span>
            <h1>Attendance Overview 📋</h1>
            <p>Monitor all workers' daily attendance.</p>
          </div>

          <button
            className="refresh-btn"
            onClick={fetchAttendance}
          >
            🔄 Refresh
          </button>
        </div>

        <section className="stats-grid">
          <div className="stat-card green">
            <div className="stat-top">
              <span>Total Workers</span>
              <div className="stat-icon">👨‍🌾</div>
            </div>
            <h2>{summary.totalWorkers}</h2>
            <p>Registered active workers</p>
          </div>

          <div className="stat-card blue">
            <div className="stat-top">
              <span>Present</span>
              <div className="stat-icon">✅</div>
            </div>
            <h2>{summary.presentWorkers}</h2>
            <p>Workers present today</p>
          </div>

          <div className="stat-card orange">
            <div className="stat-top">
              <span>Absent</span>
              <div className="stat-icon">❌</div>
            </div>
            <h2>{summary.absentWorkers}</h2>
            <p>Workers absent today</p>
          </div>

          <div className="stat-card purple">
            <div className="stat-top">
              <span>Checked Out</span>
              <div className="stat-icon">🚪</div>
            </div>
            <h2>{summary.checkedOutWorkers}</h2>
            <p>Workers checked out</p>
          </div>
        </section>

        <section className="worker-section">
          <div className="task-section-heading">
            <div>
              <h2>Today's Workers Attendance</h2>
              <p>Daily attendance records of all active workers</p>
            </div>
          </div>

          {loading ? (
            <p>Loading attendance...</p>
          ) : error ? (
            <p>{error}</p>
          ) : attendance.length === 0 ? (
            <p>No workers found.</p>
          ) : (
            <div className="task-table-wrapper">
              <table className="task-table">
                <thead>
                  <tr>
                    <th>Worker Name</th>
                    <th>Email</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                    <th>Total Hours</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {attendance.map((item) => (
                    <tr key={item.worker._id}>
                      <td>{item.worker.name}</td>
                      <td>{item.worker.email}</td>
                      <td>{formatTime(item.checkIn)}</td>
                      <td>{formatTime(item.checkOut)}</td>
                      <td>{item.totalHours} hrs</td>
                      <td>
                        <span
                          className={`status-badge ${item.status}`}
                        >
                          {item.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <button
          className="refresh-btn"
          onClick={() => navigate("/admin")}
        >
          ← Back to Dashboard
        </button>
      </main>
    </div>
  );
}

export default AdminAttendance;
