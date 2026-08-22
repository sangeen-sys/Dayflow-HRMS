const supabase = require("../config/supabase");

/**
 * Phase 2: GET /api/payroll/me
 * Retrieves current employee's latest payroll details
 */
const getMyPayroll = async (req, res) => {
  try {
    const employeeId = req.employee.id;

    const { data: payrolls, error } = await supabase
      .from("payroll")
      .select("*")
      .eq("employee_id", employeeId)
      .order("effective_from", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(1);

    if (error) {
      return res.status(500).json({ error: "Failed to fetch payroll details", details: error.message });
    }

    const payroll = payrolls && payrolls.length > 0 ? payrolls[0] : null;

    const response = {
      employee: {
        id: req.employee.id,
        employee_id: req.employee.employee_id,
        first_name: req.employee.first_name,
        last_name: req.employee.last_name,
        email: req.employee.email,
        department: req.employee.department,
        job_title: req.employee.job_title,
        role: req.employee.role,
      },
      payroll: payroll || {
        employee_id: employeeId,
        basic_salary: 0,
        allowances: 0,
        deductions: 0,
        net_salary: 0,
        effective_from: req.employee.joining_date || new Date().toISOString().split("T")[0],
        is_default: true,
      },
    };

    return res.json(response);
  } catch (err) {
    return res.status(500).json({ error: "Server error fetching payroll", details: err.message });
  }
};

/**
 * Phase 3: GET /api/payroll/all (HR / Admin ONLY)
 * Retrieves all employees with their latest payroll details
 */
const getAllPayrolls = async (req, res) => {
  try {
    const { data: employees, error: empError } = await supabase
      .from("employees")
      .select("id, employee_id, email, first_name, last_name, department, job_title, status, joining_date, role")
      .order("created_at", { ascending: false });

    if (empError) {
      return res.status(500).json({ error: "Failed to fetch employees", details: empError.message });
    }

    const { data: payrolls, error: payError } = await supabase
      .from("payroll")
      .select("*")
      .order("effective_from", { ascending: false })
      .order("created_at", { ascending: false });

    if (payError) {
      return res.status(500).json({ error: "Failed to fetch payroll records", details: payError.message });
    }

    // Map each employee to their latest payroll record
    const payrollMap = new Map();
    payrolls?.forEach((p) => {
      if (!payrollMap.has(p.employee_id)) {
        payrollMap.set(p.employee_id, p);
      }
    });

    const result = employees.map((emp) => {
      const payroll = payrollMap.get(emp.id);
      return {
        employee: emp,
        payroll: payroll || {
          employee_id: emp.id,
          basic_salary: 0,
          allowances: 0,
          deductions: 0,
          net_salary: 0,
          effective_from: emp.joining_date || new Date().toISOString().split("T")[0],
          is_default: true,
        },
      };
    });

    return res.json(result);
  } catch (err) {
    return res.status(500).json({ error: "Server error fetching all payrolls", details: err.message });
  }
};

/**
 * Phase 3: GET /api/payroll/employee/:id (HR / Admin ONLY)
 * Retrieves payroll details for a specific employee
 */
const getPayrollByEmployeeId = async (req, res) => {
  try {
    const targetEmployeeId = req.params.id;

    const { data: employee, error: empError } = await supabase
      .from("employees")
      .select("id, employee_id, email, first_name, last_name, department, job_title, status, joining_date, role")
      .eq("id", targetEmployeeId)
      .maybeSingle();

    if (empError || !employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    const { data: payrolls, error: payError } = await supabase
      .from("payroll")
      .select("*")
      .eq("employee_id", targetEmployeeId)
      .order("effective_from", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(1);

    if (payError) {
      return res.status(500).json({ error: "Failed to fetch payroll record", details: payError.message });
    }

    const payroll = payrolls && payrolls.length > 0 ? payrolls[0] : null;

    return res.json({
      employee,
      payroll: payroll || {
        employee_id: targetEmployeeId,
        basic_salary: 0,
        allowances: 0,
        deductions: 0,
        net_salary: 0,
        effective_from: employee.joining_date || new Date().toISOString().split("T")[0],
        is_default: true,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: "Server error fetching employee payroll", details: err.message });
  }
};

/**
 * Phase 4: PUT /api/payroll/employee/:id (HR / Admin ONLY)
 * Updates or creates individual employee payroll structure.
 * Authoritative Backend Net Salary Calculation: net_salary = basic_salary + allowances - deductions
 */
const updatePayroll = async (req, res) => {
  try {
    const targetEmployeeId = req.params.id;
    const { basic_salary, allowances, deductions, effective_from } = req.body;

    const { data: employee, error: empError } = await supabase
      .from("employees")
      .select("id, first_name, last_name")
      .eq("id", targetEmployeeId)
      .maybeSingle();

    if (empError || !employee) {
      return res.status(404).json({ error: "Target employee not found" });
    }

    const basic = Math.max(0, parseFloat(basic_salary) || 0);
    const allow = Math.max(0, parseFloat(allowances) || 0);
    const ded = Math.max(0, parseFloat(deductions) || 0);
    const net_salary = Math.max(0, basic + allow - ded);

    const effectiveDate = effective_from || new Date().toISOString().split("T")[0];

    // Get the latest payroll for this employee, if any
    const { data: existingPayrolls } = await supabase
      .from("payroll")
      .select("id")
      .eq("employee_id", targetEmployeeId)
      .order("effective_from", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(1);

    const existingPayroll = existingPayrolls && existingPayrolls.length > 0 ? existingPayrolls[0] : null;

    let resultPayroll;

    if (existingPayroll) {
      const { data, error } = await supabase
        .from("payroll")
        .update({
          basic_salary: basic,
          allowances: allow,
          deductions: ded,
          net_salary: net_salary,
          effective_from: effectiveDate,
          updated_by: req.employee.id,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingPayroll.id)
        .select()
        .single();

      if (error) {
        return res.status(500).json({ error: "Failed to update payroll", details: error.message });
      }
      resultPayroll = data;
    } else {
      const { data, error } = await supabase
        .from("payroll")
        .insert({
          employee_id: targetEmployeeId,
          basic_salary: basic,
          allowances: allow,
          deductions: ded,
          net_salary: net_salary,
          effective_from: effectiveDate,
          updated_by: req.employee.id,
        })
        .select()
        .single();

      if (error) {
        return res.status(500).json({ error: "Failed to create payroll", details: error.message });
      }
      resultPayroll = data;
    }

    return res.json({
      message: "Payroll updated successfully",
      payroll: resultPayroll,
    });
  } catch (err) {
    return res.status(500).json({ error: "Server error updating payroll", details: err.message });
  }
};

/**
 * Phase 7: GET /api/payroll/summary (HR / Admin ONLY)
 * Returns aggregate metrics for HR/Admin dashboard
 */
const getPayrollSummary = async (req, res) => {
  try {
    const { data: payrolls, error: payError } = await supabase
      .from("payroll")
      .select("*")
      .order("effective_from", { ascending: false });

    if (payError) {
      return res.status(500).json({ error: "Failed to fetch payroll summary", details: payError.message });
    }

    const { count: totalEmployees } = await supabase
      .from("employees")
      .select("id", { count: "exact", head: true });

    // Latest payroll per employee for summary statistics
    const latestPayrollMap = new Map();
    payrolls?.forEach((p) => {
      if (!latestPayrollMap.has(p.employee_id)) {
        latestPayrollMap.set(p.employee_id, p);
      }
    });

    let totalPayout = 0;
    let totalBasic = 0;
    let totalAllowances = 0;
    let totalDeductions = 0;

    latestPayrollMap.forEach((p) => {
      totalPayout += Number(p.net_salary || 0);
      totalBasic += Number(p.basic_salary || 0);
      totalAllowances += Number(p.allowances || 0);
      totalDeductions += Number(p.deductions || 0);
    });

    const configuredCount = latestPayrollMap.size;
    const avgSalary = configuredCount > 0 ? (totalPayout / configuredCount).toFixed(2) : 0;

    return res.json({
      total_payout: totalPayout.toFixed(2),
      total_basic: totalBasic.toFixed(2),
      total_allowances: totalAllowances.toFixed(2),
      total_deductions: totalDeductions.toFixed(2),
      average_salary: avgSalary,
      total_employees: totalEmployees || 0,
      configured_payrolls: configuredCount,
    });
  } catch (err) {
    return res.status(500).json({ error: "Server error generating summary stats", details: err.message });
  }
};

module.exports = {
  getMyPayroll,
  getAllPayrolls,
  getPayrollByEmployeeId,
  updatePayroll,
  getPayrollSummary,
};
