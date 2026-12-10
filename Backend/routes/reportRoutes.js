
const express = require("express");
const router = express.Router();

const { getReports } = require("../controllers/reportController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Get Reports
router.get(
  "/",
  authMiddleware,
  authorizeRoles("super_admin"),
  getReports
);

module.exports = router;
