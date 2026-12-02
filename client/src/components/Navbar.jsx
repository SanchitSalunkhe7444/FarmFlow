
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const [showProfile, setShowProfile] = useState(false);
  const worker = JSON.parse(localStorage.getItem("worker") || "null");
  const navigate = useNavigate();

  const dashboardPath =
    worker?.role === "admin" ? "/admin" : "/worker";

  const handleLogout = () => {
    localStorage.removeItem("worker");
    setShowProfile(false);
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <h2>🌾 FarmFlow</h2>

      <div className="nav-links">
        <NavLink to={dashboardPath}>Dashboard</NavLink>
        <NavLink to="/attendance">Attendance</NavLink>
        <NavLink to="/tasks">Tasks</NavLink>
        <NavLink to="/wages">Wages</NavLink>
        <NavLink to="/insights">AI Insights</NavLink>

        <div className="profile-container">
          <button
            className="profile-button"
            onClick={() => setShowProfile(!showProfile)}
          >
            👤 Profile ▾
          </button>

          {showProfile && (
            <div className="profile-dropdown">
              <div className="profile-info">
                <strong>{worker?.name || "User"}</strong>
                <span>{worker?.email || ""}</span>
                <small>
                  {worker?.role?.toUpperCase() || "USER"}
                </small>
              </div>

              <button
                onClick={() => {
                  setShowProfile(false);
                  navigate("/profile");
                }}
              >
                👤 My Profile
              </button>

              <button
                className="logout-button"
                onClick={handleLogout}
              >
                🚪 Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
