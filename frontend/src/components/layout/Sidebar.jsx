import React from "react";
import { NavLink } from "react-router-dom";
import {
  IconDashboard,
  IconUser,
  IconInfo,
  IconPayroll,
  IconCalendar,
  IconClock,
  IconBriefcase
} from "../common/Icons";

export function Sidebar({ employee }) {
  const navItems = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: <IconDashboard size={19} />,
      isTeammate: false,
    },
    {
      label: "My Profile",
      path: "/profile",
      icon: <IconUser size={19} />,
      isTeammate: false,
    },
    {
      label: "Employee Info",
      path: "/employee-info",
      icon: <IconInfo size={19} />,
      isTeammate: false,
    },
    {
      label: "Payroll",
      path: "/payroll",
      icon: <IconPayroll size={19} />,
      isTeammate: false,
    },
    {
      label: "Attendance",
      path: "/attendance",
      icon: <IconClock size={19} />,
      isTeammate: true,
      tag: "Feature Branch",
    },
    {
      label: "Leaves",
      path: "/leave",
      icon: <IconCalendar size={19} />,
      isTeammate: true,
      tag: "Feature Branch",
    },
  ];

  return (
    <aside className="hrms-sidebar">
      {/* Brand Header */}
      <div className="sidebar-brand">
        <div className="brand-logo-icon">
          <div className="logo-spark" />
        </div>
        <div className="brand-text">
          <span className="brand-name">Dayflow</span>
          <span className="brand-badge">HRMS</span>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="sidebar-section-title">MAIN MENU</div>
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""} ${item.isTeammate ? "teammate-link" : ""}`
            }
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
            {item.isTeammate && <span className="nav-pill-badge">{item.tag}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User Footer Profile */}
      <div className="sidebar-footer">
        <div className="user-profile-widget">
          <div className="user-avatar-circle">
            {employee?.first_name ? employee.first_name[0] : "E"}
          </div>
          <div className="user-info-text">
            <div className="user-name">
              {employee?.first_name ? `${employee.first_name} ${employee.last_name}` : "Sangeen Singh"}
            </div>
            <div className="user-dept">
              {employee?.job_title || "Software Developer"}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .hrms-sidebar {
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          width: var(--sidebar-width);
          background-color: var(--bg-sidebar);
          color: #94a3b8;
          display: flex;
          flex-direction: column;
          z-index: 50;
          border-right: 1px solid rgba(255, 255, 255, 0.06);
          user-select: none;
        }

        .sidebar-brand {
          height: var(--header-height);
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0 24px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        }

        .brand-logo-icon {
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg, #6366f1 0%, #4f46e5 50%, #06b6d4 100%);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.4);
        }

        .logo-spark {
          width: 14px;
          height: 14px;
          background: #ffffff;
          border-radius: 3px;
          transform: rotate(45deg);
        }

        .brand-text {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .brand-name {
          font-size: 1.22rem;
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -0.02em;
        }

        .brand-badge {
          font-size: 0.65rem;
          font-weight: 700;
          background: rgba(99, 102, 241, 0.25);
          color: #a5b4fc;
          padding: 2px 6px;
          border-radius: 4px;
          border: 1px solid rgba(99, 102, 241, 0.4);
        }

        .sidebar-section-title {
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #475569;
          padding: 24px 24px 10px 24px;
        }

        .sidebar-nav {
          flex: 1;
          padding: 0 14px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          overflow-y: auto;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 14px;
          border-radius: 10px;
          color: #94a3b8;
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 500;
          transition: all 0.18s ease;
          position: relative;
        }

        .nav-link:hover {
          background-color: var(--bg-sidebar-hover);
          color: #f1f5f9;
        }

        .nav-link.active {
          background: linear-gradient(90deg, rgba(79, 70, 229, 0.85) 0%, rgba(99, 102, 241, 0.6) 100%);
          color: #ffffff;
          font-weight: 600;
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.35);
        }

        .nav-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          color: inherit;
        }

        .nav-label {
          flex: 1;
        }

        .nav-pill-badge {
          font-size: 0.62rem;
          font-weight: 600;
          background: rgba(148, 163, 184, 0.12);
          color: #64748b;
          padding: 2px 6px;
          border-radius: 4px;
          border: 1px solid rgba(148, 163, 184, 0.15);
        }

        .nav-link.active .nav-pill-badge {
          background: rgba(255, 255, 255, 0.2);
          color: #ffffff;
          border-color: rgba(255, 255, 255, 0.3);
        }

        .sidebar-footer {
          padding: 16px;
          border-top: 1px solid rgba(255, 255, 255, 0.06);
          background: rgba(0, 0, 0, 0.2);
        }

        .user-profile-widget {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.06);
        }

        .user-avatar-circle {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%);
          color: #ffffff;
          font-weight: 700;
          font-size: 0.95rem;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 2px 6px rgba(6, 182, 212, 0.3);
        }

        .user-info-text {
          overflow: hidden;
        }

        .user-name {
          font-size: 0.85rem;
          font-weight: 600;
          color: #f8fafc;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .user-dept {
          font-size: 0.72rem;
          color: #64748b;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      `}</style>
    </aside>
  );
}
