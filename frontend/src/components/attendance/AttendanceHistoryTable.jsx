import React, { useState } from "react";
import { Badge } from "../common/Badge";
import { IconSearch, IconCalendar } from "../common/Icons";

export function AttendanceHistoryTable({ records = [], loading }) {
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const formatDisplayDate = (dateStr) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr + "T00:00:00");
      return d.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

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
    const matchesStatus =
      filterStatus === "all" || rec.status === filterStatus;
    const matchesSearch =
      !searchTerm ||
      rec.date?.includes(searchTerm) ||
      rec.status?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="attendance-history-card">
      <div className="history-header">
        <div className="history-header-title">
          <IconCalendar size={20} />
          <h3>Attendance Logs & History</h3>
          <span className="count-chip">{filteredRecords.length} records</span>
        </div>

        <div className="history-controls">
          <div className="search-box">
            <IconSearch size={16} />
            <input
              type="text"
              placeholder="Search date or status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="table-search-input"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="status-filter-select"
          >
            <option value="all">All Statuses</option>
            <option value="present">Present</option>
            <option value="half_day">Half Day</option>
            <option value="leave">Leave</option>
            <option value="absent">Absent</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="table-loading-state">
          <div className="spinner-small" />
          <span>Loading attendance logs...</span>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="table-empty-state">
          <span className="empty-icon">📅</span>
          <h4>No attendance records found</h4>
          <p>Check in today to create your first attendance record.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Working Hours</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((rec) => (
                <tr key={rec.id || rec.date}>
                  <td className="date-cell">
                    <span className="date-main">{formatDisplayDate(rec.date)}</span>
                  </td>
                  <td>
                    <span className="time-pill">{formatTime(rec.check_in)}</span>
                  </td>
                  <td>
                    <span className="time-pill">{formatTime(rec.check_out)}</span>
                  </td>
                  <td>
                    <span className="hours-val">
                      {rec.total_hours ? `${rec.total_hours} hrs` : rec.check_in && !rec.check_out ? "In Progress" : "0.00 hrs"}
                    </span>
                  </td>
                  <td>
                    <Badge status={rec.status || "absent"} size="sm" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <style>{`
        .attendance-history-card {
          background: var(--bg-surface, #ffffff);
          border: 1px solid var(--border-subtle, #e2e8f0);
          border-radius: var(--radius-xl, 16px);
          padding: 24px;
          box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.05);
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .history-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 14px;
        }

        .history-header-title {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .history-header-title h3 {
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--text-main, #0f172a);
          margin: 0;
        }

        .count-chip {
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          color: #475569;
          font-size: 0.72rem;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 999px;
        }

        .history-controls {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .search-box {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          padding: 6px 12px;
          border-radius: 8px;
        }

        .table-search-input {
          border: none;
          background: transparent;
          font-size: 0.85rem;
          color: #0f172a;
          outline: none;
          width: 160px;
        }

        .status-filter-select {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          padding: 7px 12px;
          border-radius: 8px;
          font-size: 0.85rem;
          color: #334155;
          outline: none;
          font-weight: 500;
        }

        .table-wrapper {
          overflow-x: auto;
        }

        .attendance-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .attendance-table th {
          background: #f8fafc;
          color: #475569;
          font-size: 0.74rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          padding: 12px 16px;
          border-bottom: 1px solid #e2e8f0;
        }

        .attendance-table td {
          padding: 14px 16px;
          border-bottom: 1px solid #f1f5f9;
          font-size: 0.88rem;
          color: #1e293b;
          vertical-align: middle;
        }

        .attendance-table tr:hover {
          background: #f8fafc;
        }

        .date-cell {
          font-weight: 600;
        }

        .time-pill {
          background: #f1f5f9;
          padding: 3px 8px;
          border-radius: 6px;
          font-family: ui-monospace, monospace;
          font-size: 0.82rem;
          color: #334155;
        }

        .hours-val {
          font-weight: 700;
          color: #0f172a;
        }

        .table-loading-state,
        .table-empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
          gap: 8px;
          color: #64748b;
          text-align: center;
        }

        .empty-icon {
          font-size: 2rem;
        }
      `}</style>
    </div>
  );
}
