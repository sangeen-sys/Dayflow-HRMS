const supabase = require("../config/supabase");

// Fallback demo data for development when local backend/.env is not configured
const DEMO_EMPLOYEE = {
  id: "00000000-0000-0000-0000-000000000001",
  user_id: "586d4e4a-ec20-476d-816b-418da7c3a92c",
  employee_id: "EMP001",
  email: "employee@dayflow.test",
  first_name: "Sangeen",
  last_name: "Singh",
  phone: "+91 9000000001",
  address: "India",
  date_of_birth: "2005-05-15",
  gender: "Male",
  department: "Engineering",
  job_title: "Software Developer",
  joining_date: "2026-04-01",
  role: "employee",
  status: "active",
};

const DEMO_ATTENDANCE = [
  { date: "2026-08-19", status: "present", check_in: "2026-08-19 09:00:00+05:30", check_out: "2026-08-19 18:00:00+05:30", total_hours: 9.0 },
  { date: "2026-08-18", status: "half_day", check_in: "2026-08-18 13:30:00+05:30", check_out: "2026-08-18 18:00:00+05:30", total_hours: 4.5 },
  { date: "2026-08-17", status: "present", check_in: "2026-08-17 09:05:00+05:30", check_out: "2026-08-17 17:35:00+05:30", total_hours: 8.5 },
  { date: "2026-08-14", status: "present", check_in: "2026-08-14 09:00:00+05:30", check_out: "2026-08-14 18:00:00+05:30", total_hours: 9.0 },
  { date: "2026-08-13", status: "present", check_in: "2026-08-13 08:50:00+05:30", check_out: "2026-08-13 17:50:00+05:30", total_hours: 9.0 },
  { date: "2026-08-12", status: "absent", check_in: null, check_out: null, total_hours: 0.0 },
  { date: "2026-08-11", status: "present", check_in: "2026-08-11 09:15:00+05:30", check_out: "2026-08-11 18:15:00+05:30", total_hours: 9.0 },
  { date: "2026-08-10", status: "leave", check_in: null, check_out: null, total_hours: 0.0 },
  { date: "2026-08-07", status: "present", check_in: "2026-08-07 09:00:00+05:30", check_out: "2026-08-07 17:30:00+05:30", total_hours: 8.5 },
  { date: "2026-08-06", status: "present", check_in: "2026-08-06 09:10:00+05:30", check_out: "2026-08-06 18:10:00+05:30", total_hours: 9.0 },
  { date: "2026-08-05", status: "half_day", check_in: "2026-08-05 09:00:00+05:30", check_out: "2026-08-05 13:00:00+05:30", total_hours: 4.0 },
  { date: "2026-08-04", status: "present", check_in: "2026-08-04 08:55:00+05:30", check_out: "2026-08-04 17:55:00+05:30", total_hours: 9.0 },
  { date: "2026-08-03", status: "present", check_in: "2026-08-03 09:05:00+05:30", check_out: "2026-08-03 18:05:00+05:30", total_hours: 9.0 },
  { date: "2026-08-01", status: "present", check_in: "2026-08-01 09:00:00+05:30", check_out: "2026-08-01 17:30:00+05:30", total_hours: 8.5 },
];

const DEMO_LEAVES = [
  { leave_type: "sick", start_date: "2026-08-25", end_date: "2026-08-26", status: "pending", remarks: "Viral fever and medical consultation", reviewer_comment: null },
  { leave_type: "unpaid", start_date: "2026-08-20", end_date: "2026-08-20", status: "rejected", remarks: "Extended personal holiday travel", reviewer_comment: "Rejected due to critical release sprint on this date. Please reschedule." },
  { leave_type: "paid", start_date: "2026-08-10", end_date: "2026-08-10", status: "approved", remarks: "Personal family commitment", reviewer_comment: "Approved. Enjoy your time off." },
];

const DEMO_PAYROLL = [
  { effective_from: "2026-04-01", basic_salary: 50000.00, allowances: 12000.00, deductions: 4000.00, net_salary: 58000.00 },
  { effective_from: "2026-05-01", basic_salary: 50000.00, allowances: 12000.00, deductions: 4000.00, net_salary: 58000.00 },
  { effective_from: "2026-06-01", basic_salary: 50000.00, allowances: 12000.00, deductions: 4000.00, net_salary: 58000.00 },
  { effective_from: "2026-07-01", basic_salary: 50000.00, allowances: 12000.00, deductions: 4000.00, net_salary: 58000.00 },
  { effective_from: "2026-08-01", basic_salary: 55000.00, allowances: 13000.00, deductions: 4200.00, net_salary: 63800.00 },
];

