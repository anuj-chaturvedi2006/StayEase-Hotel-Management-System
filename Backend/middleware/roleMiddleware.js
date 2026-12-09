const sendResponse = require("../utils/apiResponse");

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendResponse(res, 401, "Authentication required");
    }

    const userRole = req.user.role?.roleName;
// const userRole = req.user.role?.roleName;

    if (!userRole) {
      return sendResponse(res, 403, "User role not found");
    }

    if (!allowedRoles.includes(userRole)) {
      return sendResponse(
        res,
        403,
        "You are not authorized to access this resource"
      );
    }

    next();
  };
};

module.exports = authorizeRoles;