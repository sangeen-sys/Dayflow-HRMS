import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { attendanceService } from "../../services/attendanceService";
import { IconClock } from "../common/Icons";

export function AttendanceQuickPunch({ onStatusChange }) {
  const { token } = useAuth();
  const [punchState, setPunchState] = useState("not_checked_in");
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadStatus = async () => {
    if (!token) return;
    try {
      const res = await attendanceService.getTodayStatus(token);
      setPunchState(res.punchState);
      setRecord(res.record);
    } catch (err) {
      console.error("Could not fetch today punch status:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, [token]);

  const handlePunch = async () => {
    setActionLoading(true);
    try {
      if (punchState === "not_checked_in") {
        await attendanceService.checkIn(token);
      } else if (punchState === "checked_in") {
        await attendanceService.checkOut(token);
      }
      await loadStatus();
      onStatusChange?.();
    } catch (err) {
      alert(err.message || "Failed to process punch action");
    } finally {
      setActionLoading(false);
    }
  };

  const formatTimeStr = (d) =>
    d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });

  return (
    <div className="quick-punch-card">
      <div className="quick-punch-left">
        <div className="quick-clock-icon">
          <IconClock size={20} />
        </div>
        <div>
          <div className="quick-punch-title">Today's Attendance Punch</div>
          <div className="quick-punch-time">{formatTimeStr(currentTime)}</div>
        </div>
      </div>

      <div className="quick-punch-right">
        {punchState === "not_checked_in" && (
          <button
            className="qp-btn qp-btn-checkin"
            onClick={handlePunch}
            disabled={actionLoading || loading}
          >
            ⚡ {actionLoading ? "Punching..." : "Quick Check In"}
          </button>
        )}

        {punchState === "checked_in" && (
          <button
            className="qp-btn qp-btn-checkout"
            onClick={handlePunch}
            disabled={actionLoading || loading}
          >
            🏁 {actionLoading ? "Punching..." : "Quick Check Out"}
          </button>
        )}

        {punchState === "checked_out" && (
          <span className="qp-badge-done">✓ Done ({record?.total_hours || 0} hrs)</span>
        )}
      </div>

      <style>{`
        .quick-punch-card {
          background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
          border: 1px solid #334155;
          border-radius: 14px;
          padding: 16px 24px;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
        }

        .quick-punch-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .quick-clock-icon {
          width: 38px;
          height: 38px;
          background: rgba(99, 102, 241, 0.2);
          color: #818cf8;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .quick-punch-title {
          font-size: 0.8rem;
          font-weight: 600;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }

        .quick-punch-time {
          font-size: 1.15rem;
          font-weight: 700;
          font-family: ui-monospace, monospace;
          color: #38bdf8;
        }

        .qp-btn {
          padding: 8px 18px;
          border-radius: 10px;
          font-size: 0.88rem;
          font-weight: 700;
          border: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .qp-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .qp-btn-checkin {
          background: #10b981;
          color: #ffffff;
        }

        .qp-btn-checkin:hover:not(:disabled) {
          background: #059669;
        }

        .qp-btn-checkout {
          background: #ef4444;
          color: #ffffff;
        }

        .qp-btn-checkout:hover:not(:disabled) {
          background: #dc2626;
        }

        .qp-badge-done {
          background: rgba(16, 185, 129, 0.15);
          color: #34d399;
          border: 1px solid rgba(16, 185, 129, 0.3);
          padding: 6px 14px;
          border-radius: 999px;
          font-size: 0.82rem;
          font-weight: 700;
        }
      `}</style>
    </div>
  );
}
