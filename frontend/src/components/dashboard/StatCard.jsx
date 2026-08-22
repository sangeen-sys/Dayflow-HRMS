import React from "react";

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendType = "neutral", // "positive" | "negative" | "neutral" | "highlight"
  theme = "indigo", // "indigo" | "emerald" | "cyan" | "amber" | "rose"
  onClick,
}) {
  const getThemeClass = () => {
    switch (theme) {
      case "emerald":
        return "theme-emerald";
      case "cyan":
        return "theme-cyan";
      case "amber":
        return "theme-amber";
      case "rose":
        return "theme-rose";
      default:
        return "theme-indigo";
    }
  };

  return (
    <div
      className={`stat-card ${getThemeClass()} ${onClick ? "clickable" : ""}`}
      onClick={onClick}
    >
      <div className="stat-card-top">
        <span className="stat-title">{title}</span>
        <div className="stat-icon-wrapper">{icon}</div>
      </div>

      <div className="stat-value-row">
        <span className="stat-value">{value}</span>
        {trend && (
          <span className={`trend-badge trend-${trendType}`}>{trend}</span>
        )}
      </div>

      {subtitle && <div className="stat-subtitle">{subtitle}</div>}

      <style>{`
        .stat-card {
          background: #ffffff;
          border-radius: var(--radius-lg);
          padding: 22px 24px;
          border: 1px solid var(--border-subtle);
          box-shadow: var(--shadow-card);
          display: flex;
          flex-direction: column;
          position: relative;
          overflow: hidden;
          transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .stat-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          opacity: 0.9;
        }

        .stat-card.clickable {
          cursor: pointer;
        }

        .stat-card.clickable:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-card-hover);
        }

        /* Themes */
        .theme-indigo::before {
          background: linear-gradient(90deg, #4f46e5, #818cf8);
        }
        .theme-indigo .stat-icon-wrapper {
          background: #eef2ff;
          color: #4f46e5;
        }

        .theme-emerald::before {
          background: linear-gradient(90deg, #10b981, #34d399);
        }
        .theme-emerald .stat-icon-wrapper {
          background: #ecfdf5;
          color: #059669;
        }

        .theme-cyan::before {
          background: linear-gradient(90deg, #06b6d4, #38bdf8);
        }
        .theme-cyan .stat-icon-wrapper {
          background: #ecfeff;
          color: #0891b2;
        }

        .theme-amber::before {
          background: linear-gradient(90deg, #f59e0b, #fbbf24);
        }
        .theme-amber .stat-icon-wrapper {
          background: #fffbeb;
          color: #d97706;
        }

        .theme-rose::before {
          background: linear-gradient(90deg, #ef4444, #f87171);
        }
        .theme-rose .stat-icon-wrapper {
          background: #fef2f2;
          color: #dc2626;
        }

        .stat-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 12px;
        }

        .stat-title {
          font-size: 0.82rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: var(--text-muted);
        }

        .stat-icon-wrapper {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.2s ease;
        }

        .stat-card:hover .stat-icon-wrapper {
          transform: scale(1.05);
        }

        .stat-value-row {
          display: flex;
          align-items: baseline;
          gap: 12px;
          margin-bottom: 6px;
        }

        .stat-value {
          font-size: 1.85rem;
          font-weight: 800;
          color: var(--text-main);
          letter-spacing: -0.03em;
          line-height: 1.1;
        }

        .trend-badge {
          font-size: 0.72rem;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .trend-positive {
          background: #ecfdf5;
          color: #047857;
        }
        .trend-negative {
          background: #fef2f2;
          color: #b91c1c;
        }
        .trend-neutral {
          background: #f1f5f9;
          color: #475569;
        }
        .trend-highlight {
          background: #eef2ff;
          color: #4338ca;
        }

        .stat-subtitle {
          font-size: 0.8rem;
          color: var(--text-muted);
          font-weight: 500;
        }
      `}</style>
    </div>
  );
}
