import React from "react";
import { Badge } from "../common/Badge";

export function TimeOffDetailsModal({ isOpen, onClose, data }) {
  if (!isOpen || !data) return null;

  const {
    employeeName = "Employee",
    leaveType = "paid",
    startDate,
    endDate,
    allocation = 1,
    status = "pending",
    remarks = "",
    isHoliday = false,
    holidayName = "",
  } = data;

  const formatPeriod = (start, end) => {
    if (!start) return "—";
    try {
      const s = new Date(start);
      const sStr = s.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      if (!end || start === end) return sStr;
      const e = new Date(end);
      const eStr = e.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      return `${sStr} To ${eStr}`;
    } catch {
      return `${start} To ${end}`;
    }
  };

  const getLeaveTypeDisplay = (type) => {
    if (isHoliday) return `Public Holiday (${holidayName})`;
    switch (type) {
      case "paid": return "Paid time off";
      case "sick": return "Sick time off";
      case "unpaid": return "Unpaid leave";
      default: return type;
    }
  };

  return (
    <div className="timeoff-modal-overlay" onClick={onClose}>
      <div className="timeoff-modal-card animate-fade-in" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="timeoff-modal-header">
          <h3 className="timeoff-modal-title">Time off Type Request</h3>
          <button className="timeoff-close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        {/* Content Body (Styled exactly to user's architectural spec) */}
        <div className="timeoff-modal-body">
          {/* Employee Row */}
          <div className="timeoff-detail-row">
            <span className="detail-label">Employee</span>
            <span className="detail-value highlight-cyan">[{employeeName}]</span>
          </div>

          {/* Time off Type */}
          <div className="timeoff-detail-row">
            <span className="detail-label">Time off Type</span>
            <span className="detail-value highlight-cyan">[{getLeaveTypeDisplay(leaveType)}]</span>
          </div>

          {/* Validity Period */}
          <div className="timeoff-detail-row">
            <span className="detail-label">Validity Period</span>
            <span className="detail-value highlight-cyan">{formatPeriod(startDate, endDate)}</span>
          </div>

          {/* Allocation */}
          <div className="timeoff-detail-row">
            <span className="detail-label">Allocation</span>
            <div className="allocation-val-wrap">
              <span className="detail-value highlight-cyan">
                {String(allocation).padStart(2, "0")}.00
              </span>
              <span className="detail-unit">Days</span>
            </div>
          </div>

          {/* Status */}
          <div className="timeoff-detail-row">
            <span className="detail-label">Status</span>
            <div>
              {isHoliday ? (
                <span className="holiday-status-pill">🎉 Public Holiday</span>
              ) : (
                <Badge status={status} size="sm" />
              )}
            </div>
          </div>

          {/* Attachment / Remarks */}
          <div className="timeoff-detail-row">
            <span className="detail-label">Attachment:</span>
            <div className="attachment-meta">
              <div className="upload-icon-box">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>
              <span className="attachment-hint">
                {leaveType === "sick"
                  ? "(For sick leave certificate: Verified medical slip)"
                  : remarks
                  ? `"${remarks}"`
                  : "(Standard company time off allocation)"}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="timeoff-modal-footer">
          <button className="btn-timeoff-discard" onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      <style>{`
        .timeoff-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.75);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 20px;
        }

        .timeoff-modal-card {
          background: #181d28;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 22px;
          width: 100%;
          max-width: 480px;
          box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.7), 0 0 35px rgba(56, 189, 248, 0.1);
          color: #f8fafc;
          overflow: hidden;
          animation: popIn 0.2s ease-out;
        }

        @keyframes popIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .timeoff-modal-header {
          padding: 22px 26px 18px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .timeoff-modal-title {
          font-size: 1.15rem;
          font-weight: 700;
          color: #f1f5f9;
          margin: 0;
          letter-spacing: -0.01em;
        }

        .timeoff-close-btn {
          background: rgba(255, 255, 255, 0.06);
          border: none;
          color: #94a3b8;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 0.85rem;
          transition: all 0.2s ease;
        }

        .timeoff-close-btn:hover {
          background: rgba(255, 255, 255, 0.15);
          color: #ffffff;
        }

        .timeoff-modal-body {
          padding: 24px 26px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .timeoff-detail-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.95rem;
        }

        .detail-label {
          color: #e2e8f0;
          font-weight: 500;
        }

        .detail-value {
          font-weight: 700;
          font-size: 1rem;
        }

        .highlight-cyan {
          color: #38bdf8;
        }

        .allocation-val-wrap {
          display: flex;
          align-items: baseline;
          gap: 8px;
        }

        .detail-unit {
          color: #38bdf8;
          font-weight: 700;
        }

        .holiday-status-pill {
          background: rgba(244, 63, 94, 0.2);
          border: 1px solid rgba(244, 63, 94, 0.4);
          color: #fca5a5;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 0.8rem;
          font-weight: 700;
        }

        .attachment-meta {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .upload-icon-box {
          width: 36px;
          height: 36px;
          background: #0284c7;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          box-shadow: 0 4px 12px rgba(2, 132, 199, 0.35);
          flex-shrink: 0;
        }

        .attachment-hint {
          font-size: 0.78rem;
          color: #94a3b8;
          max-width: 200px;
          line-height: 1.35;
        }

        .timeoff-modal-footer {
          padding: 16px 26px 22px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }

        .btn-timeoff-discard {
          background: #334155;
          color: #f8fafc;
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 9px 20px;
          border-radius: 10px;
          font-weight: 700;
          font-size: 0.88rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-timeoff-discard:hover {
          background: #475569;
        }
      `}</style>
    </div>
  );
}
