const supabase = require("../config/supabase");

/**
 * Helper function to resolve employee profile.
 * Resolution Priority:
 * 1. Authenticated user's auth UUID: req.user.id -> matches employees.user_id
 * 2. Explicit route param / query param: identifier -> matches employee_id or UUID
 * 3. Default demo fallback: 'EMP001' (active development demo employee)
 */
async function resolveEmployee(req) {
  // 1. Check if authenticated user object exists (e.g. from Supabase Auth middleware)
  if (req.user && req.user.id) {
    const { data, error } = await supabase
      .from("employees")
      .select("*")
      .eq("user_id", req.user.id)
      .maybeSingle();

    if (error) throw error;
    if (data) return data;
  }

  // 2. Check identifier from path param or query string
  const identifier = req.params.identifier || req.query.employee_id || req.query.id;
  if (identifier) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
    if (isUuid) {
      const { data, error } = await supabase
        .from("employees")
        .select("*")
        .or(`id.eq.${identifier},user_id.eq.${identifier}`)
        .maybeSingle();

      if (error) throw error;
      if (data) return data;
    } else {
      const { data, error } = await supabase
        .from("employees")
        .select("*")
        .eq("employee_id", identifier)
        .maybeSingle();

      if (error) throw error;
      if (data) return data;
    }
  }

  // 3. Fallback to default demo employee EMP001
  const { data, error } = await supabase
    .from("employees")
    .select("*")
    .eq("employee_id", "EMP001")
    .maybeSingle();

  if (error) throw error;
  return data;
}

/**
 * GET /api/employees/profile
 * GET /api/employees/profile/:identifier
 */
async function getProfile(req, res) {
  try {
    const employee = await resolveEmployee(req);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    console.error("Error in getProfile:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to retrieve employee profile",
    });
  }
}

/**
 * GET /api/employees/dashboard
 * GET /api/employees/dashboard/:identifier
 * Returns aggregated employee overview, attendance summary, leave status, and payroll stats.
 */
async function getDashboardData(req, res) {
  try {
    const employee = await resolveEmployee(req);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const employeeUuid = employee.id;

    // 1. Fetch attendance records for this employee
    const { data: attendanceRecords, error: attError } = await supabase
      .from("attendance")
      .select("*")
      .eq("employee_id", employeeUuid)
      .order("date", { ascending: false });

    if (attError) throw attError;

    // Calculate attendance metrics
    const totalDays = attendanceRecords ? attendanceRecords.length : 0;
    const presentDays = (attendanceRecords || []).filter((r) => r.status === "present").length;
    const halfDays = (attendanceRecords || []).filter((r) => r.status === "half_day").length;
    const leaveDays = (attendanceRecords || []).filter((r) => r.status === "leave").length;
    const absentDays = (attendanceRecords || []).filter((r) => r.status === "absent").length;

    const effectivePresentDays = presentDays + halfDays * 0.5;
    const attendancePercentage =
      totalDays > 0 ? Math.round((effectivePresentDays / totalDays) * 1000) / 10 : 0;

    const totalHoursWorked = (attendanceRecords || []).reduce((acc, curr) => {
      return acc + (Number(curr.total_hours) || 0);
    }, 0);

    const attendanceSummary = {
      total_days: totalDays,
      present_days: presentDays,
      half_days: halfDays,
      leave_days: leaveDays,
      absent_days: absentDays,
      effective_present_days: effectivePresentDays,
      attendance_percentage: attendancePercentage,
      total_hours_worked: Math.round(totalHoursWorked * 100) / 100,
    };

    // 2. Fetch leave requests for this employee
    const { data: leaveRecords, error: leaveError } = await supabase
      .from("leave_requests")
      .select("*")
      .eq("employee_id", employeeUuid)
      .order("start_date", { ascending: false });

    if (leaveError) throw leaveError;

    const approvedLeaves = (leaveRecords || []).filter((l) => l.status === "approved").length;
    const pendingLeaves = (leaveRecords || []).filter((l) => l.status === "pending").length;
    const rejectedLeaves = (leaveRecords || []).filter((l) => l.status === "rejected").length;

    const leaveSummary = {
      total_requests: leaveRecords ? leaveRecords.length : 0,
      approved: approvedLeaves,
      pending: pendingLeaves,
      rejected: rejectedLeaves,
    };

    // 3. Fetch payroll history (ordered by effective_from ASC)
    const { data: payrollRecords, error: payrollError } = await supabase
      .from("payroll")
      .select("*")
      .eq("employee_id", employeeUuid)
      .order("effective_from", { ascending: true });

    if (payrollError) throw payrollError;

    const currentPayroll =
      payrollRecords && payrollRecords.length > 0
        ? payrollRecords[payrollRecords.length - 1]
        : null;

    return res.status(200).json({
      success: true,
      data: {
        employee,
        attendance: {
          summary: attendanceSummary,
          recent_records: (attendanceRecords || []).slice(0, 7),
          all_records: attendanceRecords || [],
        },
        leave: {
          summary: leaveSummary,
          recent_requests: leaveRecords || [],
        },
        payroll: {
          current: currentPayroll,
          history: payrollRecords || [],
        },
      },
    });
  } catch (error) {
    console.error("Error in getDashboardData:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to retrieve dashboard data",
    });
  }
}

/**
 * GET /api/employees/payroll
 * GET /api/employees/payroll/:identifier
 * Returns full payroll history ordered by effective_from ASC.
 */
async function getPayrollHistory(req, res) {
  try {
    const employee = await resolveEmployee(req);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const { data: payrollRecords, error } = await supabase
      .from("payroll")
      .select("*")
      .eq("employee_id", employee.id)
      .order("effective_from", { ascending: true });

    if (error) throw error;

    const current =
      payrollRecords && payrollRecords.length > 0
        ? payrollRecords[payrollRecords.length - 1]
        : null;

    return res.status(200).json({
      success: true,
      data: {
        employee: {
          id: employee.id,
          employee_id: employee.employee_id,
          name: `${employee.first_name} ${employee.last_name}`,
          department: employee.department,
          job_title: employee.job_title,
          joining_date: employee.joining_date,
        },
        current,
        history: payrollRecords || [],
      },
    });
  } catch (error) {
    console.error("Error in getPayrollHistory:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to retrieve payroll history",
    });
  }
}

/**
 * GET /api/employees/attendance
 * GET /api/employees/attendance/:identifier
 */
async function getAttendance(req, res) {
  try {
    const employee = await resolveEmployee(req);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const { data: records, error } = await supabase
      .from("attendance")
      .select("*")
      .eq("employee_id", employee.id)
      .order("date", { ascending: false });

    if (error) throw error;

    return res.status(200).json({
      success: true,
      data: {
        employee_id: employee.employee_id,
        records: records || [],
      },
    });
  } catch (error) {
    console.error("Error in getAttendance:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to retrieve attendance records",
    });
  }
}

/**
 * GET /api/employees/leaves
 * GET /api/employees/leaves/:identifier
 */
async function getLeaveRequests(req, res) {
  try {
    const employee = await resolveEmployee(req);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const { data: requests, error } = await supabase
      .from("leave_requests")
      .select("*")
      .eq("employee_id", employee.id)
      .order("start_date", { ascending: false });

    if (error) throw error;

    return res.status(200).json({
      success: true,
      data: {
        employee_id: employee.employee_id,
        requests: requests || [],
      },
    });
  } catch (error) {
    console.error("Error in getLeaveRequests:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to retrieve leave requests",
    });
  }
}

module.exports = {
  getProfile,
  getDashboardData,
  getPayrollHistory,
  getAttendance,
  getLeaveRequests,
};
