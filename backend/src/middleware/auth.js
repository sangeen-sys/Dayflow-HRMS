const supabase = require("../config/supabase");

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    let userId = null;
    let employeeId = null;
    let token = null;

    const isDev = process.env.NODE_ENV === "development";

    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7);
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser(token);

      if (error || !user) {
        return res.status(401).json({
          error: "Invalid or expired authentication token",
        });
      }
      userId = user.id;
      req.user = user;
      req.accessToken = token;
    } else if (isDev && req.headers["x-employee-id"]) {
      employeeId = req.headers["x-employee-id"];
    } else if (isDev && req.headers["x-user-id"]) {
      userId = req.headers["x-user-id"];
    } else if (isDev) {
      // Fallback in dev mode to EMP001
      const { data: defaultEmp } = await supabase
        .from("employees")
        .select("*")
        .eq("employee_id", "EMP001")
        .maybeSingle();

      if (defaultEmp) {
        req.employee = defaultEmp;
        req.user = { id: defaultEmp.user_id || defaultEmp.id, email: defaultEmp.email };
        return next();
      }
      return res.status(401).json({
        error: "Authentication token is required",
      });
    } else {
      return res.status(401).json({
        error: "Authentication token is required",
      });
    }

    // Resolve employee profile from database
    let query = supabase.from("employees").select("*");
    if (employeeId) {
      query = query.eq("id", employeeId);
    } else if (userId) {
      query = query.eq("user_id", userId);
    }

    const { data: employee, error: empError } = await query.maybeSingle();

    if (empError || !employee) {
      return res.status(404).json({
        error: "Employee record not found for the authenticated user",
      });
    }

    if (employee.status !== "active") {
      return res.status(403).json({
        error: "Employee account is inactive",
      });
    }

    req.employee = employee;
    if (!req.user) {
      req.user = { id: employee.user_id || employee.id, email: employee.email };
    }

    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(500).json({
      error: "Authentication failed",
      details: error.message,
    });
  }
}

function requireRole(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.employee) {
      return res.status(401).json({
        error: "Unauthorized: No employee session found",
      });
    }

    if (!allowedRoles.includes(req.employee.role)) {
      return res.status(403).json({
        error: `Forbidden: Access requires one of the following roles: ${allowedRoles.join(", ")}`,
      });
    }

    next();
  };
}

module.exports = requireAuth;
module.exports.requireAuth = requireAuth;
module.exports.authenticateUser = requireAuth;
module.exports.requireRole = requireRole;