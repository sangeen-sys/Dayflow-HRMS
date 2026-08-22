const express = require("express");
const router = express.Router();
const employeeController = require("../controllers/employeeController");

// Dashboard summary route (Aggregated profile, attendance summary, leaves summary, payroll)
router.get("/dashboard", employeeController.getDashboardData);
router.get("/dashboard/:identifier", employeeController.getDashboardData);

// Profile routes
router.get("/profile", employeeController.getProfile);
router.get("/profile/:identifier", employeeController.getProfile);
router.put("/:id", employeeController.updateEmployee);

// Payroll history routes (5-month history ordered by effective_from ASC)
router.get("/payroll", employeeController.getPayrollHistory);
router.get("/payroll/:identifier", employeeController.getPayrollHistory);

// Attendance routes (Read-only for dashboard)
router.get("/attendance", employeeController.getAttendance);
router.get("/attendance/:identifier", employeeController.getAttendance);

// Leaves routes (Read-only for dashboard)
router.get("/leaves", employeeController.getLeaveRequests);
router.get("/leaves/:identifier", employeeController.getLeaveRequests);

module.exports = router;
