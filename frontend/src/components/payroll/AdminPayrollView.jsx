import { useEffect, useState } from "react";
import { fetchAllPayrolls } from "../../services/api";
import PayrollUpdateModal from "./PayrollUpdateModal";
import PayrollDashboardWidget from "./PayrollDashboardWidget";

export default function AdminPayrollView({ token, devEmployeeId }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");
  const [selectedItem, setSelectedItem] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchAllPayrolls(token, devEmployeeId);
      setRecords(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token, devEmployeeId]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const handleUpdateSuccess = (msg) => {
    showToast(msg);
    loadData();
  };

  const departments = Array.from(
    new Set(records.map((r) => r.employee?.department).filter(Boolean))
  );

  const filteredRecords = records.filter((item) => {
    const emp = item.employee || {};
    const fullName = `${emp.first_name || ""} ${emp.last_name || ""}`.toLowerCase();
    const empId = (emp.employee_id || "").toLowerCase();
    const dept = (emp.department || "").toLowerCase();
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      fullName.includes(search) || empId.includes(search) || dept.includes(search);
    const matchesDept =
      deptFilter === "all" || (emp.department || "").toLowerCase() === deptFilter.toLowerCase();

    return matchesSearch && matchesDept;
  });

  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(val);

  return (
    <div className="payroll-container">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="toast-notification">
          <span>✅ {toastMessage}</span>
        </div>
      )}

      {/* Dashboard Analytics Widget */}
      <PayrollDashboardWidget token={token} devEmployeeId={devEmployeeId} />

      <div className="payroll-section-header">
        <div>
          <h2>Payroll & Compensation Management</h2>
          <p className="subtitle">
            Manage employee salary structures, allowances, and deductions company-wide.
          </p>
        </div>
        <button className="btn btn-secondary" onClick={loadData}>
          🔄 Refresh Table
        </button>
      </div>

      {error && (
        <div className="payroll-error-card">
          <h3>Error loading payroll data</h3>
          <p>{error}</p>
        </div>
      )}

      {/* Search and Filters Toolbar */}
      <div className="toolbar-card">
        <div className="search-input-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Search by Employee ID, Name, or Department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-wrapper">
          <label htmlFor="deptFilter">Filter Department:</label>
          <select
            id="deptFilter"
            className="filter-select"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
          >
            <option value="all">All Departments ({records.length})</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Employee Payroll Table */}
      {loading ? (
        <div className="payroll-loading">
          <div className="spinner"></div>
          <p>Fetching payroll records...</p>
        </div>
      ) : (
        <div className="table-responsive-card">
          <table className="payroll-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department & Title</th>
                <th>Basic Salary</th>
                <th>Allowances</th>
                <th>Deductions</th>
                <th>Net Salary</th>
                <th>Effective Date</th>
                <th className="text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan="8" className="empty-state">
                    No matching employee payroll records found.
                  </td>
                </tr>
              ) : (
                filteredRecords.map(({ employee: emp, payroll }) => {
                  const basic = Number(payroll?.basic_salary || 0);
                  const allow = Number(payroll?.allowances || 0);
                  const ded = Number(payroll?.deductions || 0);
                  const net = Number(payroll?.net_salary || basic + allow - ded);

                  return (
                    <tr key={emp.id}>
                      <td>
                        <div className="employee-cell">
                          <div className="cell-avatar">
                            {emp.first_name?.[0]}
                            {emp.last_name?.[0]}
                          </div>
                          <div>
                            <div className="emp-name">
                              {emp.first_name} {emp.last_name}
                            </div>
                            <div className="emp-code">{emp.employee_id}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="dept-cell">
                          <span className="dept-name">{emp.department || "General"}</span>
                          <span className="job-title">{emp.job_title || "Staff"}</span>
                        </div>
                      </td>
                      <td>{formatCurrency(basic)}</td>
                      <td className="text-success">+{formatCurrency(allow)}</td>
                      <td className="text-danger">-{formatCurrency(ded)}</td>
                      <td>
                        <strong className="net-salary-cell">
                          {formatCurrency(net)}
                        </strong>
                      </td>
                      <td>
                        <span className="date-badge">
                          {payroll?.effective_from || "Not Set"}
                        </span>
                      </td>
                      <td className="text-center">
                        <button
                          className="btn btn-outline"
                          onClick={() => setSelectedItem({ employee: emp, payroll })}
                        >
                          ✏ Edit Salary
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Payroll Modal */}
      {selectedItem && (
        <PayrollUpdateModal
          employee={selectedItem.employee}
          currentPayroll={selectedItem.payroll}
          onClose={() => setSelectedItem(null)}
          onSuccess={handleUpdateSuccess}
          token={token}
          devEmployeeId={devEmployeeId}
        />
      )}
    </div>
  );
}
