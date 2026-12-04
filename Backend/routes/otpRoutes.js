
const express = require("express");
const router = express.Router();

const {
  sendVerificationOTP,
  verifyEmailOTP,
  sendForgotPasswordOTP,
  verifyForgotPasswordOTP,
  resetPassword,
} = require("../controllers/otpController");

// Email Verification
router.post("/send-verification-otp", sendVerificationOTP);
router.post("/verify-email-otp", verifyEmailOTP);

// Forgot Password
router.post("/send-forgot-password-otp", sendForgotPasswordOTP);
router.post("/verify-forgot-password-otp", verifyForgotPasswordOTP);
router.post("/reset-password", resetPassword);

module.exports = router;
