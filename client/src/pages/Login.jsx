
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginWorker } from "../services/api";

function Login() {
  const [role, setRole] = useState("worker");
  const [email, setEmail] = useState(
    localStorage.getItem("rememberedEmail") || ""
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(
    Boolean(localStorage.getItem("rememberedEmail"))
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await loginWorker({ email, password });

      if (data.worker.role !== role) {
        setError("Selected role does not match your account.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("worker", JSON.stringify(data.worker));

      if (rememberEmail) {
        localStorage.setItem("rememberedEmail", email);
      } else {
        localStorage.removeItem("rememberedEmail");
      }

      navigate(data.worker.role === "admin" ? "/admin" : "/worker");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="farm-login-page">
      <header className="login-topbar">
        <div className="login-brand">
          <span className="brand-icon">🌾</span>
          <span>FarmFlow</span>
        </div>
        <span className="topbar-tag">SMART AGRICULTURE PLATFORM</span>
      </header>

      <main className="login-main">
        <section className="login-hero">
          <span className="hero-label">GROW SMARTER. WORK BETTER.</span>

          <h1>
            Empowering Farms,
            <br />
            <span>Growing Futures.</span>
          </h1>

          <p>
            A smarter way to manage your farm workforce.
            Track attendance, assign daily tasks and understand
            productivity with AI-powered insights.
          </p>

          <div className="hero-features">
            <div><span>👨‍🌾</span><strong>Worker Management</strong></div>
            <div><span>📋</span><strong>Smart Attendance</strong></div>
            <div><span>🤖</span><strong>AI Insights</strong></div>
          </div>

          <div className="hero-note">
            <span>🌱</span>
            <div>
              <strong>Every task matters.</strong>
              <small>Build a more productive farm, every day.</small>
            </div>
          </div>
        </section>

        <section className="login-card">
          <div className="login-card-heading">
            <div className="login-card-icon">🌿</div>
            <span className="login-welcome-label">WELCOME BACK</span>
            <h2>Login to FarmFlow</h2>
            <p>Enter your details to continue</p>
          </div>

          <div className="login-role-label">SELECT YOUR ROLE</div>

          <div className="login-role-selection">
            <button
              type="button"
              className={role === "admin" ? "selected" : ""}
              onClick={() => setRole("admin")}
            >
              👨‍💼 Admin
            </button>
            <button
              type="button"
              className={role === "worker" ? "selected" : ""}
              onClick={() => setRole("worker")}
            >
              👨‍🌾 Worker
            </button>
          </div>

          <form onSubmit={handleLogin}>
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />

            <label htmlFor="login-password">Password</label>
            <div className="password-field">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <label className="remember-option">
              <input
                type="checkbox"
                checked={rememberEmail}
                onChange={(e) => setRememberEmail(e.target.checked)}
              />
              Remember my email
            </label>

            {error && <div className="login-error">{error}</div>}

            <button
              type="submit"
              className="login-submit-btn"
              disabled={loading}
            >
              {loading ? "Logging in..." : `Login as ${role}`}
              {!loading && <span> →</span>}
            </button>
          </form>

          <div className="login-register">
            New worker?
            <button type="button" onClick={() => navigate("/register")}>
              Create an account
            </button>
          </div>

          <div className="login-secure-note">
            🔒 Secure access to your FarmFlow workspace
          </div>
        </section>
      </main>

      <footer className="login-footer">
        <div>
          <strong>🌾 FarmFlow</strong>
          <span>AI-Based Farm Workforce Management System</span>
        </div>
        <p>© 2026 FarmFlow. All Rights Reserved.</p>
      </footer>
    </div>
  );
}

export default Login;
