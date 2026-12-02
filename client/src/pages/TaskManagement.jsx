
import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";

function TaskManagement() {
  const [workers, setWorkers] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    taskType: "",
    assignedTo: "",
    date: "",
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch Workers and Tasks
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [workerResponse, taskResponse] = await Promise.all([
        fetch("https://farmflow-backend-248s.onrender.com/api/workers"),
        fetch("https://farmflow-backend-248s.onrender.com/api/tasks"),
      ]);

      const workerData = await workerResponse.json();
      const taskData = await taskResponse.json();

      if (!workerResponse.ok) {
        throw new Error(workerData.message || "Failed to fetch workers");
      }

      if (!taskResponse.ok) {
        throw new Error(taskData.message || "Failed to fetch tasks");
      }

      setWorkers(workerData.workers || []);
      setTasks(taskData.tasks || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle Form Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Assign New Task
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await fetch("https://farmflow-backend-248s.onrender.com/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Task assignment failed");
      }

      setSuccess("Task assigned successfully!");

      setFormData({
        title: "",
        description: "",
        taskType: "",
        assignedTo: "",
        date: "",
      });

      await fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Task Status Counts
  const pendingTasks = tasks.filter(
    (task) => task.status === "pending"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "in-progress"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  return (
    <div className="task-page">
      <Navbar />

      <div className="task-content">
        <div className="task-heading">
          <div>
            <span className="section-tag">FARM OPERATIONS</span>
            <h1>Farm Task Management</h1>
            <p>Assign and manage daily farming activities.</p>
          </div>

          <button
            type="button"
            className="refresh-btn"
            onClick={fetchData}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </div>

        {success && (
          <div className="worker-success">✓ {success}</div>
        )}

        {error && (
          <div className="worker-error">{error}</div>
        )}

        {/* Task Statistics */}
        <div className="task-stats-grid">
          <div className="task-stat-card">
            <span>Total Tasks</span>
            <h2>{tasks.length}</h2>
          </div>

          <div className="task-stat-card pending">
            <span>Pending</span>
            <h2>{pendingTasks}</h2>
          </div>

          <div className="task-stat-card progress">
            <span>In Progress</span>
            <h2>{inProgressTasks}</h2>
          </div>

          <div className="task-stat-card completed">
            <span>Completed</span>
            <h2>{completedTasks}</h2>
          </div>
        </div>

        {/* Assign New Task */}
        <div className="task-form-section">
          <div className="task-section-heading">
            <h2>Assign New Task</h2>
            <p>Create a new task and assign it to a farm worker.</p>
          </div>

          <form className="task-form" onSubmit={handleSubmit}>
            <div className="task-form-group">
              <label>Task Title *</label>
              <input
                type="text"
                name="title"
                placeholder="Enter task name"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="task-form-group">
              <label>Task Type *</label>
              <select
                name="taskType"
                value={formData.taskType}
                onChange={handleChange}
                required
              >
                <option value="">Select Task Type</option>
                <option value="harvesting">Harvesting</option>
                <option value="irrigation">Irrigation</option>
                <option value="fertilizer">Fertilizer Application</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="task-form-group">
              <label>Assign Worker *</label>
              <select
                name="assignedTo"
                value={formData.assignedTo}
                onChange={handleChange}
                required
              >
                <option value="">Select Worker</option>

                {workers
                  .filter((worker) => worker.isActive)
                  .map((worker) => (
                    <option key={worker._id} value={worker._id}>
                      {worker.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="task-form-group">
              <label>Task Date *</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="task-form-group full-width">
              <label>Description</label>
              <textarea
                name="description"
                placeholder="Enter task details..."
                value={formData.description}
                onChange={handleChange}
                rows="4"
              />
            </div>

            <div className="task-form-actions">
              <button
                type="submit"
                className="assign-task-btn"
                disabled={submitting || workers.filter((w) => w.isActive).length === 0}
              >
                {submitting ? "Assigning..." : "+ Assign Task"}
              </button>
            </div>
          </form>

          {workers.filter((worker) => worker.isActive).length === 0 && (
            <p className="task-empty-note">
              No active workers available. Please register or activate a worker first.
            </p>
          )}
        </div>

        {/* Assigned Tasks */}
        <div className="assigned-tasks-section">
          <div className="task-section-heading">
            <h2>Assigned Tasks</h2>
            <p>View all tasks assigned to your farm workers.</p>
          </div>

          {loading ? (
            <p className="task-message">Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <div className="task-empty-state">
              <h3>No Tasks Found</h3>
              <p>Assign your first farm task to get started.</p>
            </div>
          ) : (
            <div className="task-table-wrapper">
              <table className="task-table">
                <thead>
                  <tr>
                    <th>Task</th>
                    <th>Task Type</th>
                    <th>Assigned Worker</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {tasks.map((task) => (
                    <tr key={task._id}>
                      <td>
                        <strong>{task.title}</strong>
                        <small>{task.description || "No description"}</small>
                      </td>

                      <td className="task-type">
                        {task.taskType}
                      </td>

                      <td>
                        {task.assignedTo?.name || "Worker unavailable"}
                      </td>

                      <td>
                        {new Date(task.date).toLocaleDateString("en-IN")}
                      </td>

                      <td>
                        <span className={`task-status ${task.status}`}>
                          {task.status.replace("-", " ")}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TaskManagement;
