
const express = require("express");
const router = express.Router();

const {
  getSettings,
  updateSettings,
} = require("../controllers/settingController");

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Get Settings
router.get(
  "/",
  authMiddleware,
  authorizeRoles("super_admin"),
  getSettings
);

// Update Settings
router.put(
  "/",
  authMiddleware,
  authorizeRoles("super_admin"),
  updateSettings
);

module.exports = router;
