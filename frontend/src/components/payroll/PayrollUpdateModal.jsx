import { useState } from "react";
import { updateEmployeePayroll } from "../../services/api";

export default function PayrollUpdateModal({
  employee,
  currentPayroll,
  onClose,
  onSuccess,
  token,
  devEmployeeId,
}) {
  const [basicSalary, setBasicSalary] = useState(currentPayroll?.basic_salary || 0);
  const [allowances, setAllowances] = useState(currentPayroll?.allowances || 0);
  const [deductions, setDeductions] = useState(currentPayroll?.deductions || 0);
  const [effectiveFrom, setEffectiveFrom] = useState(
    currentPayroll?.effective_from || new Date().toISOString().split("T")[0]
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const basic = Math.max(0, parseFloat(basicSalary) || 0);
  const allow = Math.max(0, parseFloat(allowances) || 0);
  const ded = Math.max(0, parseFloat(deductions) || 0);
  const previewNetSalary = Math.max(0, basic + allow - ded);

  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(val);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");

      const payload = {
        basic_salary: basic,
        allowances: allow,
        deductions: ded,
        effective_from: effectiveFrom,
      };

      const result = await updateEmployeePayroll(employee.id, payload, token, devEmployeeId);
      onSuccess(result.message || "Payroll updated successfully");
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content payroll-form-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>Update Salary Structure</h3>
            <p className="subtitle">
              Configure payroll structure for <strong>{employee?.first_name} {employee?.last_name}</strong> ({employee?.employee_id})
            </p>
          </div>
          <button className="close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        {error && <div className="error-alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="basicSalary">Basic Salary ($)</label>
            <input
              id="basicSalary"
              type="number"
              step="0.01"
              min="0"
              className="form-input"
              value={basicSalary}
              onChange={(e) => setBasicSalary(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="allowances">Allowances ($)</label>
              <input
                id="allowances"
                type="number"
                step="0.01"
                min="0"
                className="form-input"
                value={allowances}
                onChange={(e) => setAllowances(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="deductions">Deductions ($)</label>
              <input
                id="deductions"
                type="number"
                step="0.01"
                min="0"
                className="form-input"
                value={deductions}
                onChange={(e) => setDeductions(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="effectiveFrom">Effective Date</label>
            <input
              id="effectiveFrom"
              type="date"
              className="form-input"
              value={effectiveFrom}
              onChange={(e) => setEffectiveFrom(e.target.value)}
              required
            />
          </div>

          {/* Live Net Salary Calculation Preview */}
          <div className="net-preview-box">
            <div className="preview-label">Net Salary Calculation Preview</div>
            <div className="preview-equation">
              <span>{formatCurrency(basic)} (Basic)</span>
              <span>+ {formatCurrency(allow)} (Allowances)</span>
              <span>- {formatCurrency(ded)} (Deductions)</span>
            </div>
            <div className="preview-total">{formatCurrency(previewNetSalary)}</div>
            <small className="note">* Net salary will be calculated and saved authoritatively by the server.</small>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving Changes..." : "Save Salary Structure"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
