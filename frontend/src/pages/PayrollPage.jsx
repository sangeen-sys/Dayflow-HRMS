import React, { useState, useEffect } from "react";
import supabase from "../lib/supabaseClient";
import EmployeePayrollView from "../components/payroll/EmployeePayrollView";
import AdminPayrollView from "../components/payroll/AdminPayrollView";

export function PayrollPage() {
  const [token, setToken] = useState(null);
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("employee");

  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        const { data } = await supabase.auth.getSession();
        const session = data?.session;
        if (!session || !mounted) {
          setLoading(false);
          return;
        }

        const accessToken = session.access_token;
        setToken(accessToken);

        const { data: emp } = await supabase
          .from("employees")
          .select("*")
          .eq("user_id", session.user.id)
          .maybeSingle();

        if (mounted) {
          setEmployee(emp || null);
          if (emp?.role === "hr" || emp?.role === "admin") {
            setActiveTab("admin");
          } else {
            setActiveTab("employee");
          }
        }
      } catch (err) {
        console.error("Payroll session error:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    init();
    return () => { mounted = false; };
  }, []);

  const isAdmin = employee?.role === "hr" || employee?.role === "admin";

  if (loading) {
    return (
      <div style={{ padding: "40px", color: "#64748b", textAlign: "center" }}>
        Loading payroll &amp; compensation module...
      </div>
    );
  }

  return (
    <div className="payroll-page-wrapper animate-fade-in">
      <div className="payroll-header-toolbar">
        <div>
          <h2 className="payroll-heading">Payroll &amp; Compensation Management</h2>
          <p className="payroll-sub">
            {isAdmin
              ? "Review company-wide salary structures, update allowances/deductions, and inspect employee payslips."
              : "Review your detailed salary breakdown, monthly earnings, deductions, and payslip."}
          </p>
        </div>

        {isAdmin && (
          <div className="payroll-role-selector">
            <button
              className={`payroll-tab-btn ${activeTab === "admin" ? "active" : ""}`}
              onClick={() => setActiveTab("admin")}
            >
              🛡️ HR Payroll Management
            </button>
            <button
              className={`payroll-tab-btn ${activeTab === "employee" ? "active" : ""}`}
              onClick={() => setActiveTab("employee")}
            >
              👤 My Personal Payslip
            </button>
          </div>
        )}
      </div>

      <div className="payroll-body-content">
        {activeTab === "admin" && isAdmin ? (
          <AdminPayrollView token={token} />
        ) : (
          <EmployeePayrollView token={token} />
        )}
      </div>

      <style>{`
        .payroll-page-wrapper {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .payroll-header-toolbar {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
        }

        .payroll-heading {
          font-size: 1.35rem;
          font-weight: 800;
          color: var(--text-main, #0f172a);
          letter-spacing: -0.02em;
          margin: 0 0 4px 0;
        }

        .payroll-sub {
          font-size: 0.85rem;
          color: var(--text-muted, #64748b);
          margin: 0;
          max-width: 580px;
        }

        .payroll-role-selector {
          display: flex;
          align-items: center;
          gap: 6px;
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          padding: 4px;
          border-radius: 10px;
        }

        .payroll-tab-btn {
          border: none;
          background: transparent;
          padding: 8px 16px;
          border-radius: 8px;
          font-size: 0.84rem;
          font-weight: 600;
          color: #64748b;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }

        .payroll-tab-btn.active {
          background: #ffffff;
          color: #4f46e5;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
        }
      `}</style>
    </div>
  );
}

export default PayrollPage;
