
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import WorkerManagement from "../components/WorkerManagement";
import "../App.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [totalWorkers, setTotalWorkers] = useState(0);
  const [loading, setLoading] = useState(true);

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    const fetchWorkerCount = async () => {
      try {
        const response = await fetch(
          "https://farmflow-backend-248s.onrender.com/api/workers"
        );

        const data = await response.json();

        if (response.ok) {
          setTotalWorkers(data.workers.length);
        }
      } catch (error) {
        console.error("Worker count error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkerCount();
  }, []);

  const stats = [
    {
      title: "Total Workers",
      value: loading ? "..." : totalWorkers,
      icon: "👨‍🌾",
      color: "green",
      subtitle: "Registered workers",
    },
    {
      title: "Today's Attendance",
      value: "View",
      icon: "📋",
      color: "blue",
      subtitle: "View workers attendance",
      action: () => navigate("/admin-attendance"),
    },
    {
      title: "Assigned Tasks",
      value: "0",
      icon: "🌱",
      color: "orange",
      subtitle: "Tasks assigned",
    },
    {
      title: "Completed Tasks",
      value: "0",
      icon: "✅",
      color: "purple",
      subtitle: "Tasks completed",
    },
  ];

  return (
    <div className="admin-page">
      <Navbar />

      <main className="admin-content">

        {/* Dashboard Header */}
        <section className="dashboard-heading">
          <div>
            <span className="dashboard-tag">
              FARM MANAGEMENT SYSTEM
            </span>

            <h1>Welcome to FarmFlow 🌾</h1>

            <p>
              Manage your farm workforce efficiently from one place.
            </p>

            <span className="dashboard-date">
              📅 {today}
            </span>
          </div>

          <div className="admin-welcome">
            <span className="admin-avatar">👨‍💼</span>

            <div>
              <strong>Administrator</strong>
              <small>Admin Dashboard</small>
            </div>
          </div>
        </section>

        {/* Dashboard Statistics */}
        <section className="stats-grid">
          {stats.map((stat, index) => (
            <div
              className={`stat-card ${stat.color}`}
              key={index}
              onClick={stat.action}
              onKeyDown={(e) => {
                if (
                  stat.action &&
                  (e.key === "Enter" || e.key === " ")
                ) {
                  e.preventDefault();
                  stat.action();
                }
              }}
              role={stat.action ? "button" : undefined}
              tabIndex={stat.action ? 0 : undefined}
              style={{
                cursor: stat.action ? "pointer" : "default",
              }}
            >
              <div className="stat-top">
                <span>{stat.title}</span>
                <div className="stat-icon">{stat.icon}</div>
              </div>

              <h2>{stat.value}</h2>

              <p>{stat.subtitle}</p>
            </div>
          ))}
        </section>

        {/* Wage Overview */}
        <section className="wage-overview">
          <div>
            <span>💰</span>

            <div>
              <h3>Total Wage Overview</h3>
              <p>Track your workforce payment summary</p>
            </div>
          </div>

          <h2>₹0</h2>
        </section>

        {/* Worker Management */}
        <section className="worker-section">
          <WorkerManagement />
        </section>

      </main>
    </div>
  );
}

export default AdminDashboard;