const isSupabaseConfigured = Boolean(
  process.env.SUPABASE_URL &&
  (process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY)
);

/**
 * Helper function to resolve employee profile.
 * Priority:
 * 1. Authenticated user's auth UUID: req.user.id -> matches employees.user_id
 * 2. Explicit route param / query param: identifier -> matches employee_id or UUID
 * 3. Default demo fallback: 'EMP001'
 */
async function resolveEmployee(req) {
  if (!isSupabaseConfigured) {
    return DEMO_EMPLOYEE;
  }

  try {
    // 1. Check if authenticated user object exists
    if (req.user && req.user.id) {
      const { data, error } = await supabase
        .from("employees")
        .select("*")
        .eq("user_id", req.user.id)
        .maybeSingle();

      if (!error && data) return data;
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

        if (!error && data) return data;
      } else {
        const { data, error } = await supabase
          .from("employees")
          .select("*")
          .eq("employee_id", identifier)
          .maybeSingle();

        if (!error && data) return data;
      }
    }

    // 3. Fallback to default demo employee EMP001 in DB
    const { data, error } = await supabase
      .from("employees")
      .select("*")
      .eq("employee_id", "EMP001")
      .maybeSingle();

    if (!error && data) return data;
  } catch (err) {
    console.warn("Supabase query fallback:", err.message);
  }

  // Final fallback to memory demo data
  return DEMO_EMPLOYEE;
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
 * PUT /api/employees/:id
 * Update an employee's editable profile fields.
 * Production requires a valid bearer token; local development can use an email or ID.
 */
async function updateEmployee(req, res) {
  try {
    const body = req.body || {};
    const authorization = req.headers.authorization || "";
    const accessToken = authorization.startsWith("Bearer ")
      ? authorization.slice(7)
      : null;
    const authenticationRequired = process.env.NODE_ENV === "production" && process.env.ALLOW_DEV_PROFILE_UPDATES !== "true";
    let authenticatedUser = null;

    if (accessToken) {
      const { data: userData, error: userError } = await supabase.auth.getUser(accessToken);
      if (!userError && userData?.user) {
        authenticatedUser = userData.user;
      } else if (authenticationRequired) {
        return res.status(401).json({ success: false, message: "Invalid authentication" });
      }
    } else if (authenticationRequired) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const allowedFields = [
      "phone",
      "address",
      "first_name",
      "last_name",
      "date_of_birth",
      "gender",
      "department",
      "job_title",
    ];
    const updates = Object.fromEntries(
      allowedFields
        .filter((field) => Object.prototype.hasOwnProperty.call(req.body, field))
        .map((field) => [field, req.body[field] || null])
    );

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: "No editable profile fields provided" });
    }

    const identifier = body.email || req.params.id;
    if (!identifier) {
      return res.status(400).json({ success: false, message: "Employee email or ID is required" });
    }

    if (authenticatedUser && req.params.id !== authenticatedUser.id && body.email !== authenticatedUser.email) {
      return res.status(403).json({ success: false, message: "You can only update your own profile" });
    }

    updates.updated_at = new Date().toISOString();
    let updateQuery = supabase.from("employees").update(updates);
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
    if (body.email) {
      updateQuery = updateQuery.eq("email", body.email);
    } else if (isUuid) {
      updateQuery = updateQuery.or(`id.eq.${identifier},user_id.eq.${identifier}`);
    } else {
      updateQuery = updateQuery.eq("employee_id", identifier);
    }

    const { data: employee, error: updateError } = await updateQuery
      .select("user_id, employee_id, email, role, first_name, last_name, phone, address, date_of_birth, gender, department, job_title, joining_date, status")
      .limit(1)
      .maybeSingle();

    if (updateError) {
      return res.status(400).json({ success: false, message: updateError.message });
    }
    if (!employee) {
      return res.status(404).json({ success: false, message: "Employee profile not found" });
    }

    return res.status(200).json({ success: true, data: employee });
  } catch (error) {
    console.error("Error in updateEmployee:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update employee profile",
    });
  }
}

/**
 * GET /api/employees/dashboard
 * GET /api/employees/dashboard/:identifier
 */
