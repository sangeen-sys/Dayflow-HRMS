import React from "react";
import { useNavigate } from "react-router-dom";
import { IconArrowRight, IconBriefcase, IconClock, IconCalendar, IconPayroll, IconUser, IconInfo } from "../components/common/Icons";

export function PlaceholderPage({ title, moduleName, branch, description, iconType }) {
  const navigate = useNavigate();

  const getIcon = () => {
    switch (iconType) {
      case "attendance":
        return <IconClock size={32} />;
      case "leave":
        return <IconCalendar size={32} />;
      case "payroll":
        return <IconPayroll size={32} />;
      case "profile":
        return <IconUser size={32} />;
      case "info":
        return <IconInfo size={32} />;
      default:
        return <IconBriefcase size={32} />;
    }
  };

  return (
    <div className="placeholder-container animate-fade-in">
      <div className="placeholder-card hrms-card">
        <div className="placeholder-icon-circle">{getIcon()}</div>
        <h2 className="placeholder-title">{title}</h2>
        <div className="placeholder-branch-pill">
          <span className="pill-dot" />
          <span>Module Branch: <strong>{branch}</strong></span>
        </div>
        <p className="placeholder-desc">
          {description ||
            `The ${moduleName} module is configured and ready for component integration.`}
        </p>

        <button className="back-btn" onClick={() => navigate("/dashboard")}>
          <span>Return to Dashboard</span>
          <IconArrowRight size={16} />
        </button>
      </div>

      <style>{`
        .placeholder-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: calc(100vh - 160px);
        }

        .placeholder-card {
          max-width: 520px;
          width: 100%;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 48px 36px;
        }

        .placeholder-icon-circle {
          width: 64px;
          height: 64px;
          border-radius: 20px;
          background: #eef2ff;
          color: var(--primary);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 20px;
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.15);
        }

        .placeholder-title {
          font-size: 1.35rem;
          font-weight: 800;
          color: var(--text-main);
          margin-bottom: 10px;
        }

        .placeholder-branch-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          padding: 4px 12px;
          border-radius: 999px;
          font-size: 0.76rem;
          color: #475569;
          margin-bottom: 16px;
        }

        .pill-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--primary);
        }

        .placeholder-desc {
          font-size: 0.88rem;
          color: var(--text-muted);
          line-height: 1.6;
          margin-bottom: 28px;
        }

        .back-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: var(--primary);
          color: #ffffff;
          border: none;
          font-size: 0.85rem;
          font-weight: 700;
          padding: 10px 20px;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
        }

        .back-btn:hover {
          background: var(--primary-hover);
          transform: translateY(-1px);
        }
      `}</style>
    </div>
  );
}
