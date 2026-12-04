const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const authorizePermissions = require("../middleware/permissionMiddleware");
const {
  getAdminDashboard,
} = require("../controllers/adminController");

// Protected Admin Dashboard
router.get(
  "/dashboard",
  authMiddleware,
  authorizePermissions("dashboard.view"),
  getAdminDashboard
);

module.exports = router;