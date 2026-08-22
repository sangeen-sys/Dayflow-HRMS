const express = require("express");
const router = express.Router();
const { authenticateUser, requireRole } = require("../middleware/authMiddleware");
const {
  getMyPayroll,
  getAllPayrolls,
  getPayrollByEmployeeId,
  updatePayroll,
  getPayrollSummary,
} = require("../controllers/payrollController");

// Require authentication for all payroll routes
router.use(authenticateUser);

// Phase 2: Employee self-service view (All authenticated roles)
router.get("/me", getMyPayroll);

// Phase 3 & Phase 7: HR / Admin ONLY Endpoints
router.get("/all", requireRole(["hr", "admin"]), getAllPayrolls);
router.get("/summary", requireRole(["hr", "admin"]), getPayrollSummary);
router.get("/employee/:id", requireRole(["hr", "admin"]), getPayrollByEmployeeId);

// Phase 4: HR / Admin ONLY Update Endpoint
router.put("/employee/:id", requireRole(["hr", "admin"]), updatePayroll);

module.exports = router;
