
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerWorker } from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    dailyWage: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const data = await registerWorker(formData);

      setMessage(data.message || "Registration successful!");

      setFormData({
        name: "",
        email: "",
        password: "",
        phone: "",
        dailyWage: "",
      });
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="farm-register-page">

      {/* Header */}
      <header className="register-topbar">
        <div className="register-brand">
          <span>🌾</span>
          FarmFlow
        </div>

        <span className="register-tag">
          SMART FARM MANAGEMENT
        </span>
      </header>

      {/* Main Content */}
      <main className="register-main">

        {/* Left Branding Section */}
        <section className="register-hero">
          <span className="register-hero-label">
            WORKER REGISTRATION
          </span>

          <h1>
            Join the <span>FarmFlow</span> Team
          </h1>

          <p>
            Create your worker account and become part of a smarter
            agricultural workforce management system.
          </p>

          <div className="register-benefits">
            <div>
              <span>📋</span>
              <strong>Manage Daily Tasks</strong>
            </div>

            <div>
              <span>🕒</span>
              <strong>Track Attendance</strong>
            </div>

            <div>
              <span>💰</span>
              <strong>View Your Wages</strong>
            </div>
          </div>
        </section>

        {/* Registration Card */}
        <section className="register-card">

          <div className="register-card-heading">
            <div className="register-card-icon">👨‍🌾</div>

            <span>GET STARTED</span>
            <h2>Create Account</h2>
            <p>Enter your details to register as a worker.</p>
          </div>

          <form onSubmit={handleSubmit}>

            <label htmlFor="register-name">Full Name</label>
            <input
              id="register-name"
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              autoComplete="name"
              required
            />

            <label htmlFor="register-email">Email Address</label>
            <input
              id="register-email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />

            <label htmlFor="register-password">Password</label>
            <div className="register-password-field">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="register-password-toggle"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <label htmlFor="register-phone">Phone Number</label>
            <input
              id="register-phone"
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleChange}
              autoComplete="tel"
              required
            />

            <label htmlFor="register-wage">Daily Wage (₹)</label>
            <input
              id="register-wage"
              type="number"
              name="dailyWage"
              placeholder="Enter daily wage"
              value={formData.dailyWage}
              onChange={handleChange}
              min="0"
              required
            />

            {message && (
              <div className="register-success">
                {message}
              </div>
            )}

            {error && (
              <div className="register-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="register-submit-btn"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

          </form>

          <div className="register-login-link">
            Already have an account?

            <button
              type="button"
              onClick={() => navigate("/login")}
            >
              Login Here
            </button>
          </div>

          <div className="register-secure-note">
            🌱 FarmFlow – Smart Agricultural Workforce Management
          </div>

        </section>
      </main>

      {/* Footer */}
      <footer className="register-footer">
        <strong>🌾 FarmFlow</strong>
        <span>© 2026 FarmFlow. All rights reserved.</span>
      </footer>

    </div>
  );
}

export default Register;
