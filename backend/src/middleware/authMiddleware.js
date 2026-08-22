const auth = require("./auth");

module.exports = {
  authenticateUser: auth.authenticateUser,
  requireAuth: auth.requireAuth,
  requireRole: auth.requireRole,
};
