const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  changePassword,
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

// Customer Registration
router.post("/register", registerUser);

// User Login
router.post("/login", loginUser);

// Change Password (Protected Route)
router.put("/change-password", authMiddleware, changePassword);

module.exports = router;