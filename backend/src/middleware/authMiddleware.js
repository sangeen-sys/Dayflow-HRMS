const auth = require("./auth");

module.exports = {
  authenticateUser: auth.authenticateUser || auth,
  requireAuth: auth.requireAuth || auth,
  requireRole: auth.requireRole,
};
