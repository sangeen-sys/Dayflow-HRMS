import React, { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
} from "react-router-dom";

// Auth components (from origin/feature/auth-profile)
import SignUp from "./components/SignUp";
import SignIn from "./components/SignIn";

// Dashboard layout components (from local dashboard commit)
import { Sidebar } from "./components/layout/Sidebar";
import { Header } from "./components/layout/Header";
import { DashboardPage } from "./pages/DashboardPage";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { employeeService } from "./services/employeeService";

// ---------------------------------------------------------------------------
// Home page — entry point linking to auth routes
// ---------------------------------------------------------------------------
function Home() {
  return (
    <div>
      <h1>Dayflow HRMS</h1>
      <p>
        <Link to="/signup">Sign Up</Link> | <Link to="/signin">Sign In</Link>
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Authenticated layout wrapper (Sidebar + Header + employee-specific routes)
// Employee data is fetched from the API; no personal names are hardcoded.
// ---------------------------------------------------------------------------
function AuthenticatedLayout() {
  const location = useLocation();
  const [employee, setEmployee] = useState(null);

  useEffect(() => {
    async function fetchEmployee() {
      try {
        const profile = await employeeService.getProfile("EMP001");
        if (profile) {
          setEmployee(profile);
        }
      } catch (err) {
        // Generic demo fallback — no personal data hardcoded
        setEmployee({
          first_name: "Test",
          last_name: "Employee",
          employee_id: "EMP001",
          job_title: "Software Developer",
          department: "Engineering",
          role: "employee",
          status: "active",
          email: "employee@dayflow.test",
        });
      }
    }
    fetchEmployee();
  }, []);

  const getPageTitle = (pathname) => {
    switch (pathname) {
      case "/dashboard":
        return "Employee Dashboard";
      case "/profile":
        return "My Profile";
      case "/employee-info":
        return "Employee Information";
      case "/payroll":
        return "Payroll & Compensation";
      case "/attendance":
        return "Attendance Records";
      case "/leave":
        return "Leave Requests";
      default:
        return "Dayflow HRMS";
    }
  };

  return (
    <div className="app-layout">
      {/* Sidebar Navigation */}
      <Sidebar employee={employee} />

      {/* Main Content Area */}
      <div className="main-content-wrapper">
        <Header employee={employee} title={getPageTitle(location.pathname)} />
        <main className="page-container">
          <Routes>
            {/* Default → Dashboard */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />

            {/* Feature: auth-profile — upcoming pages */}
            <Route
              path="/profile"
              element={
                <PlaceholderPage
                  title="My Profile"
                  moduleName="Employee Profile"
                  branch="feature/auth-profile"
                  description="Employee personal and contact profile view (scheduled for next iteration)."
                  iconType="profile"
                />
              }
            />
            <Route
              path="/employee-info"
              element={
                <PlaceholderPage
                  title="Employee Information"
                  moduleName="Employee Information"
                  branch="feature/auth-profile"
                  description="Detailed organizational and job hierarchy view (scheduled for next iteration)."
                  iconType="info"
                />
              }
            />

            {/* Feature: payroll */}
            <Route
              path="/payroll"
              element={
                <PlaceholderPage
                  title="Detailed Payroll"
                  moduleName="Payroll"
                  branch="feature/payroll"
                  description="Dedicated 5-month salary breakdown and payslip download view."
                  iconType="payroll"
                />
              }
            />

            {/* Feature: attendance (teammate branch) */}
            <Route
              path="/attendance"
              element={
                <PlaceholderPage
                  title="Attendance Module"
                  moduleName="Attendance"
                  branch="feature/attendance"
                  description="Teammate module: Attendance logs, shift timing, and check-in calendar."
                  iconType="attendance"
                />
              }
            />

            {/* Feature: leave (teammate branch) */}
            <Route
              path="/leave"
              element={
                <PlaceholderPage
                  title="Leave Management"
                  moduleName="Leave"
                  branch="feature/leave"
                  description="Teammate module: Apply leave requests, leave quotas, and approvals."
                  iconType="leave"
                />
              }
            />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Root App — single BrowserRouter with both auth and dashboard routes
// ---------------------------------------------------------------------------
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth routes (no Sidebar/Header) */}
        <Route path="/signup" element={<SignUp />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/home" element={<Home />} />

        {/* All other routes render inside the authenticated layout */}
        <Route path="/*" element={<AuthenticatedLayout />} />
      </Routes>
    </BrowserRouter>
  );
}