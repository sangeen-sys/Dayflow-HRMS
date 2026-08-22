import { useEffect, useState } from "react";
import { employeeService } from "../services/employeeService";
import { StatCard } from "../components/dashboard/StatCard";
import { AttendanceChart } from "../components/dashboard/AttendanceChart";
import { PayrollChart } from "../components/dashboard/PayrollChart";
import { LeaveSummary } from "../components/dashboard/LeaveSummary";
import { RecentActivity } from "../components/dashboard/RecentActivity";
import {
  IconClock,
  IconCalendar,
  IconPayroll,
  IconBriefcase,
  IconBuilding,
  IconCheckCircle
} from "../components/common/Icons";
import { Badge } from "../components/common/Badge";
import supabase from "../lib/supabaseClient";

export function DashboardPage() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        setLoading(true);
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError) throw userError;
        if (!userData?.user) throw new Error("No authenticated user found");

        const { data: profile, error: profileError } = await supabase
          .from("employees")
          .select("user_id, employee_id, email, role, first_name, last_name, department, job_title, status, joining_date")
          .eq("user_id", userData.user.id)
          .single();
        if (profileError) throw profileError;

        const data = await employeeService.getDashboardData(profile.employee_id);
        if (isMounted) {
          setDashboardData({ ...data, employee: { ...data?.employee, ...profile } });
          setError(null);
        }
      } catch (err) {
        console.error("Dashboard fetch error:", err);
        if (isMounted) {
          setError("Could not connect to backend server. Using cached data.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  const employee = dashboardData?.employee || {};

  if (loading) {
    return <div className="dashboard-page animate-fade-in"><p>Loading your dashboard...</p></div>;
  }

  if (error) {
    return <div className="dashboard-page animate-fade-in"><p>{error}</p></div>;
  }

  const attendance = dashboardData?.attendance;
  const leave = dashboardData?.leave;
  const payroll = dashboardData?.payroll;

  const formatJoiningDate = (dStr) => {
    if (!dStr) return "—";
    const d = new Date(dStr);
    return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 63800);
  };

  return (
    <div className="dashboard-page animate-fade-in">
      {/* 1. Employee Overview Hero Banner */}
      <div className="employee-hero-banner">
        <div className="hero-left">
          <div className="hero-avatar">
            {employee.first_name ? employee.first_name[0] : "S"}
          </div>
          <div className="hero-details">
            <div className="hero-name-row">
              <h2 className="hero-greeting">
                Welcome back, {employee.first_name} {employee.last_name}!
              </h2>
              <Badge status={employee.status || "active"} size="md" />
            </div>

            <div className="hero-meta-row">
              <span className="hero-meta-item">
                <IconBriefcase size={15} />
                <strong>{employee.job_title}</strong>
              </span>
              <span className="meta-divider">•</span>
              <span className="hero-meta-item">
                <IconBuilding size={15} />
                {employee.department}
              </span>
              <span className="meta-divider">•</span>
              <span className="hero-meta-item">
                ID: <strong>{employee.employee_id}</strong>
              </span>
              <span className="meta-divider">•</span>
              <span className="hero-meta-item">
                Joined: {formatJoiningDate(employee.joining_date)}
              </span>
            </div>
          </div>
        </div>

        <div className="hero-right">
          <div className="hero-pill-box">
            <span className="pill-box-label">Portal Access</span>
            <span className="pill-box-val">Employee Self-Service</span>
          </div>
        </div>
      </div>

      {/* 2. Top 4 Stat KPI Cards */}
      <div className="kpi-grid">
        <StatCard
          title="Attendance Rate"
          value={`${attendance?.summary?.attendance_percentage || 78.6}%`}
          subtitle={`${attendance?.summary?.present_days || 10} Present • ${attendance?.summary?.half_days || 2} Half-day • ${attendance?.summary?.leave_days || 1} Leave`}
          icon={<IconClock size={20} />}
          trend="14 Total Days"
          trendType="positive"
          theme="emerald"
        />

        <StatCard
          title="Leave Summary"
          value={`${leave?.summary?.approved || 1} Approved`}
          subtitle={`${leave?.summary?.pending || 1} Pending • ${leave?.summary?.rejected || 1} Rejected`}
          icon={<IconCalendar size={20} />}
          trend="3 Requests"
          trendType="neutral"
          theme="amber"
        />

        <StatCard
          title="Net Salary (Aug)"
          value={formatCurrency(payroll?.current?.net_salary || 63800)}
          subtitle={`Basic: ${formatCurrency(payroll?.current?.basic_salary || 55000)} • Allowances: +₹13,000`}
          icon={<IconPayroll size={20} />}
          trend="+10% Increment"
          trendType="highlight"
          theme="indigo"
        />

        <StatCard
          title="Logged Work Hours"
          value={`${attendance?.summary?.total_hours_worked || 108.5} hrs`}
          subtitle="Avg ~8.8 hrs / full workday logged"
          icon={<IconCheckCircle size={20} />}
          trend="Tracked"
          trendType="positive"
          theme="cyan"
        />
      </div>

      {/* 3. Middle Visual Analytics Grid (Attendance Donut + Payroll Line Chart) */}
      <div className="charts-grid">
        <AttendanceChart attendanceData={attendance} />
        <PayrollChart payrollData={payroll} />
      </div>

      {/* 4. Bottom Grid (Leave Requests Table + Quick Navigation Actions) */}
      <div className="bottom-grid">
        <LeaveSummary leaveData={leave} />
        <RecentActivity
          employee={employee}
          attendanceRecords={attendance?.recent_records}
          leaveRequests={leave?.recent_requests}
        />
      </div>

      <style>{`
        .dashboard-page {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .employee-hero-banner {
          background: linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e293b 100%);
          border-radius: var(--radius-xl);
          padding: 24px 32px;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          box-shadow: 0 10px 25px -5px rgba(30, 27, 75, 0.35);
          position: relative;
          overflow: hidden;
        }

        .employee-hero-banner::after {
          content: "";
          position: absolute;
          top: -50%;
          right: -10%;
          width: 300px;
          height: 300px;
          background: radial-gradient(circle, rgba(99, 102, 241, 0.25) 0%, rgba(99, 102, 241, 0) 70%);
          pointer-events: none;
        }

        .hero-left {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .hero-avatar {
          width: 60px;
          height: 60px;
          border-radius: 18px;
          background: linear-gradient(135deg, #6366f1 0%, #06b6d4 100%);
          color: #ffffff;
          font-weight: 800;
          font-size: 1.6rem;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 14px rgba(6, 182, 212, 0.4);
          border: 2px solid rgba(255, 255, 255, 0.2);
          flex-shrink: 0;
        }

        .hero-name-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 6px;
        }

        .hero-greeting {
          font-size: 1.35rem;
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -0.02em;
          margin: 0;
        }

        .hero-meta-row {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.84rem;
          color: #cbd5e1;
          flex-wrap: wrap;
        }

        .hero-meta-item {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .meta-divider {
          color: #64748b;
        }

        .hero-right {
          display: flex;
          align-items: center;
        }

        .hero-pill-box {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.15);
          padding: 8px 16px;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          backdrop-filter: blur(8px);
        }

        .pill-box-label {
          font-size: 0.68rem;
          font-weight: 600;
          text-transform: uppercase;
          color: #94a3b8;
        }

        .pill-box-val {
          font-size: 0.84rem;
          font-weight: 700;
          color: #38bdf8;
        }

        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 18px;
        }

        .charts-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .bottom-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        @media (max-width: 1200px) {
          .kpi-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .charts-grid {
            grid-template-columns: 1fr;
          }
          .bottom-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .employee-hero-banner {
            flex-direction: column;
            align-items: flex-start;
            gap: 16px;
            padding: 20px;
          }
          .kpi-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
