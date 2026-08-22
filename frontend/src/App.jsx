import { useState, useEffect } from "react";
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
import { ProfilePage } from "./pages/ProfilePage";
import { EmployeeInfoPage } from "./pages/EmployeeInfoPage";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import supabase from "./lib/supabaseClient";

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

function RootRedirect() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();
      if (!mounted) return;

      if (error) {
        console.error("Session check error:", error);
      }
      setHasSession(Boolean(data?.session));
      setCheckingSession(false);
    }

    checkSession();
    return () => { mounted = false; };
  }, []);

  if (checkingSession) {
    return <div className="page-container">Checking your session...</div>;
  }

  return <Navigate to={hasSession ? "/dashboard" : "/signin"} replace />;
}

function ProtectedRoute({ children }) {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    let mounted = true;

    async function loadSession() {
      const { data } = await supabase.auth.getSession();
      if (mounted) setSession(data?.session || null);
    }

    loadSession();
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) setSession(nextSession);
    });

    return () => {
      mounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  if (session === undefined) {
    return <div className="flex min-h-screen w-full items-center justify-center bg-[#0B0F19] text-slate-300">Checking your session...</div>;
  }

  if (!session) {
    return <Navigate to="/signin" replace />;
  }

  return children;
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
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError) throw userError;
        if (!userData?.user) return;

        const { data: profile, error: profileError } = await supabase
          .from("employees")
          .select("user_id, employee_id, email, role, first_name, last_name, department, job_title, status")
          .eq("user_id", userData.user.id)
          .single();
        if (profileError) throw profileError;
        setEmployee(profile);
      } catch (error) {
        console.error("Employee profile fetch error:", error);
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
            {/* Default route is session-aware */}
            <Route path="/" element={<RootRedirect />} />
            <Route path="/dashboard" element={<DashboardPage />} />

            {/* Feature: auth-profile — Profile page */}
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/employee-info" element={<EmployeeInfoPage />} />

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

        {/* All dashboard routes require an active Supabase session */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}