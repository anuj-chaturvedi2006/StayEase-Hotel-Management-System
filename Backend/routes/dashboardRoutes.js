
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermissions = require("../middleware/permissionMiddleware");

const {
  getDashboardStats,
} = require("../controllers/dashboardController");

// Get Dashboard Statistics
router.get(
  "/stats",
  authMiddleware,
  authorizePermissions("dashboard.view"),
  getDashboardStats
);

module.exports = router;
