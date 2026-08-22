const supabase = require("../config/supabase");

const authenticateUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    let userId = null;
    let employeeId = null;

    const isDev = process.env.NODE_ENV === "development";

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (error || !user) {
        return res.status(401).json({ error: "Invalid or expired authentication token" });
      }
      userId = user.id;
    } else if (isDev && req.headers["x-employee-id"]) {
      employeeId = req.headers["x-employee-id"];
    } else if (isDev && req.headers["x-user-id"]) {
      userId = req.headers["x-user-id"];
    } else {
      return res.status(401).json({ error: "Authentication token or header missing" });
    }

    let query = supabase.from("employees").select("*");
    if (employeeId) {
      query = query.eq("id", employeeId);
    } else if (userId) {
      query = query.eq("user_id", userId);
    }

    const { data: employee, error: empError } = await query.maybeSingle();

    if (empError || !employee) {
      return res.status(401).json({ error: "Employee record not found for user" });
    }

    if (employee.status !== "active") {
      return res.status(403).json({ error: "Employee account is inactive" });
    }

    req.employee = employee;
    next();
  } catch (err) {
    return res.status(500).json({ error: "Authentication error", details: err.message });
  }
};

const requireRole = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.employee) {
      return res.status(401).json({ error: "Unauthorized: No employee session found" });
    }
    if (!allowedRoles.includes(req.employee.role)) {
      return res.status(403).json({
        error: `Forbidden: Access requires one of the following roles: ${allowedRoles.join(", ")}`,
      });
    }
    next();
  };
};

module.exports = {
  authenticateUser,
  requireRole,
};
