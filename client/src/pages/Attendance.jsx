
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import "./Attendance.css";

function Attendance() {
  const worker = JSON.parse(localStorage.getItem("worker") || "null");

  const [date] = useState(new Date().toLocaleDateString("en-GB"));
  const [attendance, setAttendance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const workerId = worker?.id;

  const fetchAttendance = async () => {
    if (!workerId) return;

    try {
      const response = await fetch(
        `https://farmflow-backend-248s.onrender.com/api/attendance/${workerId}`
      );
      const data = await response.json();

      if (response.ok) {
        setAttendance(data.attendance);
      }
    } catch (err) {
      setError("Unable to fetch attendance.");
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [workerId]);

  const handleAttendance = async (action) => {
    try {
      setLoading(true);
      setMessage("");
      setError("");

      if (!workerId || worker?.role !== "worker") {
        throw new Error("Please login using a worker account.");
      }

      const isCheckIn = action === "check-in";

      const response = await fetch(
        `https://farmflow-backend-248s.onrender.com/api/attendance/${action}`,
        {
          method: isCheckIn ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ workerId }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Attendance update failed.");
      }

      setMessage(data.message);
      await fetchAttendance();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (value) =>
    value
      ? new Date(value).toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
      : "--";

  return (
    <div className="attendance-page">
      <Navbar />

      <main className="attendance-container">
        <header className="attendance-header">
          <div>
            <span className="attendance-tag">FARMFLOW WORKFORCE</span>
            <h1>Worker Attendance</h1>
            <p>Manage your daily farm attendance.</p>
          </div>

          <div className="attendance-date">
            <span>Today's Date</span>
            <strong>{date}</strong>
          </div>
        </header>

        <section className="attendance-card">
          <h2>Daily Attendance</h2>
          <p className="attendance-subtitle">
            Track your check-in and check-out time.
          </p>

          <div className="attendance-time-grid">
            <div className="attendance-field">
              <label>Check In Time</label>
              <div className="attendance-time-display">
                {formatTime(attendance?.checkIn)}
              </div>
            </div>

            <div className="attendance-field">
              <label>Check Out Time</label>
              <div className="attendance-time-display">
                {formatTime(attendance?.checkOut)}
              </div>
            </div>
          </div>

          <div className="attendance-status">
            <span>Attendance Status</span>
            <strong className={attendance ? "present" : "not-marked"}>
              {attendance?.status || "Not Marked"}
            </strong>
          </div>

          {message && (
            <p className="attendance-success">{message}</p>
          )}

          {error && (
            <p className="attendance-error">{error}</p>
          )}

          <div className="attendance-actions">
            <button
              className="attendance-submit"
              onClick={() => handleAttendance("check-in")}
              disabled={loading || !!attendance?.checkIn}
            >
              {attendance?.checkIn ? "✓ Checked In" : "Check In"}
            </button>

            <button
              className="attendance-checkout"
              onClick={() => handleAttendance("check-out")}
              disabled={
                loading ||
                !attendance?.checkIn ||
                !!attendance?.checkOut
              }
            >
              {attendance?.checkOut ? "✓ Checked Out" : "Check Out"}
            </button>
          </div>

          <p className="attendance-note">
            Check In and Check Out times are recorded automatically.
          </p>
        </section>
      </main>
    </div>
  );
}

export default Attendance;
