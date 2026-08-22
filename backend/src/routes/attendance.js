const express = require("express");
const requireAuth = require("../middleware/auth");
const { requireRole } = require("../middleware/auth");
const supabase = require("../config/supabase");
const createUserSupabaseClient = require("../config/supabaseUser");

const router = express.Router();

// Apply auth to all attendance routes
router.use(requireAuth);

/**
 * Helper to get current date in YYYY-MM-DD
 */
function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * GET /api/attendance/me
 * Retrieves attendance records and summary metrics for the authenticated employee
 */
router.get("/me", async (req, res) => {
  try {
    const employeeId = req.employee.id;
    const client = req.accessToken
      ? createUserSupabaseClient(req.accessToken)
      : supabase;

    const { data: records, error } = await client
      .from("attendance")
      .select("id, date, check_in, check_out, status, total_hours, created_at")
      .eq("employee_id", employeeId)
      .order("date", { ascending: false });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    const todayDate = getTodayDateString();
    const todayRecord = records?.find((r) => r.date === todayDate) || null;

    // Calculate metrics
    let presentDays = 0;
    let halfDays = 0;
    let leaveDays = 0;
    let totalHoursWorked = 0;

    records?.forEach((r) => {
      if (r.status === "present") presentDays++;
      else if (r.status === "half_day") halfDays++;
      else if (r.status === "leave") leaveDays++;

      if (r.total_hours) {
        totalHoursWorked += Number(r.total_hours);
      }
    });

    const totalLogged = (records || []).length;
    const attendancePercentage =
      totalLogged > 0
        ? Math.round(((presentDays + halfDays * 0.5) / totalLogged) * 1000) / 10
        : 100;

    res.set("Cache-Control", "no-store");
    return res.json({
      employee: {
        id: req.employee.id,
        employee_id: req.employee.employee_id,
        name: `${req.employee.first_name} ${req.employee.last_name}`,
        department: req.employee.department,
        role: req.employee.role,
      },
      today: todayRecord,
      summary: {
        total_days_logged: totalLogged,
        present_days: presentDays,
        half_days: halfDays,
        leave_days: leaveDays,
        total_hours_worked: Number(totalHoursWorked.toFixed(2)),
        average_daily_hours:
          presentDays + halfDays > 0
            ? Number((totalHoursWorked / (presentDays + halfDays)).toFixed(2))
            : 0,
        attendance_percentage: attendancePercentage,
      },
      attendance: records || [],
    });
  } catch (error) {
    console.error("Attendance /me error:", error);
    return res.status(500).json({
      error: "Failed to fetch attendance history",
      details: error.message,
    });
  }
});

/**
 * GET /api/attendance/today
 * Checks the status of today's attendance specifically
 */
router.get("/today", async (req, res) => {
  try {
    const employeeId = req.employee.id;
    const today = getTodayDateString();

    const client = req.accessToken
      ? createUserSupabaseClient(req.accessToken)
      : supabase;

    const { data: record, error } = await client
      .from("attendance")
      .select("*")
      .eq("employee_id", employeeId)
      .eq("date", today)
      .maybeSingle();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    let punchState = "not_checked_in";
    if (record) {
      if (record.check_in && !record.check_out) {
        punchState = "checked_in";
      } else if (record.check_out) {
        punchState = "checked_out";
      }
    }

    return res.json({
      date: today,
      punchState,
      record: record || null,
    });
  } catch (error) {
    console.error("Attendance /today error:", error);
    return res.status(500).json({
      error: "Failed to fetch today's attendance status",
      details: error.message,
    });
  }
});

/**
 * POST /api/attendance/check-in
 * Records check-in timestamp for today
 */
