const jwt = require("jsonwebtoken");
const env = require("../config/env");
const User = require("../models/User");
const Otp = require("../models/Otp");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const sendResponse = require("../utils/apiResponse");
const { sendOTP, verifyOTP } = require("../services/otpService");

// Send Email Verification OTP
const sendVerificationOTP = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return sendResponse(res, 400, "Email is required");
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return sendResponse(res, 409, "Email is already registered");
    }

    await sendOTP(normalizedEmail, "email_verification");

    return sendResponse(res, 200, "Verification OTP sent successfully");
  } catch (error) {
    next(error);
  }
};

// Verify Email OTP
const verifyEmailOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return sendResponse(res, 400, "Email and OTP are required");
    }

    if (!/^\d{6}$/.test(String(otp))) {
      return sendResponse(res, 400, "OTP must be 6 digits");
    }

    await verifyOTP(
      email.toLowerCase().trim(),
      String(otp),
      "email_verification"
    );

    return sendResponse(res, 200, "Email OTP verified successfully");
  } catch (error) {
    if (error.message.includes("OTP") || error.message.includes("Invalid")) {
      return sendResponse(res, 400, error.message);
    }
    next(error);
  }
};

// Send Forgot Password OTP
const sendForgotPasswordOTP = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return sendResponse(res, 400, "Email is required");
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({
      email: normalizedEmail,
      isEmailVerified: true,
    });

    // Do not reveal whether an email exists
    if (user) {
      await sendOTP(normalizedEmail, "password_reset");
    }

    return sendResponse(
      res,
      200,
      "If the account exists, a password reset OTP has been sent"
    );
  } catch (error) {
    next(error);
  }
};

// Verify Forgot Password OTP

const verifyForgotPasswordOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return sendResponse(res, 400, "Email and OTP are required");
    }

    if (!/^\d{6}$/.test(String(otp))) {
      return sendResponse(res, 400, "OTP must be 6 digits");
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({
      email: normalizedEmail,
      isEmailVerified: true,
    });

    if (!user) {
      return sendResponse(res, 400, "Invalid or expired OTP");
    }

    await verifyOTP(
      normalizedEmail,
      String(otp),
      "password_reset"
    );

    // Generate temporary password reset token
    const resetToken = jwt.sign(
  {
    userId: user._id,
    purpose: "password_reset",
  },
  env.JWT_SECRET,
  { expiresIn: "10m" }
);

// Generate SHA-256 hash of reset token
const resetTokenHash = crypto
  .createHash("sha256")
  .update(resetToken)
  .digest("hex");

// Store token hash in OTP record
await Otp.findOneAndUpdate(
  {
    email: normalizedEmail,
    purpose: "password_reset",
    verifiedAt: { $ne: null },
  },
  {
    $set: { resetTokenHash },
  }
);

    return sendResponse(
      res,
      200,
      "Password reset OTP verified successfully",
      {
        resetToken,
      }
    );
  } catch (error) {
    if (
      error.message.includes("OTP") ||
      error.message.includes("Invalid")
    ) {
      return sendResponse(res, 400, error.message);
    }

    next(error);
  }
};


// Reset Password


const resetPassword = async (req, res, next) => {
  try {
    const { newPassword, confirmPassword } = req.body;

    if (!newPassword || !confirmPassword) {
      return sendResponse(res, 400, "All fields are required");
    }

    if (newPassword.length < 8) {
      return sendResponse(res, 400, "Password must be at least 8 characters");
    }

    if (newPassword !== confirmPassword) {
      return sendResponse(res, 400, "Passwords do not match");
    }

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendResponse(res, 401, "Reset token is required");
    }

    const resetToken = authHeader.split(" ")[1];

    let decoded;

    try {
      decoded = jwt.verify(resetToken, env.JWT_SECRET);
    } catch (error) {
      return sendResponse(res, 401, "Invalid or expired reset token");
    }

    if (decoded.purpose !== "password_reset") {
      return sendResponse(res, 401, "Invalid reset token");
    }

    const user = await User.findById(decoded.userId);

    if (!user || !user.isEmailVerified) {
      return sendResponse(res, 404, "User not found");
    }

    // Find verified OTP record
    const verifiedOTP = await Otp.findOne({
      email: user.email,
      purpose: "password_reset",
      verifiedAt: { $ne: null },
      expiresAt: { $gt: new Date() },
    });

    if (!verifiedOTP || !verifiedOTP.resetTokenHash) {
      return sendResponse(res, 401, "Reset token already used or expired");
    }

    // Compare token hash
    const tokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    if (tokenHash !== verifiedOTP.resetTokenHash) {
      return sendResponse(res, 401, "Invalid reset token");
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    // Delete OTP record: token becomes unusable
    await Otp.deleteOne({ _id: verifiedOTP._id });

    return sendResponse(res, 200, "Password reset successfully");
  } catch (error) {
    next(error);
  }
};



module.exports = {
  sendVerificationOTP,
  verifyEmailOTP,
  sendForgotPasswordOTP,
  verifyForgotPasswordOTP,
  resetPassword,
};
