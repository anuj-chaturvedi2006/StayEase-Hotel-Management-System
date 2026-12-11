
const express = require("express");
const router = express.Router();

const {
  getSettings,
  updateSettings,
} = require("../controllers/settingController");

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermissions = require("../middleware/permissionMiddleware");

// Get Settings
router.get(
  "/",
  authMiddleware,
  authorizePermissions("settings.view"),
  getSettings
);

// Update Settings
router.put(
  "/",
  authMiddleware,
  authorizePermissions("settings.update"),
  updateSettings
);

module.exports = router;
