
const express = require("express");
const router = express.Router();

const { getRecentActivities } = require("../controllers/activityController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Get Recent Activities
router.get(
  "/recent",
  authMiddleware,
  authorizeRoles("super_admin"),
  getRecentActivities
);

module.exports = router;
