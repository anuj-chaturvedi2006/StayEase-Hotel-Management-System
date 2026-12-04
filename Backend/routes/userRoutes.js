const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { getMyProfile } = require("../controllers/userController");

// Protected Profile Route
router.get("/profile", authMiddleware, getMyProfile);

module.exports = router;