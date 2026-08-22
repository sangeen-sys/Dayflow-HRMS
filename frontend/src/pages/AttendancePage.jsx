import React, { useState, useEffect } from "react";
import supabase from "../lib/supabaseClient";
import { AttendancePunchCard } from "../components/attendance/AttendancePunchCard";
import { AttendanceHistoryTable } from "../components/attendance/AttendanceHistoryTable";
import { AdminAttendanceView } from "../components/attendance/AdminAttendanceView";
import { StatCard } from "../components/dashboard/StatCard";
import {
  IconClock,
  IconCalendar,
  IconCheckCircle,
} from "../components/common/Icons";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

// ── Helpers ────────────────────────────────────────────────────────────────

async function getToken() {
  try {
    const { data } = await supabase.auth.getSession();
    return data?.session?.access_token || null;
  } catch {
    return null;
  }
}

async function apiFetch(path, options = {}) {
  const token = await getToken();
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
  return json;
}

// ── Component ──────────────────────────────────────────────────────────────

export function AttendancePage() {
  // Auth / profile state
  const [employee, setEmployee] = useState(null);       // logged-in employee row
  const [sessionLoading, setSessionLoading] = useState(true);

  // Attendance data state (employee view)
  const [attendanceData, setAttendanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Admin tab
  const [activeTab, setActiveTab] = useState("my"); // 'my' | 'admin'

  // ── Step 1: resolve who is logged in ─────────────────────────────────────
  useEffect(() => {
    let mounted = true;

    async function init() {
      const { data } = await supabase.auth.getSession();
      const session = data?.session;
      if (!session?.user || !mounted) {
        if (mounted) setSessionLoading(false);
        return;
      }

      // Fetch employee profile from Supabase directly using the user's uid
      const { data: emp } = await supabase
        .from("employees")
        .select("*")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (mounted) {
        setEmployee(emp || null);
        setSessionLoading(false);
      }
    }

    init();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!mounted) return;
        if (session?.user) {
          const { data: emp } = await supabase
            .from("employees")
            .select("*")
            .eq("user_id", session.user.id)
            .maybeSingle();
          if (mounted) setEmployee(emp || null);
        } else {
          if (mounted) setEmployee(null);
        }
      }
    );

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe?.();
    };
  }, []);

  // ── Step 2: fetch personal attendance once employee is resolved ───────────
  const fetchAttendance = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch("/attendance/me");
      setAttendanceData(data);
    } catch (err) {
      setError(err.message || "Failed to load attendance records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!sessionLoading && employee) {
      fetchAttendance();
    } else if (!sessionLoading && !employee) {
      setLoading(false);
    }
  }, [sessionLoading, employee]);

  // ── Check In / Check Out ─────────────────────────────────────────────────
  const handleCheckIn = async () => {
    await apiFetch("/attendance/check-in", { method: "POST" });
    await fetchAttendance();
  };

  const handleCheckOut = async () => {
    await apiFetch("/attendance/check-out", { method: "POST" });
    await fetchAttendance();
  };

  // ── Derived values ────────────────────────────────────────────────────────
  const isAdmin = employee?.role === "hr" || employee?.role === "admin";
  const summary = attendanceData?.summary || {};
  const todayRecord = attendanceData?.today || null;
  const records = attendanceData?.attendance || [];

  // ── Loading / not-logged-in guard ─────────────────────────────────────────
  if (sessionLoading) {
    return (
      <div style={{ padding: "40px", color: "#64748b", textAlign: "center" }}>
        Loading attendance module...
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="attendance-not-logged-in">
        <h2>🔒 Please Sign In</h2>
        <p>You need to be signed in with an employee account to use the Attendance module.</p>
        <a href="/signin" className="signin-link-btn">Go to Sign In</a>
        <style>{`
          .attendance-not-logged-in {
            display: flex; flex-direction: column; align-items: center;
            justify-content: center; min-height: 300px; gap: 12px;
            color: #475569; text-align: center;
          }
          .signin-link-btn {
            background: #4f46e5; color: #fff; padding: 10px 24px;
            border-radius: 8px; text-decoration: none; font-weight: 600;
            margin-top: 8px; display: inline-block;
          }
        `}</style>
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="attendance-page-container">
      {/* Header + role tab switcher */}
      <div className="attendance-page-header">
        <div>
          <h2 className="page-heading">Attendance &amp; Time Tracking</h2>
          <p className="page-subheading">
            {isAdmin
              ? `Logged in as ${employee.first_name} ${employee.last_name} (${employee.role?.toUpperCase()}). Switch between your view and the full team roster.`
              : `Welcome, ${employee.first_name}! Track your daily check-in, working hours, and attendance history.`}
          </p>
        </div>

        {/* Only HR / Admins see the tab switcher */}
        {isAdmin && (
          <div className="tab-pill-group">
            <button
              className={`tab-pill-btn ${activeTab === "my" ? "active" : ""}`}
              onClick={() => setActiveTab("my")}
            >
              👤 My Attendance
            </button>
            <button
              className={`tab-pill-btn ${activeTab === "admin" ? "active" : ""}`}
              onClick={() => setActiveTab("admin")}
            >
              🛡️ Team Roster
            </button>
          </div>
        )}
      </div>

      {/* ── ADMIN VIEW: team roster ─────────────────────────────────────── */}
      {activeTab === "admin" && isAdmin ? (
        <AdminAttendanceView />
      ) : (

        /* ── EMPLOYEE VIEW: own attendance ─────────────────────────────── */
        <div className="my-attendance-content">
          {error && (
            <div className="attendance-error-banner">⚠️ {error}</div>
          )}

          {/* Punch Clock */}
          <AttendancePunchCard
            todayData={todayRecord}
            onCheckIn={handleCheckIn}
            onCheckOut={handleCheckOut}
            loading={loading}
          />

          {/* KPI Summary Grid */}
          <div className="attendance-kpi-grid">
            <StatCard
              title="Attendance Rate"
              value={`${summary.attendance_percentage ?? 100}%`}
              subtitle={`${summary.present_days ?? 0} Present • ${summary.half_days ?? 0} Half-day`}
              icon={<IconClock size={20} />}
              trend="Current Month"
              trendType="positive"
              theme="emerald"
            />
            <StatCard
              title="Present Days"
              value={`${summary.present_days ?? 0} Days`}
              subtitle={`Out of ${summary.total_days_logged ?? 0} logged days`}
              icon={<IconCheckCircle size={20} />}
              trend="Logged"
              trendType="positive"
              theme="cyan"
            />
            <StatCard
              title="Total Hours Logged"
              value={`${summary.total_hours_worked ?? 0} hrs`}
              subtitle="All recorded check-in durations"
              icon={<IconClock size={20} />}
              trend="Hours"
              trendType="highlight"
              theme="indigo"
            />
            <StatCard
              title="Avg Daily Hours"
              value={`${summary.average_daily_hours ?? 0} hrs`}
              subtitle="Per working day"
              icon={<IconCalendar size={20} />}
              trend="Daily Target ~8.5h"
              trendType="neutral"
              theme="amber"
            />
          </div>

          {/* Attendance History Table */}
          <AttendanceHistoryTable records={records} loading={loading} />
        </div>
      )}

      <style>{`
        .attendance-page-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .attendance-page-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
        }

        .page-heading {
          font-size: 1.4rem;
          font-weight: 800;
          color: var(--text-main, #0f172a);
          letter-spacing: -0.02em;
          margin: 0 0 4px 0;
        }

        .page-subheading {
          font-size: 0.85rem;
          color: var(--text-muted, #64748b);
          margin: 0;
          max-width: 560px;
        }

        .tab-pill-group {
          display: flex;
          align-items: center;
          gap: 6px;
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          padding: 4px;
          border-radius: 10px;
          flex-shrink: 0;
        }

        .tab-pill-btn {
          border: none;
          background: transparent;
          padding: 8px 16px;
          border-radius: 8px;
          font-size: 0.84rem;
          font-weight: 600;
          color: #64748b;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }

        .tab-pill-btn.active {
          background: #ffffff;
          color: #4f46e5;
          box-shadow: 0 2px 6px rgba(0,0,0,0.08);
        }

        .my-attendance-content {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .attendance-error-banner {
          background: #fee2e2;
          color: #991b1b;
          padding: 12px 16px;
          border-radius: 8px;
          border: 1px solid #fecaca;
          font-size: 0.88rem;
        }

        .attendance-kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 18px;
        }

        @media (max-width: 1200px) {
          .attendance-kpi-grid { grid-template-columns: repeat(2, 1fr); }
        }

        @media (max-width: 768px) {
          .attendance-kpi-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}

export default AttendancePage;
