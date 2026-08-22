const express = require("express");
const requireAuth = require("../middleware/auth");
const { requireRole } = require("../middleware/auth");
const supabase = require("../config/supabase");

const router = express.Router();

// Apply authentication to all leave routes
router.use(requireAuth);

/**
 * Helper to calculate day count between two ISO date strings (inclusive)
 */
function calculateDays(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
}

/**
 * GET /api/leaves/me
 * Returns the current authenticated employee's leave balance & request history
 */
router.get("/me", async (req, res) => {
  try {
    const employeeId = req.employee.id;

    const { data: records, error } = await supabase
      .from("leave_requests")
      .select("*")
      .eq("employee_id", employeeId)
      .order("created_at", { ascending: false });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    const leaveList = records || [];

    // Calculate balances (24 Paid Time Off, 7 Sick Time Off default allocations)
    const TOTAL_PAID = 24;
    const TOTAL_SICK = 7;

    let usedPaid = 0;
    let usedSick = 0;
    let pendingCount = 0;

    leaveList.forEach((reqItem) => {
      const days = calculateDays(reqItem.start_date, reqItem.end_date);
      if (reqItem.status === "approved") {
        if (reqItem.leave_type === "paid") usedPaid += days;
        if (reqItem.leave_type === "sick") usedSick += days;
      } else if (reqItem.status === "pending") {
        pendingCount++;
      }
    });

    const paidAvailable = Math.max(0, TOTAL_PAID - usedPaid);
    const sickAvailable = Math.max(0, TOTAL_SICK - usedSick);

    return res.json({
      employee: {
        id: req.employee.id,
        employee_id: req.employee.employee_id,
        name: `${req.employee.first_name} ${req.employee.last_name}`,
        role: req.employee.role,
      },
      balances: {
        paid: {
          allocated: TOTAL_PAID,
          used: usedPaid,
          available: paidAvailable,
        },
        sick: {
          allocated: TOTAL_SICK,
          used: usedSick,
          available: sickAvailable,
        },
        pending_requests: pendingCount,
      },
      leaves: leaveList,
    });
  } catch (error) {
    console.error("Leave /me error:", error);
    return res.status(500).json({
      error: "Failed to fetch leave records",
      details: error.message,
    });
  }
});

/**
 * POST /api/leaves/request
 * Submits a new leave request for the authenticated employee
 */
router.post("/request", async (req, res) => {
  try {
    const employeeId = req.employee.id;
    const { leave_type, start_date, end_date, remarks } = req.body;

    if (!leave_type || !start_date || !end_date) {
      return res.status(400).json({
        error: "leave_type, start_date, and end_date are required fields.",
      });
    }

    if (new Date(end_date) < new Date(start_date)) {
      return res.status(400).json({
        error: "End date cannot be earlier than start date.",
      });
    }

    const { data: newLeave, error: insertError } = await supabase
      .from("leave_requests")
      .insert({
        employee_id: employeeId,
        leave_type,
        start_date,
        end_date,
        remarks: remarks || null,
        status: "pending",
      })
      .select()
      .single();

    if (insertError) {
      return res.status(500).json({ error: insertError.message });
    }

    return res.status(201).json({
      message: "Leave request submitted successfully",
      leave: newLeave,
    });
  } catch (error) {
    console.error("Submit leave request error:", error);
    return res.status(500).json({
      error: "Failed to submit leave request",
      details: error.message,
    });
  }
});

/**
 * GET /api/leaves/all (HR / Admin only)
 * Fetches all employee leave requests with employee details
 */
router.get("/all", requireRole(["hr", "admin"]), async (req, res) => {
  try {
    const { status, type } = req.query;

    let query = supabase
      .from("leave_requests")
      .select(`
        id,
        leave_type,
        start_date,
        end_date,
        remarks,
        status,
        reviewer_comment,
        created_at,
        updated_at,
        employees!leave_requests_employee_id_fkey (
          id,
          employee_id,
          first_name,
          last_name,
          email,
          department,
          job_title
        )
      `)
      .order("created_at", { ascending: false });

    if (status && status !== "all") {
      query = query.eq("status", status);
    }
    if (type && type !== "all") {
      query = query.eq("leave_type", type);
    }

    const { data, error } = await query;

    if (error) {
      // Fallback in case foreign key alias differs
      const { data: fallbackData, error: fallbackError } = await supabase
        .from("leave_requests")
        .select(`
          id,
          employee_id,
          leave_type,
          start_date,
          end_date,
          remarks,
          status,
          reviewer_comment,
          created_at,
          updated_at
        `)
        .order("created_at", { ascending: false });

      if (fallbackError) {
        return res.status(500).json({ error: fallbackError.message });
      }

      // Fetch employees to merge
      const { data: allEmployees } = await supabase
        .from("employees")
        .select("id, employee_id, first_name, last_name, email, department, job_title");

      const empMap = {};
      (allEmployees || []).forEach((emp) => {
        empMap[emp.id] = emp;
      });

      const merged = (fallbackData || []).map((lr) => ({
        ...lr,
        employees: empMap[lr.employee_id] || null,
      }));

      return res.json(merged);
    }

    return res.json(data || []);
  } catch (error) {
    console.error("Admin leave all error:", error);
    return res.status(500).json({
      error: "Failed to fetch all leave requests",
      details: error.message,
    });
  }
});

/**
 * PATCH /api/leaves/:id/status (HR / Admin only)
 * Approve or reject a leave request
 */
router.patch("/:id/status", requireRole(["hr", "admin"]), async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reviewer_comment } = req.body;
    const reviewerId = req.employee.id;

    if (!["approved", "rejected", "pending"].includes(status)) {
      return res.status(400).json({
        error: "Status must be 'approved', 'rejected', or 'pending'",
      });
    }

    // Fetch existing leave to prevent self-approval
    const { data: targetLeave, error: findError } = await supabase
      .from("leave_requests")
      .select("id, employee_id")
      .eq("id", id)
      .single();

    if (findError || !targetLeave) {
      return res.status(404).json({ error: "Leave request not found" });
    }

    if (targetLeave.employee_id === reviewerId) {
      return res.status(403).json({
        error: "Conflict of Interest: You cannot approve or reject your own leave request. It must be reviewed by another administrator.",
      });
    }

    const { data: updated, error: updateError } = await supabase
      .from("leave_requests")
      .update({
        status,
        reviewed_by: reviewerId,
        reviewer_comment: reviewer_comment || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();


    if (updateError) {
      return res.status(500).json({ error: updateError.message });
    }

    return res.json({
      message: `Leave request ${status} successfully`,
      leave: updated,
    });
  } catch (error) {
    console.error("Update leave status error:", error);
    return res.status(500).json({
      error: "Failed to update leave status",
      details: error.message,
    });
  }
});

module.exports = router;
