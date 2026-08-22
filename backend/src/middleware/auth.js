const supabase = require("../config/supabase");

async function requireAuth(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                error: "Authentication required",
            });
        }

        const token = authHeader.substring(7);

        const {
            data: { user },
            error,
        } = await supabase.auth.getUser(token);

        if (error || !user) {
            return res.status(401).json({
                error: "Invalid or expired token",
            });
        }

        req.user = user;
        req.accessToken = token;

        next();
    } catch (error) {
        console.error("Authentication error:", error);

        return res.status(500).json({
            error: "Authentication failed",
        });
    }
}

module.exports = requireAuth;