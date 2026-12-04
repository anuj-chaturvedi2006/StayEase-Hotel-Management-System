const sendResponse = require("../utils/apiResponse");

const authorizePermissions = (...requiredPermissions) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendResponse(res, 401, "Authentication required");
    }

    const userRole = req.user.role;

    if (!userRole || !userRole.isActive) {
      return sendResponse(res, 403, "User role is inactive or missing");
    }

    // Super Admin has full access
    if (
      userRole.roleName === "super_admin" ||
      userRole.permissions.includes("*")
    ) {
      return next();
    }

    const userPermissions = userRole.permissions || [];

    const hasPermission = requiredPermissions.every((permission) =>
      userPermissions.includes(permission)
    );

    if (!hasPermission) {
      return sendResponse(
        res,
        403,
        "You do not have permission to perform this action"
      );
    }

    next();
  };
};

module.exports = authorizePermissions;