import React, { useState, useEffect } from "react";
import supabase from "../lib/supabaseClient";
import { LeaveRequestModal } from "../components/leaves/LeaveRequestModal";
import { TimeOffDetailsModal } from "../components/leaves/TimeOffDetailsModal";
import { LeaveCalendarGrid } from "../components/leaves/LeaveCalendarGrid";
import { AdminLeaveView } from "../components/leaves/AdminLeaveView";
import { Badge } from "../components/common/Badge";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

async function getToken() {
  try {
    const { data } = await supabase.auth.getSession();
    return data?.session?.access_token || null;
  } catch {
    return null;
  }
}

async function apiFetch(path, options = {}) {
  const token = await getToken();
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
  return json;
}

export function LeavePage() {
  const [employee, setEmployee] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(true);

  // Leave data
  const [leaveData, setLeaveData] = useState(null);
  const [adminLeaves, setAdminLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Modals & Navigation
  const [activeTab, setActiveTab] = useState("my"); // 'my' | 'admin' | 'calendar'
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [detailsModalData, setDetailsModalData] = useState(null);
  const [selectedInitialDate, setSelectedInitialDate] = useState(null);

  // ── Step 1: resolve logged in user ─────────────────────────────────────────
  useEffect(() => {
    let mounted = true;

    async function init() {
      const { data } = await supabase.auth.getSession();
      const session = data?.session;
      if (!session?.user || !mounted) {
        if (mounted) setSessionLoading(false);
        return;
      }

      const { data: emp } = await supabase
        .from("employees")
        .select("*")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (mounted) {
        setEmployee(emp || null);
        setSessionLoading(false);
      }
    }

    init();
    return () => { mounted = false; };
  }, []);

  // ── Step 2: fetch leave data ───────────────────────────────────────────────
  const fetchLeaves = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch personal leaves and balances
      const myData = await apiFetch("/leaves/me");
      setLeaveData(myData);

      // 2. If HR / Admin, also fetch all team leaves
      if (employee?.role === "hr" || employee?.role === "admin") {
        const allData = await apiFetch("/leaves/all");
        setAdminLeaves(allData || []);
      }
    } catch (err) {
      console.error("Fetch leaves error:", err);
      setError(err.message || "Failed to load leave records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!sessionLoading && employee) {
      fetchLeaves();
    } else if (!sessionLoading && !employee) {
      setLoading(false);
    }
  }, [sessionLoading, employee]);

  // ── Submit New Request ─────────────────────────────────────────────────────
  const handleCreateRequest = async (payload) => {
    await apiFetch("/leaves/request", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setSuccessMsg("Time off request submitted successfully!");
    setTimeout(() => setSuccessMsg(null), 4000);
    await fetchLeaves();
  };

  // ── Admin Approve / Reject Status ──────────────────────────────────────────
  const handleUpdateStatus = async (id, status) => {
    await apiFetch(`/leaves/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    setSuccessMsg(`Leave request updated to ${status}!`);
    setTimeout(() => setSuccessMsg(null), 4000);
    await fetchLeaves();
  };

  // ── Helper calculate days ──────────────────────────────────────────────────
  const calculateDays = (start, end) => {
    if (!start || !end) return 1;
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.abs(e - s);
    return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
  };

  // ── Interactive Calendar handlers ──────────────────────────────────────────
  const handleSelectHoliday = (dateStr, holidayName) => {
    setDetailsModalData({
      isHoliday: true,
      holidayName,
      employeeName: "All Organization Members",
      leaveType: "paid",
      startDate: dateStr,
      endDate: dateStr,
      allocation: 1,
      status: "approved",
      remarks: "Official National / Regional Public Holiday",
    });
  };

  const handleSelectLeave = (leave) => {
    const empName = leave.employees
      ? `${leave.employees.first_name} ${leave.employees.last_name}`
      : employee
      ? `${employee.first_name} ${employee.last_name}`
      : "Employee";

    setDetailsModalData({
      isHoliday: false,
      employeeName: empName,
      leaveType: leave.leave_type,
      startDate: leave.start_date,
      endDate: leave.end_date,
      allocation: calculateDays(leave.start_date, leave.end_date),
      status: leave.status,
      remarks: leave.remarks,
    });
  };

  const handleSelectEmptyDate = (dateStr) => {
    setSelectedInitialDate(dateStr);
    setIsRequestModalOpen(true);
  };

  const isAdmin = employee?.role === "hr" || employee?.role === "admin";
  const balances = leaveData?.balances || {
    paid: { allocated: 24, used: 0, available: 24 },
    sick: { allocated: 7, used: 0, available: 7 },
    pending_requests: 0,
  };
  const myLeaves = leaveData?.leaves || [];

  if (sessionLoading) {
    return (
      <div style={{ padding: "40px", color: "#64748b", textAlign: "center" }}>
        Loading time off &amp; leave module...
      </div>
    );
  }

  return (
    <div className="leave-page-container animate-fade-in">
      {/* Top Header & Role Switcher */}
      <div className="leave-page-header">
        <div>
          <h2 className="page-heading">Time Off &amp; Leave Management</h2>
          <p className="page-subheading">
            {isAdmin
              ? `HR / Admin Workspace — Review leave allocations, approve employee time off, and monitor team availability.`
              : `Request time off, view your available leave quotas, and track annual leave schedule.`}
          </p>
        </div>

        <div className="header-action-group">
          {/* NEW Button */}
          <button
            className="btn-new-request"
            onClick={() => {
              setSelectedInitialDate(null);
              setIsRequestModalOpen(true);
            }}
          >
            <span className="btn-plus-icon">+</span> NEW
          </button>

          {/* Admin Tab Switcher */}
          {isAdmin && (
            <div className="tab-pill-group">
              <button
                className={`tab-pill-btn ${activeTab === "my" ? "active" : ""}`}
                onClick={() => setActiveTab("my")}
              >
                👤 My Time Off
              </button>
              <button
                className={`tab-pill-btn ${activeTab === "admin" ? "active" : ""}`}
                onClick={() => setActiveTab("admin")}
              >
                🛡️ Team Approvals
              </button>
              <button
                className={`tab-pill-btn ${activeTab === "calendar" ? "active" : ""}`}
                onClick={() => setActiveTab("calendar")}
              >
                📅 Team Calendar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Notifications / Alerts */}
      {successMsg && (
        <div className="leave-success-banner">
          ✓ {successMsg}
        </div>
      )}
      {error && (
        <div className="leave-error-banner">
          ⚠️ {error}
        </div>
      )}

      {/* Balance Summary Cards */}
      <div className="leave-balance-grid">
        {/* Paid Time Off Card */}
        <div className="leave-kpi-card pto-card">
          <div className="kpi-icon-wrap">🌴</div>
          <div className="kpi-content">
            <span className="kpi-title">Paid Time Off</span>
            <div className="kpi-value-row">
              <strong className="kpi-number">{balances.paid.available}</strong>
              <span className="kpi-unit">Days Available</span>
            </div>
            <span className="kpi-subtext">
              {balances.paid.used} days used of {balances.paid.allocated} total allocation
            </span>
          </div>
        </div>

        {/* Sick Time Off Card */}
        <div className="leave-kpi-card sick-card">
          <div className="kpi-icon-wrap">🩺</div>
          <div className="kpi-content">
            <span className="kpi-title">Sick Time Off</span>
            <div className="kpi-value-row">
              <strong className="kpi-number">
                {String(balances.sick.available).padStart(2, "0")}
              </strong>
              <span className="kpi-unit">Days Available</span>
            </div>
            <span className="kpi-subtext">
              {balances.sick.used} days used of {balances.sick.allocated} total allocation
            </span>
          </div>
        </div>

        {/* Pending Requests Card */}
        <div className="leave-kpi-card pending-card">
          <div className="kpi-icon-wrap">⏳</div>
          <div className="kpi-content">
            <span className="kpi-title">Pending Requests</span>
            <div className="kpi-value-row">
              <strong className="kpi-number">{balances.pending_requests}</strong>
              <span className="kpi-unit">Awaiting Review</span>
            </div>
            <span className="kpi-subtext">
              {isAdmin ? `${adminLeaves.filter(l => l.status === 'pending').length} team requests requiring review` : "Under manager review"}
            </span>
          </div>
        </div>
      </div>

      {/* ── Active View Rendering ─────────────────────────────────────────── */}

      {/* Admin Approvals Table */}
      {isAdmin && activeTab === "admin" ? (
        <div className="admin-view-wrap">
          <div className="view-section-header">
            <h3>Team Leave Approvals</h3>
            <p>Review, validate, or refuse employee leave applications (Self-approval is protected)</p>
          </div>
          <AdminLeaveView
            leaves={adminLeaves}
            currentEmployeeId={employee?.id}
            onUpdateStatus={handleUpdateStatus}
            onViewDetails={handleSelectLeave}
            loading={loading}
          />
        </div>
      ) : (
        /* Employee / Personal Time Off View with 12-Month Calendar */
        <div className="employee-view-wrap">
          <div className="view-section-header">
            <h3>Annual Leave Schedule (2026)</h3>
            <p>Click any holiday or leave date to inspect full request details</p>
          </div>

          {/* 12-Month Calendar Grid */}
          <LeaveCalendarGrid
            leaves={isAdmin && activeTab === "calendar" ? adminLeaves : myLeaves}
            onSelectDate={handleSelectEmptyDate}
            onSelectLeave={handleSelectLeave}
            onSelectHoliday={handleSelectHoliday}
          />

          {/* My Request History Table */}
          <div className="my-history-section">
            <h3 className="section-title">My Leave Request History</h3>
            <div className="history-table-card">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Remarks</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {myLeaves.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="empty-row">
                        No time off requests filed yet. Click "<strong>+ NEW</strong>" to apply.
                      </td>
                    </tr>
                  ) : (
                    myLeaves.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <span className={`type-tag type-${item.leave_type}`}>
                            {item.leave_type === "paid" ? "🌴 Paid Time Off" : item.leave_type === "sick" ? "🩺 Sick Leave" : "📋 Unpaid"}
                          </span>
                        </td>
                        <td className="date-text">{item.start_date}</td>
                        <td className="date-text">{item.end_date}</td>
                        <td className="remarks-text">{item.remarks || "—"}</td>
                        <td>
                          <Badge status={item.status} size="sm" />
                        </td>
                        <td>
                          <button
                            className="btn-view-card"
                            onClick={() => handleSelectLeave(item)}
                          >
                            View Card
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal for creating a new request */}
      <LeaveRequestModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        onSubmit={handleCreateRequest}
        balances={balances}
      />

      {/* Modal for viewing clicked holiday or time off request details */}
      <TimeOffDetailsModal
        isOpen={Boolean(detailsModalData)}
        onClose={() => setDetailsModalData(null)}
        data={detailsModalData}
      />

      <style>{`
        .leave-page-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .leave-page-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
        }

        .header-action-group {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .page-heading {
          font-size: 1.4rem;
          font-weight: 800;
          color: var(--text-main, #0f172a);
          letter-spacing: -0.02em;
          margin: 0 0 4px 0;
        }

        .page-subheading {
          font-size: 0.85rem;
          color: var(--text-muted, #64748b);
          margin: 0;
          max-width: 580px;
        }

        .btn-new-request {
          background: linear-gradient(135deg, #a855f7 0%, #7c3aed 100%);
          color: #ffffff;
          border: none;
          padding: 10px 22px;
          border-radius: 12px;
          font-weight: 800;
          font-size: 0.9rem;
          letter-spacing: 0.02em;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          box-shadow: 0 4px 14px rgba(168, 85, 247, 0.35);
          transition: all 0.2s ease;
        }

        .btn-new-request:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(168, 85, 247, 0.45);
        }

        .btn-plus-icon {
          font-size: 1.1rem;
          font-weight: 900;
        }

        .tab-pill-group {
          display: flex;
          align-items: center;
          gap: 6px;
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          padding: 4px;
          border-radius: 10px;
        }

        .tab-pill-btn {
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

        .tab-pill-btn.active {
          background: #ffffff;
          color: #7c3aed;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
        }

        .leave-success-banner {
          background: #dcfce7;
          border: 1px solid #86efac;
          color: #166534;
          padding: 12px 18px;
          border-radius: 12px;
          font-size: 0.88rem;
          font-weight: 600;
        }

        .leave-error-banner {
          background: #fee2e2;
          border: 1px solid #fca5a5;
          color: #991b1b;
          padding: 12px 18px;
          border-radius: 12px;
          font-size: 0.88rem;
        }

        .leave-balance-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        @media (max-width: 900px) {
          .leave-balance-grid {
            grid-template-columns: 1fr;
          }
        }

        .leave-kpi-card {
          border-radius: 18px;
          padding: 22px 24px;
          display: flex;
          align-items: center;
          gap: 20px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
          border: 1px solid transparent;
          transition: all 0.2s ease;
        }

        .leave-kpi-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
        }

        .pto-card {
          background: linear-gradient(135deg, #f0fdfa 0%, #e0f2fe 100%);
          border-color: #bae6fd;
        }

        .sick-card {
          background: linear-gradient(135deg, #fefce8 0%, #fef3c7 100%);
          border-color: #fde68a;
        }

        .pending-card {
          background: linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%);
          border-color: #e9d5ff;
        }

        .kpi-icon-wrap {
          font-size: 2.2rem;
          width: 58px;
          height: 58px;
          background: #ffffff;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
          flex-shrink: 0;
        }

        .kpi-content {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .kpi-title {
          font-size: 0.88rem;
          font-weight: 700;
          color: #334155;
          letter-spacing: -0.01em;
        }

        .kpi-value-row {
          display: flex;
          align-items: baseline;
          gap: 8px;
        }

        .kpi-number {
          font-size: 1.8rem;
          font-weight: 900;
          color: #0f172a;
          line-height: 1.1;
        }

        .kpi-unit {
          font-size: 0.88rem;
          font-weight: 700;
          color: #64748b;
        }

        .kpi-subtext {
          font-size: 0.76rem;
          color: #64748b;
        }

        .view-section-header {
          margin-bottom: 14px;
        }

        .view-section-header h3 {
          font-size: 1.1rem;
          font-weight: 800;
          color: #0f172a;
          margin: 0 0 2px 0;
        }

        .view-section-header p {
          font-size: 0.82rem;
          color: #64748b;
          margin: 0;
        }

        .employee-view-wrap {
          display: flex;
          flex-direction: column;
          gap: 28px;
        }

        .my-history-section {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .section-title {
          font-size: 1.1rem;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
        }

        .history-table-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
        }

        .history-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .history-table th {
          background: #f8fafc;
          padding: 14px 18px;
          font-size: 0.74rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #64748b;
          border-bottom: 1px solid #e2e8f0;
        }

        .history-table td {
          padding: 14px 18px;
          font-size: 0.84rem;
          color: #334155;
          border-bottom: 1px solid #f1f5f9;
        }

        .type-tag {
          font-weight: 700;
          font-size: 0.8rem;
          padding: 3px 8px;
          border-radius: 6px;
        }

        .type-paid { background: #e0f2fe; color: #0369a1; }
        .type-sick { background: #fef3c7; color: #b45309; }
        .type-unpaid { background: #f1f5f9; color: #475569; }

        .date-text {
          font-weight: 600;
          color: #1e293b;
        }

        .remarks-text {
          color: #64748b;
          max-width: 260px;
        }

        .btn-view-card {
          background: #f1f5f9;
          border: 1px solid #cbd5e1;
          color: #4338ca;
          font-weight: 700;
          font-size: 0.76rem;
          padding: 5px 10px;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .btn-view-card:hover {
          background: #e0e7ff;
          border-color: #a5b4fc;
        }

        .empty-row {
          text-align: center;
          padding: 36px !important;
          color: #94a3b8;
        }
      `}</style>
    </div>
  );
}

export default LeavePage;
