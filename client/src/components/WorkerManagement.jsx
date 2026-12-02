
import React, { useEffect, useState } from "react";

const API_BASE_URL = "https://farmflow-backend-248s.onrender.com/api";

function WorkerManagement() {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    dailyWage: "",
    isActive: true,
  });

  // Fetch Workers
  const fetchWorkers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_BASE_URL}/workers`);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch workers");
      }

      setWorkers(data.workers);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, []);

  // Open Edit Modal
  const handleEdit = (worker) => {
    setSelectedWorker(worker);

    setFormData({
      name: worker.name,
      email: worker.email,
      phone: worker.phone,
      dailyWage: worker.dailyWage,
      isActive: worker.isActive,
    });

    setError("");
    setSuccess("");
    setShowEditModal(true);
  };

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Update Worker
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE_URL}/workers/${selectedWorker._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...formData,
            dailyWage: Number(formData.dailyWage),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Worker update failed");
      }

      setWorkers((prev) =>
        prev.map((worker) =>
          worker._id === selectedWorker._id ? data.worker : worker
        )
      );

      setSuccess("Worker updated successfully!");
      setShowEditModal(false);
      setSelectedWorker(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Delete Worker
  const handleDelete = async (worker) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${worker.name}?`
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE_URL}/workers/${worker._id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Worker deletion failed");
      }

      setWorkers((prev) =>
        prev.filter((item) => item._id !== worker._id)
      );

      setSuccess("Worker deleted successfully!");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="worker-management">
      <div className="worker-heading">
        <div>
          <span className="section-tag">YOUR TEAM</span>
          <h2>Worker Management</h2>
          <p>Manage and monitor your registered farm workers.</p>
        </div>

        <button
          className="refresh-btn"
          onClick={fetchWorkers}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      {success && (
        <div className="worker-success">
          ✓ {success}
        </div>
      )}

      {error && (
        <div className="worker-error">
          {error}
        </div>
      )}

      {loading ? (
        <p className="worker-message">Loading workers...</p>
      ) : workers.length === 0 ? (
        <div className="empty-workers">
          <span>👨‍🌾</span>
          <h3>No Workers Found</h3>
          <p>Register your first worker to get started.</p>
        </div>
      ) : (
        <div className="worker-grid">
          {workers.map((worker) => (
            <div className="worker-card" key={worker._id}>
              <div className="worker-card-top">
                <div className="worker-avatar">
                  {worker.name.charAt(0).toUpperCase()}
                </div>

                <span
                  className={
                    worker.isActive
                      ? "worker-status active"
                      : "worker-status inactive"
                  }
                >
                  {worker.isActive ? "● Active" : "● Inactive"}
                </span>
              </div>

              <h3>{worker.name}</h3>
              <p className="worker-role">Farm Worker</p>

              <div className="worker-details">
                <div>
                  <span>✉️ Email</span>
                  <strong>{worker.email}</strong>
                </div>

                <div>
                  <span>📞 Phone</span>
                  <strong>{worker.phone}</strong>
                </div>

                <div>
                  <span>💰 Daily Wage</span>
                  <strong>₹{worker.dailyWage}</strong>
                </div>
              </div>

              <div className="worker-card-footer">
                <span>Worker ID</span>
                <strong>
                  #{worker._id.slice(-6).toUpperCase()}
                </strong>
              </div>

              <div className="worker-actions">
                <button
                  className="edit-worker-btn"
                  onClick={() => handleEdit(worker)}
                >
                  ✏️ Edit
                </button>

                <button
                  className="delete-worker-btn"
                  onClick={() => handleDelete(worker)}
                >
                  🗑 Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Worker Modal */}
      {showEditModal && selectedWorker && (
        <div className="worker-modal-overlay">
          <div className="worker-modal">
            <div className="modal-heading">
              <div>
                <span className="section-tag">WORKER DETAILS</span>
                <h2>Edit Worker</h2>
              </div>

              <button
                className="modal-close"
                type="button"
                onClick={() => setShowEditModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdate}>
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />

              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />

              <label>Daily Wage (₹)</label>
              <input
                type="number"
                name="dailyWage"
                value={formData.dailyWage}
                onChange={handleChange}
                min="0"
                required
              />

              <label className="active-checkbox">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                />
                Worker Active
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-worker-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default WorkerManagement;
