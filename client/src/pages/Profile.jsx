
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./Profile.css";

function Profile() {
  const navigate = useNavigate();

  const worker = JSON.parse(
    localStorage.getItem("worker") || "null"
  );

  const handleLogout = () => {
    localStorage.removeItem("worker");
    navigate("/login");
  };

  if (!worker) {
    navigate("/login");
    return null;
  }

  return (
    <div className="profile-page">
      <Navbar />

      <div className="profile-wrapper">
        <div className="profile-card">
          <div className="profile-heading">
            <div className="profile-avatar">👤</div>
            <h1>My Profile</h1>
            <p>Manage your FarmFlow account</p>
          </div>

          <div className="profile-details">
            <div className="profile-item">
              <label>Full Name</label>
              <strong>{worker.name || "Not Available"}</strong>
            </div>

            <div className="profile-item">
              <label>Email Address</label>
              <strong>{worker.email || "Not Available"}</strong>
            </div>

            <div className="profile-item">
              <label>Role</label>
              <strong>
                {worker.role?.toUpperCase() || "Not Available"}
              </strong>
            </div>

            <div className="profile-item">
              <label>Phone Number</label>
              <strong>{worker.phone || "Not Available"}</strong>
            </div>
          </div>

          <button
            className="profile-logout"
            onClick={handleLogout}
          >
            🚪 Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default Profile;
