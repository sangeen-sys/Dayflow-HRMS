import React, { useState, useEffect } from "react";
import supabase from "../../lib/supabaseClient";
import { Badge } from "../common/Badge";
import { IconSearch, IconCalendar, IconBuilding, IconCheckCircle, IconClock } from "../common/Icons";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

async function getToken() {
  try {
    const { data } = await supabase.auth.getSession();
    return data?.session?.access_token || null;
  } catch {
    return null;
  }
}

export function AdminAttendanceView() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchAdminAttendance = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getToken();
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch(`${API_BASE}/attendance/all?date=${selectedDate}`, { headers });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to load team attendance");
      setRecords(json || []);
    } catch (err) {
      setError(err.message || "Failed to load team attendance");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminAttendance();
  }, [selectedDate]);


  const formatTime = (isoStr) => {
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

  const filteredRecords = records.filter((rec) => {
    const empName = `${rec.employees?.first_name || ""} ${rec.employees?.last_name || ""}`.toLowerCase();
    const empId = (rec.employees?.employee_id || "").toLowerCase();
    const matchesSearch =
      !searchTerm ||
      empName.includes(searchTerm.toLowerCase()) ||
      empId.includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || rec.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const presentCount = records.filter((r) => r.status === "present").length;
  const halfDayCount = records.filter((r) => r.status === "half_day").length;
  const leaveCount = records.filter((r) => r.status === "leave").length;

  return (
    <div className="admin-attendance-wrapper">
      <div className="admin-hero-card">
        <div>
          <h2>Team Attendance Overview (HR / Admin)</h2>
          <p>Monitor company-wide employee attendance records and punch timings.</p>
        </div>
        <div className="date-picker-box">
          <label>Target Date:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="admin-date-input"
          />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="admin-kpi-grid">
        <div className="kpi-box kpi-box-present">
          <div className="kpi-label">Present</div>
          <div className="kpi-val">{presentCount}</div>
        </div>
        <div className="kpi-box kpi-box-half">
          <div className="kpi-label">Half-Day</div>
          <div className="kpi-val">{halfDayCount}</div>
        </div>
        <div className="kpi-box kpi-box-leave">
          <div className="kpi-label">On Leave</div>
          <div className="kpi-val">{leaveCount}</div>
        </div>
        <div className="kpi-box kpi-box-total">
          <div className="kpi-label">Records Logged</div>
          <div className="kpi-val">{records.length}</div>
        </div>
      </div>

      {/* Roster Table */}
      <div className="admin-table-card">
        <div className="table-controls-bar">
          <div className="search-box">
            <IconSearch size={16} />
            <input
              type="text"
              placeholder="Search by name or Employee ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="admin-search-input"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="admin-select"
          >
            <option value="all">All Statuses</option>
            <option value="present">Present</option>
            <option value="half_day">Half Day</option>
            <option value="leave">Leave</option>
            <option value="absent">Absent</option>
          </select>
        </div>

        {error && <div className="admin-error-box">⚠️ {error}</div>}

        {loading ? (
          <div className="loading-state">Loading team attendance records...</div>
        ) : filteredRecords.length === 0 ? (
          <div className="empty-state">
            No attendance entries found for the selected date ({selectedDate}).
          </div>
        ) : (
          <div className="table-scroll">
            <table className="roster-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Check-In</th>
                  <th>Check-Out</th>
                  <th>Total Hours</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((rec) => (
                  <tr key={rec.id}>
                    <td>
                      <div className="emp-flex">
                        <div className="emp-avatar">
                          {rec.employees?.first_name ? rec.employees.first_name[0] : "E"}
                        </div>
                        <div>
                          <div className="emp-name">
                            {rec.employees
                              ? `${rec.employees.first_name} ${rec.employees.last_name}`
                              : "Employee"}
                          </div>
                          <div className="emp-id-sub">
                            {rec.employees?.employee_id || rec.employee_id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{rec.employees?.department || "—"}</td>
                    <td>
                      <span className="time-chip">{formatTime(rec.check_in)}</span>
                    </td>
                    <td>
                      <span className="time-chip">{formatTime(rec.check_out)}</span>
                    </td>
                    <td>
                      <strong>{rec.total_hours ? `${rec.total_hours} hrs` : "—"}</strong>
                    </td>
                    <td>
                      <Badge status={rec.status} size="sm" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`
        .admin-attendance-wrapper {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .admin-hero-card {
          background: linear-gradient(135deg, #1e1b4b 0%, #312e81 55%, #1e293b 100%);
          border-radius: var(--radius-xl, 16px);
          padding: 24px 32px;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
        }

        .admin-hero-card h2 {
          margin: 0 0 6px 0;
          font-size: 1.35rem;
          font-weight: 800;
        }

        .admin-hero-card p {
          margin: 0;
          font-size: 0.85rem;
          color: #cbd5e1;
        }

        .date-picker-box {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(255, 255, 255, 0.1);
          padding: 8px 16px;
          border-radius: 12px;
          backdrop-filter: blur(8px);
        }

        .date-picker-box label {
          font-size: 0.8rem;
          font-weight: 600;
          color: #cbd5e1;
        }

        .admin-date-input {
          background: #ffffff;
          border: none;
          padding: 6px 12px;
          border-radius: 6px;
          font-weight: 600;
          color: #0f172a;
          outline: none;
        }

        .admin-kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }

        .kpi-box {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 16px 20px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .kpi-label {
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #64748b;
        }

        .kpi-val {
          font-size: 1.8rem;
          font-weight: 800;
          color: #0f172a;
        }

        .kpi-box-present .kpi-val { color: #10b981; }
        .kpi-box-half .kpi-val { color: #f59e0b; }
        .kpi-box-leave .kpi-val { color: #6366f1; }

        .admin-table-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .table-controls-bar {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .admin-search-input {
          border: none;
          background: transparent;
          font-size: 0.88rem;
          color: #0f172a;
          outline: none;
          min-width: 240px;
        }

        .admin-select {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          padding: 7px 12px;
          border-radius: 8px;
          font-size: 0.85rem;
          color: #334155;
          outline: none;
          font-weight: 500;
        }

        .table-scroll {
          overflow-x: auto;
        }

        .roster-table {
          width: 100%;
          border-collapse: collapse;
        }

        .roster-table th {
          background: #f8fafc;
          padding: 12px 16px;
          font-size: 0.74rem;
          font-weight: 700;
          text-transform: uppercase;
          color: #475569;
          border-bottom: 1px solid #e2e8f0;
        }

        .roster-table td {
          padding: 14px 16px;
          border-bottom: 1px solid #f1f5f9;
          font-size: 0.88rem;
          color: #1e293b;
          vertical-align: middle;
        }

        .emp-flex {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .emp-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: linear-gradient(135deg, #6366f1, #06b6d4);
          color: #ffffff;
          font-weight: 700;
          font-size: 0.8rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .emp-name {
          font-weight: 700;
          color: #0f172a;
        }

        .emp-id-sub {
          font-size: 0.72rem;
          color: #64748b;
        }

        .time-chip {
          background: #f1f5f9;
          padding: 3px 8px;
          border-radius: 6px;
          font-family: ui-monospace, monospace;
          font-size: 0.82rem;
        }

        .admin-error-box {
          background: #fee2e2;
          color: #991b1b;
          padding: 12px 16px;
          border-radius: 8px;
          font-size: 0.88rem;
          font-weight: 600;
        }

        .loading-state,
        .empty-state {
          padding: 40px;
          text-align: center;
          color: #64748b;
        }

        @media (max-width: 768px) {
          .admin-kpi-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
}
