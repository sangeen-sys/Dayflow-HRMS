import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconPayroll, IconTrendingUp, IconArrowRight } from "../common/Icons";

export function PayrollChart({ payrollData }) {
  const navigate = useNavigate();
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const history = payrollData?.history || [
    { effective_from: "2026-04-01", basic_salary: 50000, allowances: 12000, deductions: 4000, net_salary: 58000 },
    { effective_from: "2026-05-01", basic_salary: 50000, allowances: 12000, deductions: 4000, net_salary: 58000 },
    { effective_from: "2026-06-01", basic_salary: 50000, allowances: 12000, deductions: 4000, net_salary: 58000 },
    { effective_from: "2026-07-01", basic_salary: 50000, allowances: 12000, deductions: 4000, net_salary: 58000 },
    { effective_from: "2026-08-01", basic_salary: 55000, allowances: 13000, deductions: 4200, net_salary: 63800 },
  ];

  const current = payrollData?.current || history[history.length - 1] || {
    net_salary: 63800,
    basic_salary: 55000,
    allowances: 13000,
    deductions: 4200,
  };

  // SVG Chart Dimensions
  const svgWidth = 460;
  const svgHeight = 160;
  const paddingX = 40;
  const paddingY = 25;

  const minVal = 50000;
  const maxVal = 70000;

  const getX = (index) => {
    if (history.length <= 1) return svgWidth / 2;
    return paddingX + (index * (svgWidth - 2 * paddingX)) / (history.length - 1);
  };

  const getY = (val) => {
    const num = Number(val) || 0;
    const clamped = Math.max(minVal, Math.min(maxVal, num));
    const ratio = (clamped - minVal) / (maxVal - minVal);
    return svgHeight - paddingY - ratio * (svgHeight - 2 * paddingY);
  };

  // Generate path points
  const points = history.map((item, idx) => ({
    x: getX(idx),
    y: getY(item.net_salary),
    item,
    idx,
  }));

  const pathD = points.reduce((acc, pt, idx) => {
    return idx === 0 ? `M ${pt.x},${pt.y}` : `${acc} L ${pt.x},${pt.y}`;
  }, "");

  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x},${svgHeight - paddingY} L ${points[0].x},${svgHeight - paddingY} Z`
    : "";

  const formatMonth = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short" });
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="hrms-card payroll-chart-card">
      <div className="card-header">
        <div>
          <div className="card-title">
            <span className="title-icon-wrapper-purple">
              <IconPayroll size={18} />
            </span>
            Salary Progression & History
          </div>
          <div className="card-subtitle">
            5-month historical payroll trajectory (Apr 2026 – Aug 2026)
          </div>
        </div>
        <button
          className="view-detail-btn"
          onClick={() => navigate("/payroll")}
          title="Open detailed payroll page"
        >
          <span>View Detailed Payroll</span>
          <IconArrowRight size={15} />
        </button>
      </div>

      {/* Metric Callout Banner */}
      <div className="payroll-stats-banner">
        <div className="banner-primary">
          <span className="banner-label">Current Net Salary</span>
          <div className="banner-val-row">
            <span className="banner-val">{formatCurrency(current.net_salary)}</span>
            <span className="increment-badge">
              <IconTrendingUp size={13} /> +10.0% Increment
            </span>
          </div>
        </div>
        <div className="banner-breakdown">
          <div className="breakdown-item">
            <span className="b-lbl">Basic</span>
            <span className="b-val">{formatCurrency(current.basic_salary)}</span>
          </div>
          <div className="breakdown-item">
            <span className="b-lbl">Allowances</span>
            <span className="b-val text-emerald">+{formatCurrency(current.allowances)}</span>
          </div>
          <div className="breakdown-item">
            <span className="b-lbl">Deductions</span>
            <span className="b-val text-rose">-{formatCurrency(current.deductions)}</span>
          </div>
        </div>
      </div>

      {/* SVG Line Chart */}
      <div className="chart-canvas-container">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="salary-line-svg"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="salaryGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1={paddingX} y1={getY(50000)} x2={svgWidth - paddingX} y2={getY(50000)} stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
          <line x1={paddingX} y1={getY(60000)} x2={svgWidth - paddingX} y2={getY(60000)} stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
          <line x1={paddingX} y1={getY(70000)} x2={svgWidth - paddingX} y2={getY(70000)} stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />

          {/* Area Fill */}
          <path d={areaD} fill="url(#salaryGradient)" />

          {/* Line Path */}
          <path
            d={pathD}
            fill="none"
            stroke="#4f46e5"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive Points */}
          {points.map((pt) => {
            const isHovered = hoveredIdx === pt.idx;
            return (
              <g
                key={pt.idx}
                className="point-group"
                onMouseEnter={() => setHoveredIdx(pt.idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* Outer halo */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 8 : 5}
                  fill="#ffffff"
                  stroke="#4f46e5"
                  strokeWidth={isHovered ? 3 : 2}
                  style={{ transition: "all 0.18s ease", cursor: "pointer" }}
                />
                {/* Month label on X axis */}
                <text
                  x={pt.x}
                  y={svgHeight - 6}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="10"
                  fontWeight={isHovered ? "700" : "500"}
                >
                  {formatMonth(pt.item.effective_from)}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover Tooltip display */}
        {hoveredIdx !== null && history[hoveredIdx] && (
          <div
            className="salary-tooltip"
            style={{
              left: `${(points[hoveredIdx].x / svgWidth) * 100}%`,
              top: `${(points[hoveredIdx].y / svgHeight) * 100 - 40}%`,
            }}
          >
            <div className="tooltip-month">
              {new Date(history[hoveredIdx].effective_from).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </div>
            <div className="tooltip-amount">
              Net: {formatCurrency(history[hoveredIdx].net_salary)}
            </div>
          </div>
        )}
      </div>

      <style>{`
        .payroll-chart-card {
          display: flex;
          flex-direction: column;
        }

        .title-icon-wrapper-purple {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: #eef2ff;
          color: #4f46e5;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .view-detail-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          background: #f8fafc;
          border: 1px solid var(--border-subtle);
          color: var(--primary);
          font-weight: 700;
          font-size: 0.78rem;
          padding: 6px 12px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .view-detail-btn:hover {
          background: var(--primary-light);
          border-color: var(--primary);
        }

        .payroll-stats-banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #f8fafc;
          border: 1px solid var(--border-subtle);
          padding: 14px 18px;
          border-radius: 12px;
          margin-bottom: 16px;
          flex-wrap: wrap;
          gap: 12px;
        }

        .banner-primary {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .banner-label {
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
        }

        .banner-val-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .banner-val {
          font-size: 1.45rem;
          font-weight: 800;
          color: var(--text-main);
          letter-spacing: -0.02em;
        }

        .increment-badge {
          font-size: 0.72rem;
          font-weight: 700;
          background: #ecfdf5;
          color: #047857;
          padding: 2px 8px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .banner-breakdown {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .breakdown-item {
          display: flex;
          flex-direction: column;
        }

        .b-lbl {
          font-size: 0.68rem;
          color: var(--text-muted);
          font-weight: 600;
        }

        .b-val {
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--text-main);
        }

        .text-emerald { color: #059669; }
        .text-rose { color: #dc2626; }

        .chart-canvas-container {
          position: relative;
          width: 100%;
          height: 160px;
          margin-top: 4px;
        }

        .salary-line-svg {
          width: 100%;
          height: 100%;
          overflow: visible;
        }

        .salary-tooltip {
          position: absolute;
          transform: translate(-50%, -100%);
          background: #0f172a;
          color: #ffffff;
          padding: 6px 12px;
          border-radius: 8px;
          font-size: 0.75rem;
          pointer-events: none;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
          z-index: 10;
          white-space: nowrap;
        }

        .tooltip-month {
          font-size: 0.68rem;
          color: #94a3b8;
        }

        .tooltip-amount {
          font-weight: 700;
          color: #a5b4fc;
        }
      `}</style>
    </div>
  );
}
