import React from "react";

export function Badge({ status, label, size = "md", dot = true }) {
  const normStatus = (status || "").toLowerCase().trim();
  const displayLabel = label || normStatus.replace(/_/g, " ");

  const getStyleClass = () => {
    switch (normStatus) {
      case "active":
      case "present":
      case "approved":
        return "badge-success";
      case "half_day":
      case "pending":
      case "sick":
        return "badge-warning";
      case "absent":
      case "rejected":
      case "inactive":
        return "badge-danger";
      case "leave":
      case "paid":
      case "unpaid":
      case "employee":
      case "hr":
        return "badge-info";
      default:
        return "badge-neutral";
    }
  };

  return (
    <span className={`hrms-badge ${getStyleClass()} badge-${size}`}>
      {dot && <span className="badge-dot" />}
      <span className="badge-text">{displayLabel}</span>
      <style>{`
        .hrms-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border-radius: 9999px;
          font-weight: 600;
          text-transform: capitalize;
          letter-spacing: 0.02em;
          white-space: nowrap;
          border: 1px solid transparent;
        }

        .badge-sm {
          padding: 2px 8px;
          font-size: 0.72rem;
        }

        .badge-md {
          padding: 4px 12px;
          font-size: 0.8rem;
        }

        .badge-lg {
          padding: 6px 14px;
          font-size: 0.88rem;
        }

        .badge-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          display: inline-block;
        }

        /* Status Colors */
        .badge-success {
          background-color: #ecfdf5;
          color: #065f46;
          border-color: #a7f3d0;
        }
        .badge-success .badge-dot {
          background-color: #10b981;
        }

        .badge-warning {
          background-color: #fffbeb;
          color: #92400e;
          border-color: #fde68a;
        }
        .badge-warning .badge-dot {
          background-color: #f59e0b;
        }

        .badge-danger {
          background-color: #fef2f2;
          color: #991b1b;
          border-color: #fecaca;
        }
        .badge-danger .badge-dot {
          background-color: #ef4444;
        }

        .badge-info {
          background-color: #eff6ff;
          color: #1e40af;
          border-color: #bfdbfe;
        }
        .badge-info .badge-dot {
          background-color: #3b82f6;
        }

        .badge-neutral {
          background-color: #f1f5f9;
          color: #475569;
          border-color: #cbd5e1;
        }
        .badge-neutral .badge-dot {
          background-color: #64748b;
        }
      `}</style>
    </span>
  );
}
