import React, { useState } from "react";
import { Badge } from "../common/Badge";
import { IconSearch } from "../common/Icons";

export function AdminLeaveView({
  leaves = [],
  currentEmployeeId,
  onUpdateStatus,
  onViewDetails,
  loading,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const filteredLeaves = leaves.filter((item) => {
    const empName = `${item.employees?.first_name || ""} ${item.employees?.last_name || ""}`.toLowerCase();
    const empId = (item.employees?.employee_id || "").toLowerCase();
    const matchesSearch =
      empName.includes(searchTerm.toLowerCase()) ||
      empId.includes(searchTerm.toLowerCase()) ||
      (item.remarks || "").toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    const matchesType = typeFilter === "all" || item.leave_type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  const handleAction = async (id, status) => {
    setActionLoadingId(id);
    try {
      await onUpdateStatus(id, status);
    } finally {
      setActionLoadingId(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    try {
      const [y, m, d] = dateStr.split("-");
      return `${d}/${m}/${y}`;
    } catch {
      return dateStr;
    }
  };

  const getLeaveTypeLabel = (type) => {
    switch (type) {
      case "paid": return "Paid Time Off";
      case "sick": return "Sick Time Off";
      case "unpaid": return "Unpaid Leave";
      default: return type;
    }
  };

  return (
    <div className="admin-leave-container">
      {/* Toolbar: Search + Filters */}
      <div className="admin-leave-toolbar">
        <div className="admin-search-wrap">
          <IconSearch size={18} />
          <input
            type="text"
            className="admin-search-input"
            placeholder="Search by employee name, ID, or remarks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-btn" onClick={() => setSearchTerm("")}>✕</button>
          )}
        </div>

        <div className="admin-filter-group">
          <select
            className="admin-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending Approval</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            className="admin-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="paid">Paid Time Off</option>
            <option value="sick">Sick Time Off</option>
            <option value="unpaid">Unpaid Leave</option>
          </select>
        </div>
      </div>

      {/* Requests Table */}
      <div className="admin-leave-table-wrap">
        <table className="admin-leave-table">
          <thead>
            <tr>
              <th>Employee Name</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Time Off Type</th>
              <th>Status</th>
              <th>Remarks</th>
              <th style={{ textAlign: "center" }}>Actions (Reject &amp; Approve)</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="table-empty-cell">
                  Loading employee leave requests...
                </td>
              </tr>
            ) : filteredLeaves.length === 0 ? (
              <tr>
                <td colSpan="7" className="table-empty-cell">
                  No time off requests found matching your filters.
                </td>
              </tr>
            ) : (
              filteredLeaves.map((leave) => {
                const emp = leave.employees;
                const empName = emp ? `${emp.first_name} ${emp.last_name}` : "Employee";
                const isSelfRequest =
                  (leave.employee_id && leave.employee_id === currentEmployeeId) ||
                  (emp?.id && emp.id === currentEmployeeId);
                const isProcessing = actionLoadingId === leave.id;

                return (
                  <tr key={leave.id} className="leave-table-row">
                    <td>
                      <div
                        className="emp-info-cell clickable-emp"
                        onClick={() => onViewDetails && onViewDetails(leave)}
                        title="Click to view details"
                      >
                        <div className="emp-avatar">
                          {emp?.first_name ? emp.first_name[0] : "E"}
                        </div>
                        <div>
                          <div className="emp-name-text">{empName}</div>
                          <div className="emp-id-text">{emp?.employee_id || "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="date-cell">{formatDate(leave.start_date)}</td>
                    <td className="date-cell">{formatDate(leave.end_date)}</td>
                    <td>
                      <span className={`type-badge type-${leave.leave_type}`}>
                        {getLeaveTypeLabel(leave.leave_type)}
                      </span>
                    </td>
                    <td>
                      <Badge status={leave.status} size="sm" />
                    </td>
                    <td className="remarks-cell" title={leave.remarks || ""}>
                      {leave.remarks || "—"}
                    </td>
                    <td>
                      <div className="action-buttons-cell">
                        {isSelfRequest ? (
                          <span
                            className="self-request-tag"
                            title="Self-Approval is restricted. Another administrator must review this request."
                          >
                            🔒 Self-Request
                          </span>
                        ) : leave.status === "pending" ? (
                          <>
                            {/* Reject Button (Red) */}
                            <button
                              className="btn-action btn-reject"
                              onClick={() => handleAction(leave.id, "rejected")}
                              disabled={isProcessing}
                              title="Reject Request"
                            >
                              ✕ Reject
                            </button>

                            {/* Approve Button (Green) */}
                            <button
                              className="btn-action btn-approve"
                              onClick={() => handleAction(leave.id, "approved")}
                              disabled={isProcessing}
                              title="Approve Request"
                            >
                              ✓ Approve
                            </button>
                          </>
                        ) : leave.status === "approved" ? (
                          <button
                            className="btn-action btn-revert"
                            onClick={() => handleAction(leave.id, "rejected")}
                            disabled={isProcessing}
                            title="Revoke / Reject"
                          >
                            Revoke Approval
                          </button>
                        ) : (
                          <button
                            className="btn-action btn-revert"
                            onClick={() => handleAction(leave.id, "approved")}
                            disabled={isProcessing}
                            title="Re-approve"
                          >
                            Re-approve
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <style>{`
        .admin-leave-container {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 18px;
          padding: 24px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .admin-leave-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }

        .admin-search-wrap {
          position: relative;
          display: flex;
          align-items: center;
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          border-radius: 12px;
          padding: 0 14px;
          flex: 1;
          min-width: 280px;
          max-width: 480px;
        }

        .admin-search-input {
          border: none;
          background: transparent;
          padding: 10px 8px;
          width: 100%;
          font-size: 0.88rem;
          color: #0f172a;
          outline: none;
        }

        .clear-btn {
          background: transparent;
          border: none;
          color: #94a3b8;
          cursor: pointer;
          font-size: 0.8rem;
        }

        .admin-filter-group {
          display: flex;
          gap: 10px;
        }

        .admin-select {
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          padding: 9px 14px;
          font-size: 0.84rem;
          font-weight: 600;
          color: #334155;
          outline: none;
          cursor: pointer;
        }

        .admin-leave-table-wrap {
          overflow-x: auto;
          border-radius: 12px;
          border: 1px solid #f1f5f9;
        }

        .admin-leave-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          min-width: 800px;
        }

        .admin-leave-table th {
          background: #f8fafc;
          padding: 14px 18px;
          font-size: 0.74rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #64748b;
          border-bottom: 1px solid #e2e8f0;
        }

        .admin-leave-table td {
          padding: 14px 18px;
          font-size: 0.84rem;
          color: #334155;
          border-bottom: 1px solid #f1f5f9;
        }

        .leave-table-row:hover {
          background: #f8fafc;
        }

        .emp-info-cell {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .clickable-emp {
          cursor: pointer;
          padding: 4px 8px;
          border-radius: 8px;
          transition: background 0.15s ease;
        }

        .clickable-emp:hover {
          background: #eef2ff;
        }

        .emp-avatar {
          width: 32px;
          height: 32px;
          background: linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%);
          color: #ffffff;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 0.82rem;
          flex-shrink: 0;
        }

        .emp-name-text {
          font-weight: 700;
          color: #0f172a;
        }

        .emp-id-text {
          font-size: 0.74rem;
          color: #64748b;
        }

        .date-cell {
          font-weight: 600;
          color: #1e293b;
        }

        .type-badge {
          font-size: 0.76rem;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 6px;
          display: inline-block;
        }

        .type-paid {
          background: #e0f2fe;
          color: #0369a1;
        }

        .type-sick {
          background: #fef3c7;
          color: #b45309;
        }

        .type-unpaid {
          background: #f1f5f9;
          color: #475569;
        }

        .remarks-cell {
          max-width: 180px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          color: #64748b;
        }

        .action-buttons-cell {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .self-request-tag {
          background: #f1f5f9;
          border: 1px solid #cbd5e1;
          color: #64748b;
          padding: 5px 12px;
          border-radius: 8px;
          font-size: 0.76rem;
          font-weight: 700;
        }

        .btn-action {
          border: none;
          padding: 6px 12px;
          border-radius: 8px;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .btn-reject {
          background: #fee2e2;
          color: #dc2626;
          border: 1px solid #fca5a5;
        }

        .btn-reject:hover:not(:disabled) {
          background: #dc2626;
          color: #ffffff;
        }

        .btn-approve {
          background: #dcfce7;
          color: #16a34a;
          border: 1px solid #86efac;
        }

        .btn-approve:hover:not(:disabled) {
          background: #16a34a;
          color: #ffffff;
        }

        .btn-revert {
          background: #f1f5f9;
          color: #64748b;
          border: 1px solid #cbd5e1;
        }

        .btn-revert:hover:not(:disabled) {
          background: #e2e8f0;
          color: #0f172a;
        }

        .btn-action:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .table-empty-cell {
          text-align: center;
          padding: 36px !important;
          color: #94a3b8;
        }
      `}</style>
    </div>
  );
}
