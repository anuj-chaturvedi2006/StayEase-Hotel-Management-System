
const express = require("express");
const router = express.Router();

const { getRecentActivities } = require("../controllers/activityController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizePermissions = require("../middleware/permissionMiddleware");

// Get Recent Activities
router.get(
  "/recent",
  authMiddleware,
  authorizePermissions("activity.view"),
  getRecentActivities
);

module.exports = router;
