const sendResponse = require("../utils/apiResponse");

const getAdminDashboard = (req, res) => {
  return sendResponse(res, 200, "Admin dashboard access granted", {
    user: req.user.name,
    role: req.user.role.roleName,
    dashboard: "Admin Dashboard",
  });
};

module.exports = {
  getAdminDashboard,
};