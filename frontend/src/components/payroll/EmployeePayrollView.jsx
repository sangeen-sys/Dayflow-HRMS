import { useEffect, useState } from "react";
import { fetchMyPayroll } from "../../services/api";

export default function EmployeePayrollView({ token, devEmployeeId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPayslipModal, setShowPayslipModal] = useState(false);

  const loadPayroll = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetchMyPayroll(token, devEmployeeId);
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayroll();
  }, [token, devEmployeeId]);

  if (loading) {
    return (
      <div className="payroll-loading">
        <div className="spinner"></div>
        <p>Loading your salary details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="payroll-error-card">
        <h3>Unable to load payroll</h3>
        <p>{error}</p>
        <button className="btn btn-secondary" onClick={loadPayroll}>
          Retry
        </button>
      </div>
    );
  }

  const { employee, payroll } = data || {};
  const basic = Number(payroll?.basic_salary || 0);
  const allowances = Number(payroll?.allowances || 0);
  const deductions = Number(payroll?.deductions || 0);
  const netSalary = Number(payroll?.net_salary || basic + allowances - deductions);

  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(val);

  return (
    <div className="payroll-container">
      <div className="payroll-header-section">
        <div>
          <h2>My Salary & Compensation</h2>
          <p className="subtitle">
            View your official compensation structure and current salary breakdown.
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowPayslipModal(true)}
        >
          📄 View Payslip Statement
        </button>
      </div>

      {/* Profile Overview Pill */}
      <div className="employee-info-banner">
        <div className="emp-avatar">
          {employee?.first_name?.[0]}
          {employee?.last_name?.[0]}
        </div>
        <div className="emp-details">
          <h3>
            {employee?.first_name} {employee?.last_name}
          </h3>
          <span className="badge badge-role">{employee?.role?.toUpperCase()}</span>
          <p>
            <strong>ID:</strong> {employee?.employee_id} |{" "}
            <strong>Dept:</strong> {employee?.department || "N/A"} |{" "}
            <strong>Title:</strong> {employee?.job_title || "N/A"}
          </p>
        </div>
      </div>

      {/* Net Salary Highlight Card */}
      <div className="net-salary-card">
        <div className="net-salary-label">Monthly Net Payout</div>
        <div className="net-salary-amount">{formatCurrency(netSalary)}</div>
        <div className="net-salary-meta">
          <span>Effective Date: <strong>{payroll?.effective_from || "N/A"}</strong></span>
          <span className="badge badge-success">Active Structure</span>
        </div>
      </div>

      {/* Detailed Component Breakdown */}
      <div className="breakdown-grid">
        <div className="breakdown-card">
          <div className="card-header">
            <span className="icon">💵</span>
            <h4>Basic Salary</h4>
          </div>
          <div className="card-amount">{formatCurrency(basic)}</div>
          <p className="card-desc">Fixed core monthly compensation</p>
        </div>

        <div className="breakdown-card positive">
          <div className="card-header">
            <span className="icon">📈</span>
            <h4>Allowances</h4>
          </div>
          <div className="card-amount">+{formatCurrency(allowances)}</div>
          <p className="card-desc">Housing, transport & special allowances</p>
        </div>

        <div className="breakdown-card negative">
          <div className="card-header">
            <span className="icon">📉</span>
            <h4>Deductions</h4>
          </div>
          <div className="card-amount">-{formatCurrency(deductions)}</div>
          <p className="card-desc">Tax withholding & insurance deductions</p>
        </div>
      </div>

      {/* Interactive Payslip Modal */}
      {showPayslipModal && (
        <div className="modal-backdrop" onClick={() => setShowPayslipModal(false)}>
          <div className="modal-content payslip-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Monthly Payslip Breakdown</h3>
              <button
                className="close-btn"
                onClick={() => setShowPayslipModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="payslip-company-header">
                <h2>DAYFLOW HRMS</h2>
                <p>Salary Payment Statement</p>
              </div>

              <div className="payslip-details-grid">
                <div>
                  <strong>Employee:</strong> {employee?.first_name} {employee?.last_name}
                </div>
                <div>
                  <strong>Employee ID:</strong> {employee?.employee_id}
                </div>
                <div>
                  <strong>Department:</strong> {employee?.department || "General"}
                </div>
                <div>
                  <strong>Effective From:</strong> {payroll?.effective_from}
                </div>
              </div>

              <table className="payslip-table">
                <thead>
                  <tr>
                    <th>Component</th>
                    <th>Category</th>
                    <th className="text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Basic Salary</td>
                    <td>Base Pay</td>
                    <td className="text-right">{formatCurrency(basic)}</td>
                  </tr>
                  <tr>
                    <td>Allowances</td>
                    <td>Earnings</td>
                    <td className="text-right text-success">+{formatCurrency(allowances)}</td>
                  </tr>
                  <tr>
                    <td>Deductions</td>
                    <td>Deductions</td>
                    <td className="text-right text-danger">-{formatCurrency(deductions)}</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan="2">
                      <strong>Total Net Salary Payable</strong>
                    </td>
                    <td className="text-right bold-net">
                      {formatCurrency(netSalary)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowPayslipModal(false)}
              >
                Close
              </button>
              <button
                className="btn btn-primary"
                onClick={() => window.print()}
              >
                🖨 Print Statement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
