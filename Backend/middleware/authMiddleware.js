const jwt = require("jsonwebtoken");
const User = require("../models/User");
const env = require("../config/env");
const sendResponse = require("../utils/apiResponse");

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendResponse(res, 401, "Access denied. Token required");
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, env.JWT_SECRET);

    const user = await User.findById(decoded.userId).populate("role");

    if (!user) {
      return sendResponse(res, 401, "User not found");
    }

    if (user.status !== "active") {
      return sendResponse(
        res,
        403,
        "Your account is inactive or blocked"
      );
    }

    if (!user.role || !user.role.isActive) {
      return sendResponse(res, 403, "User role is inactive or missing");
    }

    req.user = user;

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return sendResponse(res, 401, "Token has expired. Please login again");
    }

    if (error.name === "JsonWebTokenError") {
      return sendResponse(res, 401, "Invalid authentication token");
    }

    next(error);
  }
};

module.exports = authMiddleware;