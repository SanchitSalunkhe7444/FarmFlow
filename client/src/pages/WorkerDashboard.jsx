import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";

function WorkerDashboard() {
  const [worker, setWorker] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [attendance, setAttendance] = useState(null);

  const [loading, setLoading] = useState(true);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const API_BASE_URL = "https://farmflow-backend-248s.onrender.com/api";

  // Fetch Logged-in Worker Details
  useEffect(() => {
    const savedWorker = localStorage.getItem("worker");

    if (!savedWorker) {
      setError("Worker details not found. Please login again.");
      setLoading(false);
      return;
    }

    try {
      const workerData = JSON.parse(savedWorker);
      setWorker(workerData);

      if (!workerData.id) {
        setError("Worker ID not found. Please login again.");
        setLoading(false);
        return;
      }

      fetchTasks(workerData.id);
      fetchAttendance(workerData.id);
    } catch (err) {
      setError("Invalid worker details. Please login again.");
      setLoading(false);
    }
  }, []);

  // Fetch Assigned Tasks
  const fetchTasks = async (workerId) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/tasks?workerId=${workerId}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch tasks");
      }

      setTasks(data.tasks || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Today's Attendance
  const fetchAttendance = async (workerId) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/attendance/${workerId}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch attendance");
      }

      setAttendance(data.attendance);
    } catch (err) {
      setError(err.message);
    }
  };

  // Worker Check-In
  const handleCheckIn = async () => {
    if (!worker?.id) return;

    try {
      setAttendanceLoading(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE_URL}/attendance/check-in`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            workerId: worker.id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Check-in failed");
      }

      setAttendance(data.attendance);
      setSuccess("Attendance marked successfully! Have a productive day.");
    } catch (err) {
      setError(err.message);
    } finally {
      setAttendanceLoading(false);
    }
  };

  // Worker Check-Out
  const handleCheckOut = async () => {
    if (!worker?.id) return;

    try {
      setAttendanceLoading(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE_URL}/attendance/check-out`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            workerId: worker.id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Check-out failed");
      }

      setAttendance(data.attendance);
      setSuccess("Check-out successful! Your working hours have been calculated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setAttendanceLoading(false);
    }
  };

  // Update Task Status
  const handleTaskStatus = async (taskId, newStatus) => {
    if (!worker?.id) {
      setError("Worker ID not found. Please login again.");
      return;
    }

    try {
      setUpdatingTaskId(taskId);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE_URL}/tasks/${taskId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            workerId: worker.id,
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update task");
      }

      setSuccess(
        newStatus === "in-progress"
          ? "Task started successfully!"
          : "Task completed successfully!"
      );

      await fetchTasks(worker.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingTaskId(null);
    }
  };

  // Task Counts
  const pendingTasks = tasks.filter(
    (task) => task.status === "pending"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "in-progress"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  // Format Time
  const formatTime = (date) => {
    if (!date) return "--";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="worker-dashboard-page">
      <Navbar />

      <div className="worker-dashboard-content">

        {/* Dashboard Heading */}
        <div className="worker-dashboard-heading">
          <span className="section-tag">WORKER PANEL</span>

          <h1>🌾 FarmFlow Worker Dashboard</h1>

          <p>
            Welcome, {worker?.name || "Worker"}!
            Here are your assigned farm activities.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="worker-error">{error}</div>
        )}

        {/* Success Message */}
        {success && (
          <div className="worker-success">{success}</div>
        )}

        {/* Task Statistics */}
        <div className="worker-dashboard-stats">

          <div className="worker-dashboard-card">
            <h3>My Assigned Tasks</h3>
            <h2>{tasks.length}</h2>
          </div>

          <div className="worker-dashboard-card">
            <h3>Pending Tasks</h3>
            <h2>{pendingTasks}</h2>
          </div>

          <div className="worker-dashboard-card">
            <h3>In Progress</h3>
            <h2>{inProgressTasks}</h2>
          </div>

          <div className="worker-dashboard-card">
            <h3>Completed Tasks</h3>
            <h2>{completedTasks}</h2>
          </div>

        </div>

        {/* Attendance Section */}
        <div className="worker-attendance-section">

          <div className="worker-task-heading">
            <h2>📅 Today's Attendance</h2>
            <p>Mark your daily attendance and track working hours.</p>
          </div>

          <div className="worker-attendance-card">

            <div className="attendance-info">
              <span>Attendance Status</span>

              <h3>
                {!attendance
                  ? "Not Marked"
                  : attendance.checkOut
                    ? "Checked Out"
                    : "Present"}
              </h3>
            </div>

            <div className="attendance-info">
              <span>Check-In Time</span>
              <h3>{formatTime(attendance?.checkIn)}</h3>
            </div>

            <div className="attendance-info">
              <span>Check-Out Time</span>
              <h3>{formatTime(attendance?.checkOut)}</h3>
            </div>

            <div className="attendance-info">
              <span>Total Working Hours</span>
              <h3>
                {attendance?.checkOut
                  ? `${attendance.totalHours} Hours`
                  : "Not Available"}
              </h3>
            </div>

            <div className="attendance-actions">

              {!attendance && (
                <button
                  className="check-in-btn"
                  onClick={handleCheckIn}
                  disabled={attendanceLoading}
                >
                  {attendanceLoading ? "Processing..." : "✓ Check In"}
                </button>
              )}

              {attendance && !attendance.checkOut && (
                <button
                  className="check-out-btn"
                  onClick={handleCheckOut}
                  disabled={attendanceLoading}
                >
                  {attendanceLoading ? "Processing..." : "↗ Check Out"}
                </button>
              )}

              {attendance?.checkOut && (
                <div className="attendance-completed">
                  ✓ Today's Attendance Completed
                </div>
              )}

            </div>

          </div>
        </div>

        {/* Assigned Tasks */}
        <div className="worker-assigned-tasks">

          <div className="worker-task-heading">
            <h2>My Assigned Tasks</h2>
            <p>View and update your assigned farm activities.</p>
          </div>

          {loading ? (
            <p>Loading your tasks...</p>
          ) : tasks.length === 0 ? (
            <div className="worker-no-tasks">
              <h3>No Tasks Assigned Yet</h3>
              <p>Your assigned tasks will appear here.</p>
            </div>
          ) : (
            <div className="worker-task-grid">

              {tasks.map((task) => (
                <div className="worker-task-card" key={task._id}>

                  <div className="worker-task-card-header">

                    <span className="worker-task-type">
                      {task.taskType}
                    </span>

                    <span className={`task-status ${task.status}`}>
                      {task.status.replace("-", " ")}
                    </span>

                  </div>

                  <h3>{task.title}</h3>

                  <p className="worker-task-description">
                    {task.description || "No description provided."}
                  </p>

                  <div className="worker-task-details">
                    <span>📅 Task Date</span>

                    <strong>
                      {new Date(task.date).toLocaleDateString("en-IN")}
                    </strong>
                  </div>

                  <div className="worker-task-details">
                    <span>👤 Assigned By</span>

                    <strong>
                      {task.assignedBy?.name || "Admin"}
                    </strong>
                  </div>

                  {/* Task Action Buttons */}
                  <div className="worker-task-actions">

                    {task.status === "pending" && (
                      <button
                        className="start-task-btn"
                        onClick={() =>
                          handleTaskStatus(task._id, "in-progress")
                        }
                        disabled={updatingTaskId === task._id}
                      >
                        {updatingTaskId === task._id
                          ? "Updating..."
                          : "▶ Start Task"}
                      </button>
                    )}

                    {task.status === "in-progress" && (
                      <button
                        className="complete-task-btn"
                        onClick={() =>
                          handleTaskStatus(task._id, "completed")
                        }
                        disabled={updatingTaskId === task._id}
                      >
                        {updatingTaskId === task._id
                          ? "Updating..."
                          : "✓ Complete Task"}
                      </button>
                    )}

                    {task.status === "completed" && (
                      <div className="task-completed-message">
                        ✓ Task Completed

                        {task.completedAt && (
                          <small>
                            {new Date(task.completedAt).toLocaleString("en-IN")}
                          </small>
                        )}
                      </div>
                    )}

                  </div>

                </div>
              ))}

            </div>
          )}

        </div>

        {/* Wage Information */}
        <div className="worker-extra-stats">
          <div className="worker-dashboard-card">
            <h3>Today's Wage</h3>
            <h2>₹0</h2>
          </div>
        </div>

      </div>
    </div>
  );
}

export default WorkerDashboard;
