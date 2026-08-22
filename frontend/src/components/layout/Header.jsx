import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconBell } from "../common/Icons";
import { Badge } from "../common/Badge";
import supabase from "../../lib/supabaseClient";

export function Header({ employee, title = "Employee Dashboard" }) {
  const [loggingOut, setLoggingOut] = useState(false);
  const [fetchedEmployee, setFetchedEmployee] = useState(null);
  const currentEmployee = fetchedEmployee || employee;
  const navigate = useNavigate();
  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  useEffect(() => {
    let mounted = true;

    async function loadEmployee() {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData?.user || !mounted) return;

      const { data: profile, error: profileError } = await supabase
        .from("employees")
        .select("user_id, employee_id, email, role, first_name, last_name, department, job_title, status")
        .eq("user_id", userData.user.id)
        .single();

      if (!profileError && mounted) setFetchedEmployee(profile);
    }

    loadEmployee();
    return () => { mounted = false; };
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Sign out error:", error);
      }
    } catch (error) {
      console.error("Sign out error:", error);
    } finally {
      navigate("/signin", { replace: true });
      setLoggingOut(false);
    }
  };

  return (
    <header className="hrms-header">
      <div className="header-left">
        <h1 className="header-title">{title}</h1>
        <span className="header-date">{currentDate}</span>
      </div>

      <div className="header-right">
        {/* Branch indicator */}
        <div className="branch-chip">
          <span className="branch-dot" />
          <span className="branch-name">feature/auth-profile</span>
        </div>

        {/* Status Badge */}
        {currentEmployee?.status && (
          <Badge status={currentEmployee.status} size="sm" />
        )}

        {/* Notifications */}
        <button className="header-icon-btn" title="Notifications">
          <IconBell size={19} />
          <span className="notification-indicator" />
        </button>

        {/* Employee Pill */}
        <div className="header-user-chip">
          <div className="chip-avatar">
            {currentEmployee?.first_name ? currentEmployee.first_name[0] : "—"}
          </div>
          <div className="chip-info">
            <span className="chip-name">
              {currentEmployee?.first_name ? `${currentEmployee.first_name} ${currentEmployee.last_name}` : "Loading profile..."}
            </span>
            <span className="chip-id">{currentEmployee?.employee_id || "—"}</span>
          </div>
        </div>

        <button className="header-signout-btn" type="button" onClick={handleLogout} disabled={loggingOut}>
          {loggingOut ? "Signing out..." : "Sign Out"}
        </button>
      </div>

      <style>{`
        .hrms-header {
          height: var(--header-height);
          background-color: var(--bg-surface);
          border-bottom: 1px solid var(--border-subtle);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 36px;
          position: sticky;
          top: 0;
          z-index: 40;
          box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03);
        }

        .header-left {
          display: flex;
          flex-direction: column;
        }

        .header-title {
          font-size: 1.25rem;
          font-weight: 800;
          color: var(--text-main);
          letter-spacing: -0.02em;
          margin: 0;
        }

        .header-date {
          font-size: 0.78rem;
          color: var(--text-muted);
          font-weight: 500;
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .branch-chip {
          display: flex;
          align-items: center;
          gap: 6px;
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 0.75rem;
          font-weight: 600;
          color: #475569;
          font-family: ui-monospace, monospace;
        }

        .branch-dot {
          width: 6px;
          height: 6px;
          background: #6366f1;
          border-radius: 50%;
        }

        .header-icon-btn {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          border: 1px solid var(--border-subtle);
          background: var(--bg-surface);
          color: var(--text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          position: relative;
          transition: all 0.2s ease;
        }

        .header-icon-btn:hover {
          background: var(--bg-surface-subtle);
          color: var(--primary);
          border-color: var(--primary-light);
        }

        .notification-indicator {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 7px;
          height: 7px;
          background: #ef4444;
          border-radius: 50%;
          border: 2px solid #ffffff;
        }

        .header-user-chip {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 4px 12px 4px 6px;
          background: #f8fafc;
          border: 1px solid var(--border-subtle);
          border-radius: 999px;
        }

        .header-signout-btn {
          border: 1px solid #fecaca;
          border-radius: 10px;
          background: #fff;
          color: #dc2626;
          cursor: pointer;
          font-size: 0.78rem;
          font-weight: 700;
          padding: 9px 12px;
          transition: all 0.2s ease;
        }

        .header-signout-btn:hover {
          background: #fef2f2;
          border-color: #fca5a5;
        }

        .header-signout-btn:disabled {
          cursor: not-allowed;
          opacity: 0.6;
        }

        .chip-avatar {
          width: 28px;
          height: 28px;
          background: linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%);
          color: #ffffff;
          border-radius: 50%;
          font-weight: 700;
          font-size: 0.8rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .chip-info {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .chip-name {
          font-size: 0.82rem;
          font-weight: 700;
          color: var(--text-main);
        }

        .chip-id {
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--primary);
          background: var(--primary-light);
          padding: 1px 6px;
          border-radius: 4px;
        }

        @media (max-width: 768px) {
          .hrms-header {
            padding: 0 16px;
          }
          .branch-chip {
            display: none;
          }
          .chip-name {
            display: none;
          }
          .header-signout-btn {
            padding: 8px 10px;
          }
        }
      `}</style>
    </header>
  );
}