router.post("/check-in", async (req, res) => {
  try {
    const employeeId = req.employee.id;
    const today = getTodayDateString();

    const client = req.accessToken
      ? createUserSupabaseClient(req.accessToken)
      : supabase;

    // Check if attendance already exists for today
    const { data: existing, error: findError } = await client
      .from("attendance")
      .select("id, check_in, check_out, status")
      .eq("employee_id", employeeId)
      .eq("date", today)
      .maybeSingle();

    if (findError) {
      return res.status(500).json({ error: findError.message });
    }

    if (existing) {
      return res.status(409).json({
        error: "Attendance already exists for today",
        attendance: existing,
      });
    }

    const checkInTime = new Date().toISOString();

    const { data: newRecord, error: insertError } = await client
      .from("attendance")
      .insert({
        employee_id: employeeId,
        date: today,
        check_in: checkInTime,
        status: "present",
      })
      .select()
      .single();

    if (insertError) {
      return res.status(500).json({ error: insertError.message });
    }

    return res.status(201).json({
      message: "Check-in recorded successfully",
      attendance: newRecord,
    });
  } catch (error) {
    console.error("Attendance check-in error:", error);
    return res.status(500).json({
      error: "Failed to process check-in",
      details: error.message,
    });
  }
});

/**
 * POST /api/attendance/check-out
 * Records check-out timestamp and calculates total hours
 */
router.post("/check-out", async (req, res) => {
  try {
    const employeeId = req.employee.id;
    const today = getTodayDateString();

    const client = req.accessToken
      ? createUserSupabaseClient(req.accessToken)
      : supabase;

    // Find today's attendance record
    const { data: record, error: findError } = await client
      .from("attendance")
      .select("id, date, check_in, check_out, status")
      .eq("employee_id", employeeId)
      .eq("date", today)
      .maybeSingle();

    if (findError) {
      return res.status(500).json({ error: findError.message });
    }

    if (!record || !record.check_in) {
      return res.status(400).json({
        error: "No check-in record found for today. Please check in first.",
      });
    }

    if (record.check_out) {
      return res.status(409).json({
        error: "Employee has already checked out for today.",
        attendance: record,
      });
    }

    const checkOutTime = new Date();
    const checkInTime = new Date(record.check_in);

    // Calculate total hours
    const diffMs = checkOutTime.getTime() - checkInTime.getTime();
    const totalHours = Math.max(0, Number((diffMs / (1000 * 60 * 60)).toFixed(2)));

    // Status: if less than 4 hours, mark half_day, otherwise present
    let status = record.status || "present";
    if (totalHours < 4.0 && status === "present") {
      status = "half_day";
    }

    const { data: updatedRecord, error: updateError } = await client
      .from("attendance")
      .update({
        check_out: checkOutTime.toISOString(),
        total_hours: totalHours,
        status: status,
      })
      .eq("id", record.id)
      .select()
      .single();

    if (updateError) {
      return res.status(500).json({ error: updateError.message });
    }

    return res.json({
      message: "Check-out recorded successfully",
      attendance: updatedRecord,
    });
  } catch (error) {
    console.error("Attendance check-out error:", error);
    return res.status(500).json({
      error: "Failed to process check-out",
      details: error.message,
    });
  }
});

/**
 * GET /api/attendance/all (HR / Admin ONLY)
 * Retrieves attendance records across all employees
 */
router.get("/all", requireRole(["hr", "admin"]), async (req, res) => {
  try {
    const { date, month } = req.query;
    let query = supabase
      .from("attendance")
      .select(`
        id,
        date,
        check_in,
        check_out,
        status,
        total_hours,
        created_at,
        employees (
          id,
          employee_id,
          first_name,
          last_name,
          department,
          job_title,
          email
        )
      `)
      .order("date", { ascending: false });

    if (date) {
      query = query.eq("date", date);
    } else if (month) {
      // month format: YYYY-MM
      query = query.gte("date", `${month}-01`).lte("date", `${month}-31`);
    }

    const { data, error } = await query;

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.json(data || []);
  } catch (error) {
    console.error("Admin attendance error:", error);
    return res.status(500).json({
      error: "Failed to fetch all attendance records",
      details: error.message,
    });
  }
});

module.exports = router;