import React from "react";
import { useNavigate } from "react-router-dom";
import {
  IconUser,
  IconClock,
  IconCalendar,
  IconPayroll,
  IconArrowRight,
  IconBriefcase
} from "../common/Icons";

export function RecentActivity({ employee, attendanceRecords, leaveRequests }) {
  const navigate = useNavigate();

  const quickActions = [
    {
      title: "View My Profile",
      desc: "Contact & personal details",
      icon: <IconUser size={18} />,
      onClick: () => navigate("/profile"),
      color: "#4f46e5",
      bg: "#eef2ff",
    },
    {
      title: "Employee Info",
      desc: "Job, department & role",
      icon: <IconBriefcase size={18} />,
      onClick: () => navigate("/employee-info"),
      color: "#06b6d4",
      bg: "#ecfeff",
    },
    {
      title: "View Payroll",
      desc: "Salary slips & breakdown",
      icon: <IconPayroll size={18} />,
      onClick: () => navigate("/payroll"),
      color: "#8b5cf6",
      bg: "#f5f3ff",
    },
    {
      title: "Attendance Log",
      desc: "14-day history module",
      icon: <IconClock size={18} />,
      onClick: () => navigate("/attendance"),
      color: "#10b981",
      bg: "#ecfdf5",
    },
  ];

  return (
    <div className="hrms-card quick-actions-card">
      <div className="card-header">
        <div>
          <div className="card-title">
            <span className="title-icon-wrapper-cyan">
              <IconBriefcase size={18} />
            </span>
            Quick Navigation & Actions
          </div>
          <div className="card-subtitle">
            Fast access to employee modules
          </div>
        </div>
      </div>

      <div className="actions-grid">
        {quickActions.map((action, idx) => (
          <div
            key={idx}
            className="action-tile"
            onClick={action.onClick}
          >
            <div
              className="action-icon-circle"
              style={{ backgroundColor: action.bg, color: action.color }}
            >
              {action.icon}
            </div>
            <div className="action-info">
              <span className="action-title">{action.title}</span>
              <span className="action-desc">{action.desc}</span>
            </div>
            <span className="action-arrow">
              <IconArrowRight size={16} />
            </span>
          </div>
        ))}
      </div>

      <style>{`
        .quick-actions-card {
          display: flex;
          flex-direction: column;
        }

        .title-icon-wrapper-cyan {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: #ecfeff;
          color: #06b6d4;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .actions-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }

        .action-tile {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 16px;
          border-radius: 12px;
          background: #f8fafc;
          border: 1px solid var(--border-subtle);
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .action-tile:hover {
          background: #ffffff;
          border-color: var(--primary);
          box-shadow: var(--shadow-sm);
          transform: translateY(-2px);
        }

        .action-icon-circle {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .action-info {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .action-title {
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--text-main);
        }

        .action-desc {
          font-size: 0.74rem;
          color: var(--text-muted);
        }

        .action-arrow {
          color: #94a3b8;
          transition: transform 0.2s ease, color 0.2s ease;
        }

        .action-tile:hover .action-arrow {
          color: var(--primary);
          transform: translateX(3px);
        }

        @media (max-width: 640px) {
          .actions-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
