const express = require("express");
const requireAuth = require("../middleware/auth");
const createUserSupabaseClient = require("../config/supabaseUser");

const router = express.Router();


// Get current employee's attendance
router.get("/me", requireAuth, async (req, res) => {
    try {
        const supabase = createUserSupabaseClient(req.accessToken);

        const { data, error } = await supabase
            .from("attendance")
            .select(`
                id,
                date,
                check_in,
                check_out,
                status,
                total_hours
            `)
            .order("date", { ascending: false });

        if (error) {
            return res.status(500).json({
                error: error.message,
            });
        }

        res.set("Cache-Control", "no-store");

        res.json({
            attendance: data,
        });
    } catch (error) {
        console.error("Attendance error:", error);

        res.status(500).json({
            error: "Failed to fetch attendance",
        });
    }
});


// Employee check-in
router.post("/check-in", requireAuth, async (req, res) => {
    try {
        const supabase = createUserSupabaseClient(req.accessToken);

        // Get the logged-in employee's database ID
        const { data: employee, error: employeeError } = await supabase
            .from("employees")
            .select("id")
            .eq("user_id", req.user.id)
            .single();

        if (employeeError || !employee) {
            return res.status(404).json({
                error: "Employee profile not found",
            });
        }

        // Get today's date
        const today = new Date().toISOString().split("T")[0];

        // Check if attendance already exists today
        const { data: existingAttendance, error: existingError } =
            await supabase
                .from("attendance")
                .select("id, check_in, check_out, status")
                .eq("employee_id", employee.id)
                .eq("date", today)
                .maybeSingle();

        if (existingError) {
            return res.status(500).json({
                error: existingError.message,
            });
        }

        // Prevent duplicate check-in
        if (existingAttendance) {
            return res.status(409).json({
                error: "Attendance already exists for today",
                attendance: existingAttendance,
            });
        }

        // Create today's attendance record
        const { data: attendance, error: attendanceError } =
            await supabase
                .from("attendance")
                .insert({
                    employee_id: employee.id,
                    date: today,
                    check_in: new Date().toISOString(),
                    status: "present",
                })
                .select()
                .single();

        if (attendanceError) {
            return res.status(500).json({
                error: attendanceError.message,
            });
        }

        res.status(201).json({
            message: "Check-in successful",
            attendance,
        });
    } catch (error) {
        console.error("Check-in error:", error);

        res.status(500).json({
            error: "Failed to check in",
        });
    }
});
// Employee check-out
router.post("/check-out", requireAuth, async (req, res) => {
    try {
        const supabase = createUserSupabaseClient(req.accessToken);

        // Get the logged-in employee's ID
        const { data: employee, error: employeeError } = await supabase
            .from("employees")
            .select("id")
            .eq("user_id", req.user.id)
            .single();

        if (employeeError || !employee) {
            return res.status(404).json({
                error: "Employee profile not found",
            });
        }

        const today = new Date().toISOString().split("T")[0];

        // Find today's attendance
        const { data: attendance, error: attendanceError } =
            await supabase
                .from("attendance")
                .select("id, check_in, check_out, status")
                .eq("employee_id", employee.id)
                .eq("date", today)
                .maybeSingle();

        if (attendanceError) {
            return res.status(500).json({
                error: attendanceError.message,
            });
        }

        if (!attendance) {
            return res.status(404).json({
                error: "No check-in found for today",
            });
        }

        if (!attendance.check_in) {
            return res.status(400).json({
                error: "Employee has not checked in",
            });
        }

        if (attendance.check_out) {
            return res.status(409).json({
                error: "Employee has already checked out",
                attendance,
            });
        }

        const checkOutTime = new Date();

        const checkInTime = new Date(attendance.check_in);

        const totalHours =
            (checkOutTime.getTime() - checkInTime.getTime()) /
            (1000 * 60 * 60);

        const roundedHours = Number(totalHours.toFixed(2));

        // Update attendance
        const { data: updatedAttendance, error: updateError } =
            await supabase
                .from("attendance")
                .update({
                    check_out: checkOutTime.toISOString(),
                    total_hours: roundedHours,
                })
                .eq("id", attendance.id)
                .select()
                .single();

        if (updateError) {
            return res.status(500).json({
                error: updateError.message,
            });
        }

        res.json({
            message: "Check-out successful",
            attendance: updatedAttendance,
        });
    } catch (error) {
        console.error("Check-out error:", error);

        res.status(500).json({
            error: "Failed to check out",
        });
    }
});

module.exports = router;