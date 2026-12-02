
import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import "./WageManagement.css";

function WageManagement() {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());
  const [wages, setWages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [payingId, setPayingId] = useState(null);
  const [amounts, setAmounts] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchWages = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
       `https://farmflow-backend-248s.onrender.com/api/wages?month=${month}&year=${year}`
      );
      const data = await response.json();

      if (!response.ok) throw new Error(data.message);
      setWages(data.wages || []);
    } catch (err) {
      setError(err.message || "Unable to fetch wages");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWages();
  }, [month, year]);

  const handleGenerateWages = async () => {
    try {
      setGenerating(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        "https://farmflow-backend-248s.onrender.com/api/wages/generate",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ month, year }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setSuccess(data.message);
      await fetchWages();
    } catch (err) {
      setError(err.message || "Wage generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const handlePayment = async (wageId) => {
    const amount = Number(amounts[wageId]);

    if (!amount || amount <= 0) {
      setError("Please enter a valid payment amount");
      return;
    }

    try {
      setPayingId(wageId);
      setError("");
      setSuccess("");

      const response = await fetch(
        `https://farmflow-backend-248s.onrender.com/api/wages/pay/${wageId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setSuccess("Payment updated successfully!");
      setAmounts((prev) => ({ ...prev, [wageId]: "" }));
      await fetchWages();
    } catch (err) {
      setError(err.message || "Payment failed");
    } finally {
      setPayingId(null);
    }
  };

  const totalWorkers = wages.length;
  const totalWorkingDays = wages.reduce(
    (sum, wage) => sum + (wage.presentDays || 0), 0
  );
  const totalWages = wages.reduce(
    (sum, wage) => sum + (wage.totalAmount || 0), 0
  );
  const pendingPayments = wages.reduce(
    (sum, wage) =>
      sum + Math.max(0, wage.totalAmount - (wage.paidAmount || 0)), 0
  );

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  return (
    <div className="wage-page">
      <Navbar />

      <main className="wage-container">
        <div className="wage-heading">
          <div>
            <span className="wage-eyebrow">FARMFLOW MANAGEMENT</span>
            <h1>Wage Management</h1>
            <p>Manage worker salaries and monthly payment records.</p>
          </div>
          <div className="wage-heading-icon">💰</div>
        </div>

        {error && <div className="wage-alert error">{error}</div>}
        {success && <div className="wage-alert success">{success}</div>}

        <section className="wage-generator">
          <div className="section-heading">
            <div>
              <h2>Generate Monthly Wages</h2>
              <p>Select a month and year to calculate worker salaries.</p>
            </div>
            <span className="generator-icon">📅</span>
          </div>

          <div className="generator-controls">
            <div className="wage-field">
              <label>Select Month</label>
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
              >
                {[
                  "January", "February", "March", "April",
                  "May", "June", "July", "August",
                  "September", "October", "November", "December",
                ].map((name, index) => (
                  <option key={index} value={index + 1}>{name}</option>
                ))}
              </select>
            </div>

            <div className="wage-field">
              <label>Select Year</label>
              <input
                type="number"
                min="2020"
                max="2100"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
              />
            </div>

            <button
              className="generate-btn"
              onClick={handleGenerateWages}
              disabled={generating || !year || year < 2020 || year > 2100}
            >
              {generating ? "Generating..." : "⚡ Generate Wages"}
            </button>
          </div>
        </section>

        <div className="wage-section-title">
          <div>
            <h2>Wage Overview</h2>
            <p>Your monthly salary summary at a glance.</p>
          </div>
          <span>{month}/{year}</span>
        </div>

        <section className="wage-stats">
          <div className="wage-stat-card">
            <div className="stat-icon workers-icon">👥</div>
            <p>Total Workers</p>
            <h2>{totalWorkers}</h2>
            <span>Active wage records</span>
          </div>

          <div className="wage-stat-card">
            <div className="stat-icon days-icon">📆</div>
            <p>Working Days</p>
            <h2>{totalWorkingDays}</h2>
            <span>Total attendance days</span>
          </div>

          <div className="wage-stat-card">
            <div className="stat-icon salary-icon">💰</div>
            <p>Total Wages</p>
            <h2>{formatCurrency(totalWages)}</h2>
            <span>Calculated salary amount</span>
          </div>

          <div className="wage-stat-card">
            <div className="stat-icon pending-icon">⏳</div>
            <p>Pending Payments</p>
            <h2>{formatCurrency(pendingPayments)}</h2>
            <span>Amount remaining to pay</span>
          </div>
        </section>

        <section className="wage-table-section">
          <div className="section-heading table-heading">
            <div>
              <h2>Worker Wage Details</h2>
              <p>Monthly salary and payment information.</p>
            </div>
            <span className="record-count">{totalWorkers} Records</span>
          </div>

          {loading ? (
            <div className="wage-empty">Loading wage records...</div>
          ) : wages.length === 0 ? (
            <div className="wage-empty">
              <div>📋</div>
              <h3>No Wage Records Found</h3>
              <p>Generate monthly wages to see worker salary details here.</p>
            </div>
          ) : (
            <div className="wage-table-wrapper">
              <table className="wage-table">
                <thead>
                  <tr>
                    <th>Worker</th>
                    <th>Present Days</th>
                    <th>Daily Wage</th>
                    <th>Total Salary</th>
                    <th>Paid Amount</th>
                    <th>Pending</th>
                    <th>Status</th>
                    <th>Payment</th>
                  </tr>
                </thead>

                <tbody>
                  {wages.map((wage) => {
                    const pending = Math.max(
                      0,
                      wage.totalAmount - (wage.paidAmount || 0)
                    );

                    return (
                      <tr key={wage._id}>
                        <td>
                          <div className="worker-cell">
                            <div className="worker-avatar">
                              {wage.worker?.name?.charAt(0).toUpperCase() || "W"}
                            </div>
                            <div>
                              <strong>{wage.worker?.name || "Unknown"}</strong>
                              <small>{wage.worker?.email || "Worker"}</small>
                            </div>
                          </div>
                        </td>
                        <td>{wage.presentDays}</td>
                        <td>{formatCurrency(wage.dailyWage)}</td>
                        <td className="salary-value">
                          {formatCurrency(wage.totalAmount)}
                        </td>
                        <td>{formatCurrency(wage.paidAmount)}</td>
                        <td>{formatCurrency(pending)}</td>
                        <td>
                          <span className={`payment-badge ${wage.paymentStatus}`}>
                            {wage.paymentStatus}
                          </span>
                        </td>
                        <td>
                          {pending > 0 ? (
                            <div className="payment-controls">
                              <input
                                type="number"
                                min="1"
                                max={pending}
                                placeholder="Amount"
                                value={amounts[wage._id] || ""}
                                onChange={(e) =>
                                  setAmounts((prev) => ({
                                    ...prev,
                                    [wage._id]: e.target.value,
                                  }))
                                }
                              />
                              <button
                                className="generate-btn"
                                disabled={payingId === wage._id}
                                onClick={() => handlePayment(wage._id)}
                              >
                                {payingId === wage._id ? "Saving..." : "Pay Now"}
                              </button>
                            </div>
                          ) : (
                            <span className="payment-badge paid">Completed</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default WageManagement;
