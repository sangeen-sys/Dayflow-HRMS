import React, { useEffect, useMemo, useState } from "react";
import { Badge } from "../components/common/Badge";
import { IconAlertCircle, IconBuilding, IconSearch, IconUser } from "../components/common/Icons";
import supabase from "../lib/supabaseClient";

const employeeColumns = "user_id, employee_id, email, role, first_name, last_name, department, job_title, status";

function getEmployeeName(employee) {
  return [employee.first_name, employee.last_name].filter(Boolean).join(" ") || "—";
}

function formatLabel(value) {
  if (!value) return "—";
  return value.charAt(0).toUpperCase() + value.slice(1).replaceAll("_", " ");
}

function EmployeeSkeleton() {
  return (
    <tr className="employee-skeleton-row">
      {Array.from({ length: 7 }, (_, index) => (
        <td key={index}><span className="employee-skeleton" /></td>
      ))}
    </tr>
  );
}

export function EmployeeInfoPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("all");
  const [status, setStatus] = useState("all");

  useEffect(() => {
    let mounted = true;

    async function loadEmployees() {
      setLoading(true);
      const { data, error: queryError } = await supabase
        .from("employees")
        .select(employeeColumns)
        .order("employee_id", { ascending: true });

      if (!mounted) return;
      if (queryError) {
        setError("Could not load employee information. Please try again.");
        setEmployees([]);
      } else {
        setError(null);
        setEmployees(data || []);
      }
      setLoading(false);
    }

    loadEmployees();
    return () => { mounted = false; };
  }, []);

  const departments = useMemo(
    () => [...new Set(employees.map((employee) => employee.department).filter(Boolean))].sort(),
    [employees]
  );

  const statuses = useMemo(
    () => [...new Set(employees.map((employee) => employee.status).filter(Boolean))].sort(),
    [employees]
  );

  const filteredEmployees = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();
    return employees.filter((employee) => {
      const matchesSearch = !searchTerm || [
        getEmployeeName(employee),
        employee.employee_id,
        employee.email,
      ].some((value) => value?.toLowerCase().includes(searchTerm));
      const matchesDepartment = department === "all" || employee.department === department;
      const matchesStatus = status === "all" || employee.status === status;
      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [department, employees, search, status]);

  return (
    <div className="employee-info-page animate-fade-in">
      <div className="employee-info-heading">
        <div>
          <p className="employee-info-eyebrow">People directory</p>
          <h2>Employee Information</h2>
          <p className="employee-info-subtitle">Browse your organization&apos;s employee records.</p>
        </div>
        <div className="employee-count-badge">
          <IconUser size={18} />
          <strong>{employees.length}</strong>
          <span>{employees.length === 1 ? "employee" : "employees"}</span>
        </div>
      </div>

      <div className="employee-info-card hrms-card">
        <div className="employee-toolbar">
          <label className="employee-search">
            <IconSearch size={18} />
            <span className="sr-only">Search employees</span>
            <input
              type="search"
              placeholder="Search by name, ID, or email"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <div className="employee-filters">
            <label>
              <span>Department</span>
              <select value={department} onChange={(event) => setDepartment(event.target.value)} disabled={!departments.length}>
                <option value="all">All departments</option>
                {departments.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
            <label>
              <span>Status</span>
              <select value={status} onChange={(event) => setStatus(event.target.value)} disabled={!statuses.length}>
                <option value="all">All statuses</option>
                {statuses.map((value) => <option key={value} value={value}>{formatLabel(value)}</option>)}
              </select>
            </label>
          </div>
        </div>

        {error ? (
          <div className="employee-state employee-error-state">
            <IconAlertCircle size={32} />
            <strong>{error}</strong>
            <span>Check your connection and refresh the page.</span>
          </div>
        ) : loading ? (
          <div className="employee-table-wrap">
            <table className="employee-table">
              <tbody>{Array.from({ length: 5 }, (_, index) => <EmployeeSkeleton key={index} />)}</tbody>
            </table>
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="employee-state">
            <IconBuilding size={32} />
            <strong>{employees.length ? "No matching employees" : "No employee records yet"}</strong>
            <span>{employees.length ? "Try adjusting your search or filters." : "Employee records will appear here once they are added."}</span>
          </div>
        ) : (
          <div className="employee-table-wrap">
            <table className="employee-table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Job Title</th>
                  <th>Role</th>
                  <th>Employment Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr key={employee.user_id || employee.employee_id}>
                    <td className="employee-id-cell">{employee.employee_id}</td>
                    <td className="employee-name-cell">{getEmployeeName(employee)}</td>
                    <td>{employee.email}</td>
                    <td>{employee.department || "—"}</td>
                    <td>{employee.job_title || "—"}</td>
                    <td><Badge status={employee.role || "employee"} size="sm" dot={false} /></td>
                    <td><Badge status={employee.status || "active"} size="sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{employeeInfoStyles}</style>
    </div>
  );
}

const employeeInfoStyles = `
  .employee-info-page { display: flex; flex-direction: column; gap: 24px; }
  .employee-info-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 20px; }
  .employee-info-eyebrow { color: var(--primary); font-size: .72rem; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; margin-bottom: 4px; }
  .employee-info-heading h2 { color: var(--text-main); font-size: 1.55rem; margin: 0; }
  .employee-info-subtitle { color: var(--text-muted); font-size: .88rem; margin-top: 4px; }
  .employee-count-badge { display: flex; align-items: center; gap: 7px; color: var(--primary); background: var(--primary-light); border: 1px solid #c7d2fe; border-radius: var(--radius-md); padding: 10px 14px; white-space: nowrap; }
  .employee-count-badge span { color: var(--text-muted); font-size: .8rem; }
  .employee-toolbar { display: flex; justify-content: space-between; gap: 16px; margin-bottom: 24px; }
  .employee-search { display: flex; align-items: center; gap: 10px; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); color: var(--text-muted); padding: 0 13px; min-width: min(100%, 360px); background: var(--bg-surface); }
  .employee-search:focus-within { border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-glow); }
  .employee-search input { border: 0; outline: 0; padding: 11px 0; width: 100%; color: var(--text-main); font: inherit; background: transparent; }
  .employee-filters { display: flex; gap: 12px; }
  .employee-filters label { display: flex; align-items: center; gap: 8px; color: var(--text-muted); font-size: .78rem; font-weight: 600; }
  .employee-filters select { border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); background: var(--bg-surface); color: var(--text-main); padding: 9px 30px 9px 10px; font: inherit; font-size: .8rem; }
  .employee-table-wrap { overflow-x: auto; }
  .employee-table { border-collapse: collapse; min-width: 850px; width: 100%; text-align: left; }
  .employee-table th { color: var(--text-subtle); font-size: .7rem; font-weight: 800; letter-spacing: .05em; padding: 0 16px 12px; text-transform: uppercase; white-space: nowrap; }
  .employee-table td { border-top: 1px solid var(--border-card); color: var(--text-muted); font-size: .82rem; padding: 16px; white-space: nowrap; }
  .employee-table tbody tr:hover { background: var(--bg-surface-subtle); }
  .employee-table .employee-id-cell, .employee-table .employee-name-cell { color: var(--text-main); font-weight: 700; }
  .employee-state { align-items: center; color: var(--text-muted); display: flex; flex-direction: column; gap: 8px; justify-content: center; min-height: 260px; text-align: center; }
  .employee-state svg { color: var(--primary); }
  .employee-state strong { color: var(--text-main); font-size: .95rem; }
  .employee-state span { font-size: .82rem; }
  .employee-error-state { color: var(--danger); }
  .employee-error-state svg { color: var(--danger); }
  .employee-skeleton { animation: employee-skeleton-pulse 1.3s ease-in-out infinite; background: var(--bg-surface-subtle); border-radius: 5px; display: block; height: 14px; width: 82%; }
  @keyframes employee-skeleton-pulse { 50% { opacity: .45; } }
  .sr-only { height: 1px; margin: -1px; overflow: hidden; position: absolute; width: 1px; clip: rect(0, 0, 0, 0); }
  @media (max-width: 760px) {
    .employee-info-heading, .employee-toolbar { align-items: stretch; flex-direction: column; }
    .employee-count-badge { align-self: flex-start; }
    .employee-search { min-width: 0; }
    .employee-filters { flex-wrap: wrap; }
    .employee-filters label { flex: 1 1 180px; justify-content: space-between; }
  }
`;