const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
require("dotenv").config();

const supabase = require("./config/supabase");
const requireAuth = require("./middleware/auth");
const attendanceRoutes = require("./routes/attendance");
const employeeRoutes = require("./routes/employeeRoutes");
const payrollRoutes = require("./routes/payrollRoutes");
const leaveRoutes = require("./routes/leaveRoutes");

const payrollRoutes = require("./routes/payrollRoutes");

const app = express();


app.use(cors());
app.use(express.json());

app.use("/api/payroll", payrollRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Dayflow HRMS backend is running",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/health/supabase", async (req, res) => {
  try {
    const { error } = await supabase
      .from("employees")
      .select("id")
      .limit(1);

    if (error) {
      return res.status(500).json({
        connected: false,
        message: error.message,
      });
    }

    res.json({
      connected: true,
      message: "Supabase connection is working",
    });
  } catch (error) {
    res.status(500).json({
      connected: false,
      message: error.message,
    });
  }
});

app.get("/api/auth/test", requireAuth, (req, res) => {
  res.json({
    message: "Authentication works",
    userId: req.user.id,
    employee: req.employee,
  });
});

// Mounted feature routes
app.use("/api/attendance", attendanceRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/payroll", payrollRoutes);
app.use("/api/leaves", leaveRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
