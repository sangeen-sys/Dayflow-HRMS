import { useState } from "react";
import EmployeePayrollView from "./components/payroll/EmployeePayrollView";
import AdminPayrollView from "./components/payroll/AdminPayrollView";
import "./App.css";

// Test IDs matching actual database records
const DEV_EMPLOYEE_ID = "2bb88b0a-b1f0-4fc4-8247-ac59a04a2c23"; // Employee role
const DEV_HR_ID = "e1c597cf-e5a9-4e40-95c6-c8d59e139583";       // HR role

function App() {
  const [activeRole, setActiveRole] = useState("employee"); // 'employee' | 'hr'
  const [authToken, setAuthToken] = useState("");

  const currentDevId = import.meta.env.DEV
    ? (activeRole === "employee" ? DEV_EMPLOYEE_ID : DEV_HR_ID)
    : undefined;

  return (
    <div className="app-container">
      {/* Top Application Navbar */}
      <header className="app-header">
        <div className="brand">
          <span className="brand-logo">⚡</span>
          <h1 className="brand-title">Dayflow HRMS</h1>
          <span className="brand-tag">Payroll Module</span>
        </div>

        {/* Development & Demo View Selector (ONLY rendered in Development mode) */}
        {import.meta.env.DEV && (
          <div className="dev-role-toolbar">
            <span className="dev-label">Dev Session:</span>
            <div className="role-btn-group">
              <button
                className={`role-btn ${activeRole === "employee" ? "active" : ""}`}
                onClick={() => setActiveRole("employee")}
              >
                👤 Employee View
              </button>
              <button
                className={`role-btn ${activeRole === "hr" ? "active" : ""}`}
                onClick={() => setActiveRole("hr")}
              >
                🛡 HR / Admin View
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Body */}
      <main className="app-main">
        {activeRole === "employee" ? (
          <EmployeePayrollView token={authToken} devEmployeeId={currentDevId} />
        ) : (
          <AdminPayrollView token={authToken} devEmployeeId={currentDevId} />
        )}
      </main>
    </div>
  );
}

export default App;