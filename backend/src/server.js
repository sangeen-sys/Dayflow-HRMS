const express = require("express");
const cors = require("cors");
require("dotenv").config();

const supabase = require("./config/supabase");
const requireAuth = require("./middleware/auth");
const attendanceRoutes = require("./routes/attendance");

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
            .from("health_check")
            .select("*")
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
    });
});

const PORT = process.env.PORT || 5000;

app.use("/api/attendance", attendanceRoutes);

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});