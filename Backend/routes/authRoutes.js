const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

// POST: Customer Registration
router.post("/register", registerUser);

// POST: User Login
router.post("/login", loginUser);

module.exports = router;