async function getDashboardData(req, res) {
  try {
    const employee = await resolveEmployee(req);
    const employeeUuid = employee.id;

    let attendanceRecords = DEMO_ATTENDANCE;
    let leaveRecords = DEMO_LEAVES;
    let payrollRecords = DEMO_PAYROLL;

    if (isSupabaseConfigured) {
      try {
        const { data: attData, error: attError } = await supabase
          .from("attendance")
          .select("*")
          .eq("employee_id", employeeUuid)
          .order("date", { ascending: false });

        if (!attError && attData && attData.length > 0) {
          attendanceRecords = attData;
        }

        const { data: lData, error: lError } = await supabase
          .from("leave_requests")
          .select("*")
          .eq("employee_id", employeeUuid)
          .order("start_date", { ascending: false });

        if (!lError && lData && lData.length > 0) {
          leaveRecords = lData;
        }

        const { data: pData, error: pError } = await supabase
          .from("payroll")
          .select("*")
          .eq("employee_id", employeeUuid)
          .order("effective_from", { ascending: true });

        if (!pError && pData && pData.length > 0) {
          payrollRecords = pData;
        }
      } catch (dbErr) {
        console.warn("Using demo dataset fallback for dashboard:", dbErr.message);
      }
    }

    // Attendance calculations
    const totalDays = attendanceRecords.length;
    const presentDays = attendanceRecords.filter((r) => r.status === "present").length;
    const halfDays = attendanceRecords.filter((r) => r.status === "half_day").length;
    const leaveDays = attendanceRecords.filter((r) => r.status === "leave").length;
    const absentDays = attendanceRecords.filter((r) => r.status === "absent").length;

    const effectivePresentDays = presentDays + halfDays * 0.5;
    const attendancePercentage =
      totalDays > 0 ? Math.round((effectivePresentDays / totalDays) * 1000) / 10 : 0;

    const totalHoursWorked = attendanceRecords.reduce((acc, curr) => {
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

    // Leave calculations
    const approvedLeaves = leaveRecords.filter((l) => l.status === "approved").length;
    const pendingLeaves = leaveRecords.filter((l) => l.status === "pending").length;
    const rejectedLeaves = leaveRecords.filter((l) => l.status === "rejected").length;

    const leaveSummary = {
      total_requests: leaveRecords.length,
      approved: approvedLeaves,
      pending: pendingLeaves,
      rejected: rejectedLeaves,
    };

    const currentPayroll =
      payrollRecords.length > 0 ? payrollRecords[payrollRecords.length - 1] : null;

    return res.status(200).json({
      success: true,
      data: {
        employee,
        attendance: {
          summary: attendanceSummary,
          recent_records: attendanceRecords.slice(0, 7),
          all_records: attendanceRecords,
        },
        leave: {
          summary: leaveSummary,
          recent_requests: leaveRecords,
        },
        payroll: {
          current: currentPayroll,
          history: payrollRecords,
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
 */
async function getPayrollHistory(req, res) {
  try {
    const employee = await resolveEmployee(req);
    let payrollRecords = DEMO_PAYROLL;

    try {
      const { data, error } = await supabase
        .from("payroll")
        .select("*")
        .eq("employee_id", employee.id)
        .order("effective_from", { ascending: true });

      if (!error && data && data.length > 0) {
        payrollRecords = data;
      }
    } catch (err) {
      console.warn("Using demo payroll fallback");
    }

    const current = payrollRecords[payrollRecords.length - 1] || null;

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
        history: payrollRecords,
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
 */
async function getAttendance(req, res) {
  try {
    const employee = await resolveEmployee(req);
    let records = DEMO_ATTENDANCE;

    try {
      const { data, error } = await supabase
        .from("attendance")
        .select("*")
        .eq("employee_id", employee.id)
        .order("date", { ascending: false });

      if (!error && data && data.length > 0) {
        records = data;
      }
    } catch (err) {
      console.warn("Using demo attendance fallback");
    }

    return res.status(200).json({
      success: true,
      data: {
        employee_id: employee.employee_id,
        records,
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
 */
async function getLeaveRequests(req, res) {
  try {
    const employee = await resolveEmployee(req);
    let requests = DEMO_LEAVES;

    try {
      const { data, error } = await supabase
        .from("leave_requests")
        .select("*")
        .eq("employee_id", employee.id)
        .order("start_date", { ascending: false });

      if (!error && data && data.length > 0) {
        requests = data;
      }
    } catch (err) {
      console.warn("Using demo leaves fallback");
    }

    return res.status(200).json({
      success: true,
      data: {
        employee_id: employee.employee_id,
        requests,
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
  updateEmployee,
  getDashboardData,
  getPayrollHistory,
  getAttendance,
  getLeaveRequests,
};
