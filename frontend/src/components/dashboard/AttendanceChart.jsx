import React, { useState } from "react";
import { IconClock, IconCheckCircle } from "../common/Icons";

export function AttendanceChart({ attendanceData }) {
  const [hoveredDay, setHoveredDay] = useState(null);

  const summary = attendanceData?.summary || {
    total_days: 14,
    present_days: 10,
    half_days: 2,
    leave_days: 1,
    absent_days: 1,
    attendance_percentage: 78.6,
    total_hours_worked: 108.5,
  };

  const records = attendanceData?.all_records || [];

  // Donut chart calculation
  const total = summary.total_days || 14;
  const pPct = (summary.present_days / total) * 100;
  const hPct = (summary.half_days / total) * 100;
  const lPct = (summary.leave_days / total) * 100;
  const aPct = (summary.absent_days / total) * 100;

  // SVG circle calculations (radius = 38, perimeter = 2 * PI * 38 ≈ 238.76)
  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  const strokeP = (pPct / 100) * circumference;
  const strokeH = (hPct / 100) * circumference;
  const strokeL = (lPct / 100) * circumference;
  const strokeA = (aPct / 100) * circumference;

  const offsetP = 0;
  const offsetH = -strokeP;
  const offsetL = -(strokeP + strokeH);
  const offsetA = -(strokeP + strokeH + strokeL);

  const getStatusColor = (status) => {
    switch (status) {
      case "present":
        return "#10b981";
      case "half_day":
        return "#f59e0b";
      case "leave":
        return "#3b82f6";
      case "absent":
        return "#ef4444";
      default:
        return "#94a3b8";
    }
  };

  const formatTime = (ts) => {
    if (!ts) return "N/A";
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="hrms-card attendance-card">
      <div className="card-header">
        <div>
          <div className="card-title">
            <span className="title-icon-wrapper">
              <IconClock size={18} />
            </span>
            Attendance Overview
          </div>
          <div className="card-subtitle">
            14 tracked days recorded in system
          </div>
        </div>
        <div className="hours-badge">
          <span className="hours-num">{summary.total_hours_worked || 108.5}</span>
          <span className="hours-lbl">Total Hours</span>
        </div>
      </div>

      <div className="attendance-body">
        {/* Donut Chart visual */}
        <div className="donut-section">
          <div className="donut-wrapper">
            <svg width="140" height="140" viewBox="0 0 100 100" className="donut-svg">
              {/* Background circle */}
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="transparent"
                stroke="#f1f5f9"
                strokeWidth="12"
              />
              {/* Present */}
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="transparent"
                stroke="#10b981"
                strokeWidth="12"
                strokeDasharray={`${strokeP} ${circumference}`}
                strokeDashoffset={offsetP}
                transform="rotate(-90 50 50)"
                strokeLinecap="round"
              />
              {/* Half day */}
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="transparent"
                stroke="#f59e0b"
                strokeWidth="12"
                strokeDasharray={`${strokeH} ${circumference}`}
                strokeDashoffset={offsetH}
                transform="rotate(-90 50 50)"
              />
              {/* Leave */}
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="transparent"
                stroke="#3b82f6"
                strokeWidth="12"
                strokeDasharray={`${strokeL} ${circumference}`}
                strokeDashoffset={offsetL}
                transform="rotate(-90 50 50)"
              />
              {/* Absent */}
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="transparent"
                stroke="#ef4444"
                strokeWidth="12"
                strokeDasharray={`${strokeA} ${circumference}`}
                strokeDashoffset={offsetA}
                transform="rotate(-90 50 50)"
              />
            </svg>
            <div className="donut-center-text">
              <span className="center-percentage">
                {summary.attendance_percentage}%
              </span>
              <span className="center-label">Present Rate</span>
            </div>
          </div>

          {/* Legend */}
          <div className="legend-grid">
            <div className="legend-item">
              <span className="legend-dot dot-present" />
              <span className="legend-name">Present</span>
              <span className="legend-count">{summary.present_days}d</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot dot-half" />
              <span className="legend-name">Half Day</span>
              <span className="legend-count">{summary.half_days}d</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot dot-leave" />
              <span className="legend-name">On Leave</span>
              <span className="legend-count">{summary.leave_days}d</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot dot-absent" />
              <span className="legend-name">Absent</span>
              <span className="legend-count">{summary.absent_days}d</span>
            </div>
          </div>
        </div>

        {/* 14-Day Timeline Bar */}
        <div className="timeline-section">
          <div className="timeline-header">
            <span className="timeline-title">14-Day Attendance Log</span>
            <span className="timeline-hint">Hover a date to view check-in details</span>
          </div>

          <div className="days-strip">
            {records.map((rec, idx) => {
              const d = new Date(rec.date);
              const dayStr = d.toLocaleDateString("en-US", { day: "numeric", month: "short" });
              const isHovered = hoveredDay?.date === rec.date;

              return (
                <div
                  key={rec.id || idx}
                  className={`day-cell ${isHovered ? "active" : ""}`}
                  onMouseEnter={() => setHoveredDay(rec)}
                  onMouseLeave={() => setHoveredDay(null)}
                >
                  <div
                    className="day-indicator"
                    style={{ backgroundColor: getStatusColor(rec.status) }}
                  />
                  <span className="day-date-label">{d.getDate()}</span>
                </div>
              );
            })}
          </div>

          {/* Hover preview tooltip box */}
          <div className="day-preview-box">
            {hoveredDay ? (
              <div className="preview-active">
                <span className="preview-date">
                  {new Date(hoveredDay.date).toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                <span
                  className="preview-status"
                  style={{ color: getStatusColor(hoveredDay.status) }}
                >
                  {hoveredDay.status.toUpperCase()}
                </span>
                {hoveredDay.check_in && (
                  <span className="preview-time">
                    ⏱ {formatTime(hoveredDay.check_in)} – {formatTime(hoveredDay.check_out)} ({hoveredDay.total_hours} hrs)
                  </span>
                )}
              </div>
            ) : (
              <span className="preview-placeholder">
                Showing total {summary.total_days} tracked days for August 2026
              </span>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .attendance-card {
          display: flex;
          flex-direction: column;
        }

        .title-icon-wrapper {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: #eff6ff;
          color: #3b82f6;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .hours-badge {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          background: #f8fafc;
          border: 1px solid var(--border-subtle);
          padding: 6px 14px;
          border-radius: 10px;
        }

        .hours-num {
          font-size: 1.15rem;
          font-weight: 800;
          color: var(--primary);
          line-height: 1;
        }

        .hours-lbl {
          font-size: 0.68rem;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
        }

        .attendance-body {
          display: grid;
          grid-template-columns: 240px 1fr;
          gap: 24px;
          align-items: center;
        }

        .donut-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          padding-right: 16px;
          border-right: 1px solid var(--border-subtle);
        }

        .donut-wrapper {
          position: relative;
          width: 140px;
          height: 140px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .donut-svg {
          transform: rotate(0deg);
        }

        .donut-center-text {
          position: absolute;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .center-percentage {
          font-size: 1.4rem;
          font-weight: 800;
          color: var(--text-main);
          letter-spacing: -0.03em;
          line-height: 1;
        }

        .center-label {
          font-size: 0.68rem;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          margin-top: 2px;
        }

        .legend-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px 16px;
          width: 100%;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.78rem;
        }

        .legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .dot-present { background: #10b981; }
        .dot-half { background: #f59e0b; }
        .dot-leave { background: #3b82f6; }
        .dot-absent { background: #ef4444; }

        .legend-name {
          color: var(--text-muted);
          flex: 1;
        }

        .legend-count {
          font-weight: 700;
          color: var(--text-main);
        }

        .timeline-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .timeline-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .timeline-title {
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--text-main);
        }

        .timeline-hint {
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        .days-strip {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          padding: 8px 0;
        }

        .day-cell {
          flex: 1;
          min-width: 32px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          padding: 6px 4px;
          border-radius: 8px;
          background: #f8fafc;
          border: 1px solid var(--border-subtle);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .day-cell:hover, .day-cell.active {
          background: #eef2ff;
          border-color: var(--primary);
          transform: translateY(-2px);
        }

        .day-indicator {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }

        .day-date-label {
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--text-muted);
        }

        .day-preview-box {
          height: 38px;
          background: #f8fafc;
          border-radius: 8px;
          border: 1px dashed var(--border-subtle);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 16px;
          font-size: 0.8rem;
        }

        .preview-active {
          display: flex;
          align-items: center;
          gap: 12px;
          font-weight: 600;
        }

        .preview-date {
          color: var(--text-main);
        }

        .preview-status {
          font-weight: 700;
        }

        .preview-time {
          color: var(--text-muted);
          font-size: 0.76rem;
        }

        .preview-placeholder {
          color: var(--text-subtle);
          font-style: italic;
          font-size: 0.76rem;
        }

        @media (max-width: 900px) {
          .attendance-body {
            grid-template-columns: 1fr;
          }
          .donut-section {
            border-right: none;
            border-bottom: 1px solid var(--border-subtle);
            padding-bottom: 20px;
          }
        }
      `}</style>
    </div>
  );
}
