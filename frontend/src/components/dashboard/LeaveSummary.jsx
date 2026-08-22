import React from "react";
import { IconCalendar, IconCheckCircle, IconAlertCircle, IconXCircle } from "../common/Icons";
import { Badge } from "../common/Badge";

export function LeaveSummary({ leaveData }) {
  const summary = leaveData?.summary || {
    approved: 1,
    pending: 1,
    rejected: 1,
    total_requests: 3,
  };

  const requests = leaveData?.recent_requests || [
    {
      leave_type: "sick",
      start_date: "2026-08-25",
      end_date: "2026-08-26",
      status: "pending",
      remarks: "Viral fever and medical consultation",
      reviewer_comment: null,
    },
    {
      leave_type: "unpaid",
      start_date: "2026-08-20",
      end_date: "2026-08-20",
      status: "rejected",
      remarks: "Extended personal holiday travel",
      reviewer_comment: "Rejected due to critical release sprint on this date. Please reschedule.",
    },
    {
      leave_type: "paid",
      start_date: "2026-08-10",
      end_date: "2026-08-10",
      status: "approved",
      remarks: "Personal family commitment",
      reviewer_comment: "Approved. Enjoy your time off.",
    },
  ];

  const formatDateRange = (start, end) => {
    if (!start) return "";
    const s = new Date(start);
    const e = new Date(end);
    
    if (start === end) {
      return s.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    }
    return `${s.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${e.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
  };

  return (
    <div className="hrms-card leave-summary-card">
      <div className="card-header">
        <div>
          <div className="card-title">
            <span className="title-icon-wrapper-amber">
              <IconCalendar size={18} />
            </span>
            Leave Overview & Requests
          </div>
          <div className="card-subtitle">
            Status of all employee leave applications
          </div>
        </div>
      </div>

      {/* 3 Status Summary Pills */}
      <div className="leave-status-summary-grid">
        <div className="leave-pill-stat pill-approved">
          <div className="pill-icon-box">
            <IconCheckCircle size={16} />
          </div>
          <div className="pill-content">
            <span className="pill-val">{summary.approved}</span>
            <span className="pill-lbl">Approved</span>
          </div>
        </div>

        <div className="leave-pill-stat pill-pending">
          <div className="pill-icon-box">
            <IconAlertCircle size={16} />
          </div>
          <div className="pill-content">
            <span className="pill-val">{summary.pending}</span>
            <span className="pill-lbl">Pending Review</span>
          </div>
        </div>

        <div className="leave-pill-stat pill-rejected">
          <div className="pill-icon-box">
            <IconXCircle size={16} />
          </div>
          <div className="pill-content">
            <span className="pill-val">{summary.rejected}</span>
            <span className="pill-lbl">Rejected</span>
          </div>
        </div>
      </div>

      {/* Recent Requests Table */}
      <div className="requests-table-wrapper">
        <table className="leave-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Dates</th>
              <th>Reason & Review Remarks</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((req, idx) => (
              <tr key={req.id || idx}>
                <td>
                  <span className="leave-type-badge">{req.leave_type?.toUpperCase()}</span>
                </td>
                <td>
                  <span className="leave-dates">{formatDateRange(req.start_date, req.end_date)}</span>
                </td>
                <td>
                  <div className="leave-remarks-cell">
                    <span className="user-remarks">{req.remarks}</span>
                    {req.reviewer_comment && (
                      <span className="reviewer-note">
                        💬 <strong>HR Note:</strong> {req.reviewer_comment}
                      </span>
                    )}
                  </div>
                </td>
                <td>
                  <Badge status={req.status} size="sm" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <style>{`
        .leave-summary-card {
          display: flex;
          flex-direction: column;
        }

        .title-icon-wrapper-amber {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: #fffbeb;
          color: #f59e0b;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .leave-status-summary-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 20px;
        }

        .leave-pill-stat {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1px solid transparent;
        }

        .pill-approved {
          background: #ecfdf5;
          border-color: #a7f3d0;
          color: #065f46;
        }
        .pill-approved .pill-icon-box {
          background: #10b981;
          color: #ffffff;
        }

        .pill-pending {
          background: #fffbeb;
          border-color: #fde68a;
          color: #92400e;
        }
        .pill-pending .pill-icon-box {
          background: #f59e0b;
          color: #ffffff;
        }

        .pill-rejected {
          background: #fef2f2;
          border-color: #fecaca;
          color: #991b1b;
        }
        .pill-rejected .pill-icon-box {
          background: #ef4444;
          color: #ffffff;
        }

        .pill-icon-box {
          width: 30px;
          height: 30px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .pill-content {
          display: flex;
          flex-direction: column;
        }

        .pill-val {
          font-size: 1.25rem;
          font-weight: 800;
          line-height: 1;
        }

        .pill-lbl {
          font-size: 0.68rem;
          font-weight: 700;
          text-transform: uppercase;
          opacity: 0.85;
          margin-top: 2px;
        }

        .requests-table-wrapper {
          overflow-x: auto;
        }

        .leave-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.82rem;
        }

        .leave-table th {
          text-align: left;
          padding: 10px 12px;
          background: #f8fafc;
          color: var(--text-muted);
          font-weight: 700;
          font-size: 0.72rem;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          border-bottom: 1px solid var(--border-subtle);
        }

        .leave-table td {
          padding: 12px;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: middle;
        }

        .leave-table tr:last-child td {
          border-bottom: none;
        }

        .leave-type-badge {
          font-size: 0.72rem;
          font-weight: 700;
          background: #eef2ff;
          color: #4f46e5;
          padding: 3px 8px;
          border-radius: 6px;
        }

        .leave-dates {
          font-weight: 600;
          color: var(--text-main);
          white-space: nowrap;
        }

        .leave-remarks-cell {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .user-remarks {
          color: var(--text-main);
          font-weight: 500;
        }

        .reviewer-note {
          font-size: 0.74rem;
          color: #64748b;
          background: #f8fafc;
          padding: 3px 8px;
          border-radius: 6px;
          border: 1px solid #e2e8f0;
          width: fit-content;
        }

        @media (max-width: 640px) {
          .leave-status-summary-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
