import { useEffect, useState } from "react";
import { fetchPayrollSummary } from "../../services/api";

export default function PayrollDashboardWidget({ token, devEmployeeId }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        setLoading(true);
        const data = await fetchPayrollSummary(token, devEmployeeId);
        setSummary(data);
      } catch (err) {
        console.error("Dashboard payroll summary error:", err);
      } finally {
        setLoading(false);
      }
    };
    loadSummary();
  }, [token, devEmployeeId]);

  if (loading) {
    return (
      <div className="widget-loading">
        <div className="spinner-small"></div>
        <span>Loading payroll analytics...</span>
      </div>
    );
  }

  if (!summary) return null;

  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(val) || 0);

  return (
    <div className="payroll-dashboard-widget">
      <div className="widget-header">
        <h3>Company Payroll Analytics</h3>
        <span className="badge badge-info">HR / Admin View</span>
      </div>

      <div className="widget-grid">
        <div className="widget-card card-primary">
          <div className="widget-title">Total Monthly Payout</div>
          <div className="widget-value">{formatCurrency(summary.total_payout)}</div>
          <div className="widget-sub">Net payout across active staff</div>
        </div>

        <div className="widget-card">
          <div className="widget-title">Average Net Salary</div>
          <div className="widget-value">{formatCurrency(summary.average_salary)}</div>
          <div className="widget-sub">Per employee average</div>
        </div>

        <div className="widget-card">
          <div className="widget-title">Total Allowances Payout</div>
          <div className="widget-value text-success">+{formatCurrency(summary.total_allowances)}</div>
          <div className="widget-sub">Company benefits</div>
        </div>

        <div className="widget-card">
          <div className="widget-title">Payroll Status</div>
          <div className="widget-value">
            {summary.configured_payrolls} / {summary.total_employees}
          </div>
          <div className="widget-sub">Employees with active structure</div>
        </div>
      </div>
    </div>
  );
}
