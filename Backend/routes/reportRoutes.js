
const express = require("express");
const router = express.Router();

const { getReports } = require("../controllers/reportController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizePermissions = require("../middleware/permissionMiddleware");

// Get Reports
router.get(
  "/",
  authMiddleware,
  authorizePermissions("report.view"),
  getReports
);

module.exports = router;
