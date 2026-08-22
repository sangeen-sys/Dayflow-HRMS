const express = require("express");
const cors = require("cors");
require("dotenv").config();

const supabase = require("./config/supabase");
const employeeRoutes = require("./routes/employeeRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Dayflow HRMS backend is running",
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

// Employee feature routes
app.use("/api/employees", employeeRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});