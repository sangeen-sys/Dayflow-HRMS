import React, { useState, useEffect } from "react";
import { IconClock, IconCheckCircle } from "../common/Icons";
import { Badge } from "../common/Badge";

export function AttendancePunchCard({ todayData, onCheckIn, onCheckOut, loading }) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Live timer tick every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimeStr = (dateObj) => {
    return dateObj.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  const formatDateStr = (dateObj) => {
    return dateObj.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTimeFromISO = (isoStr) => {
    if (!isoStr) return "—";
    try {
      const d = new Date(isoStr);
      return d.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return isoStr;
    }
  };

  // Determine punch state
  const isCheckedIn = Boolean(todayData?.check_in && !todayData?.check_out);
  const isCheckedOut = Boolean(todayData?.check_out);
  const isNotCheckedIn = !todayData || !todayData.check_in;

  const handlePunch = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    setActionLoading(true);
    try {
      if (isNotCheckedIn) {
        await onCheckIn();
        setSuccessMsg("Successfully checked in! Have a productive workday.");
      } else if (isCheckedIn) {
        await onCheckOut();
        setSuccessMsg("Successfully checked out! Work hours recorded.");
      }
    } catch (err) {
      setErrorMsg(err.message || "Action failed");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="punch-card-wrapper">
      <div className="punch-card-header">
        <div className="punch-header-left">
          <div className="clock-icon-badge">
            <IconClock size={24} />
          </div>
          <div>
            <h3 className="punch-card-title">Real-Time Attendance Punch</h3>
            <span className="punch-card-subtitle">{formatDateStr(currentTime)}</span>
          </div>
        </div>

        <div className="punch-header-right">
          {isCheckedOut ? (
            <span className="status-pill status-pill-completed">● Checked Out (Completed)</span>
          ) : isCheckedIn ? (
            <span className="status-pill status-pill-active">● Active (Working)</span>
          ) : (
            <span className="status-pill status-pill-idle">● Not Checked In</span>
          )}
        </div>
      </div>

      <div className="punch-card-body">
        {/* Digital Clock Display */}
        <div className="live-clock-section">
          <div className="live-digital-clock">{formatTimeStr(currentTime)}</div>
          <div className="live-clock-label">Current System Time</div>
        </div>

        {/* Action Button */}
        <div className="punch-action-section">
          {isNotCheckedIn && (
            <button
              className="punch-btn punch-btn-checkin"
              onClick={handlePunch}
              disabled={actionLoading || loading}
            >
              <span className="punch-btn-icon">⚡</span>
              <span>{actionLoading ? "Processing Check-In..." : "Check In Now"}</span>
            </button>
          )}

          {isCheckedIn && (
            <button
              className="punch-btn punch-btn-checkout"
              onClick={handlePunch}
              disabled={actionLoading || loading}
            >
              <span className="punch-btn-icon">🏁</span>
              <span>{actionLoading ? "Processing Check-Out..." : "Check Out Now"}</span>
            </button>
          )}

          {isCheckedOut && (
            <button className="punch-btn punch-btn-done" disabled>
              <span className="punch-btn-icon">✓</span>
              <span>Workday Completed for Today</span>
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      {errorMsg && <div className="punch-alert punch-alert-error">⚠️ {errorMsg}</div>}
      {successMsg && <div className="punch-alert punch-alert-success">✓ {successMsg}</div>}

      {/* Daily Metrics Breakdown */}
      <div className="punch-metrics-grid">
        <div className="punch-metric-item">
          <span className="metric-label">Check-In Time</span>
          <span className="metric-val">
            {formatTimeFromISO(todayData?.check_in)}
          </span>
        </div>

        <div className="punch-metric-item">
          <span className="metric-label">Check-Out Time</span>
          <span className="metric-val">
            {formatTimeFromISO(todayData?.check_out)}
          </span>
        </div>

        <div className="punch-metric-item">
          <span className="metric-label">Total Logged Hours</span>
          <span className="metric-val metric-val-highlight">
            {todayData?.total_hours ? `${todayData.total_hours} hrs` : isCheckedIn ? "Tracking..." : "0.00 hrs"}
          </span>
        </div>

        <div className="punch-metric-item">
          <span className="metric-label">Daily Status</span>
          <span className="metric-val">
            {todayData?.status ? (
              <Badge status={todayData.status} size="sm" />
            ) : (
              <span style={{ color: "#94a3b8" }}>Pending</span>
            )}
          </span>
        </div>
      </div>

      <style>{`
        .punch-card-wrapper {
          background: var(--bg-surface, #ffffff);
          border: 1px solid var(--border-subtle, #e2e8f0);
          border-radius: var(--radius-xl, 16px);
          padding: 28px;
          box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.05);
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .punch-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--border-subtle, #e2e8f0);
          padding-bottom: 16px;
        }

        .punch-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .clock-icon-badge {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: rgba(99, 102, 241, 0.1);
          color: #4f46e5;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .punch-card-title {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--text-main, #0f172a);
          margin: 0;
        }

        .punch-card-subtitle {
          font-size: 0.8rem;
          color: var(--text-muted, #64748b);
        }

        .status-pill {
          padding: 6px 14px;
          border-radius: 999px;
          font-size: 0.78rem;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .status-pill-active {
          background: rgba(16, 185, 129, 0.12);
          color: #10b981;
          border: 1px solid rgba(16, 185, 129, 0.3);
          animation: pulseGlow 2s infinite ease-in-out;
        }

        .status-pill-completed {
          background: rgba(99, 102, 241, 0.12);
          color: #6366f1;
          border: 1px solid rgba(99, 102, 241, 0.3);
        }

        .status-pill-idle {
          background: #f1f5f9;
          color: #64748b;
          border: 1px solid #e2e8f0;
        }

        @keyframes pulseGlow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }

        .punch-card-body {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
          border-radius: 14px;
          padding: 24px 32px;
          color: #ffffff;
        }

        .live-clock-section {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .live-digital-clock {
          font-size: 2.2rem;
          font-weight: 800;
          font-family: ui-monospace, monospace;
          letter-spacing: 0.05em;
          color: #38bdf8;
          text-shadow: 0 0 12px rgba(56, 189, 248, 0.4);
        }

        .live-clock-label {
          font-size: 0.75rem;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .punch-btn {
          padding: 14px 28px;
          border-radius: 12px;
          font-size: 1rem;
          font-weight: 700;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 10px;
          transition: all 0.2s ease;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
        }

        .punch-btn:disabled {
          cursor: not-allowed;
          opacity: 0.7;
        }

        .punch-btn-checkin {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: #ffffff;
        }

        .punch-btn-checkin:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
        }

        .punch-btn-checkout {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: #ffffff;
        }

        .punch-btn-checkout:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(239, 68, 68, 0.4);
        }

        .punch-btn-done {
          background: #334155;
          color: #94a3b8;
          border: 1px solid #475569;
        }

        .punch-btn-icon {
          font-size: 1.2rem;
        }

        .punch-alert {
          padding: 10px 16px;
          border-radius: 8px;
          font-size: 0.88rem;
          font-weight: 600;
        }

        .punch-alert-error {
          background: #fee2e2;
          color: #991b1b;
          border: 1px solid #fecaca;
        }

        .punch-alert-success {
          background: #dcfce7;
          color: #166534;
          border: 1px solid #bbf7d0;
        }

        .punch-metrics-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          background: #f8fafc;
          border: 1px solid var(--border-subtle, #e2e8f0);
          border-radius: 12px;
          padding: 16px 20px;
        }

        .punch-metric-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .metric-label {
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--text-muted, #64748b);
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }

        .metric-val {
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-main, #0f172a);
        }

        .metric-val-highlight {
          color: #4f46e5;
        }

        @media (max-width: 768px) {
          .punch-card-body {
            flex-direction: column;
            gap: 16px;
            text-align: center;
          }
          .punch-metrics-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
}
