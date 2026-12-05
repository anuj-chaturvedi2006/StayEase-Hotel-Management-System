const User = require("../models/User");
const bcrypt = require("bcryptjs");
const sendResponse = require("../utils/apiResponse");
const jwt = require("jsonwebtoken");
const env = require("../config/env");
const Role = require("../models/Role");
const Otp = require("../models/Otp");


// Register User

const registerUser = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return sendResponse(res, 400, "All fields are required");
    }

    if (password.length < 8) {
      return sendResponse(
        res,
        400,
        "Password must be at least 8 characters"
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return sendResponse(res, 409, "Email already registered");
    }

    // Check verified email OTP
    const verifiedOTP = await Otp.findOne({
      email: normalizedEmail,
      purpose: "email_verification",
      verifiedAt: { $ne: null },
      expiresAt: { $gt: new Date() },
    });

    if (!verifiedOTP) {
      return sendResponse(
        res,
        400,
        "Please verify your email with OTP before registration"
      );
    }

    const customerRole = await Role.findOne({
      roleName: "customer",
      isActive: true,
    });

    if (!customerRole) {
      return sendResponse(res, 500, "Customer role not found");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
      role: customerRole._id,
      isEmailVerified: true,
    });

    // Consume OTP after successful registration
    await Otp.deleteOne({ _id: verifiedOTP._id });

    return sendResponse(
      res,
      201,
      "User registered successfully",
      {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: "customer",
        status: user.status,
        isEmailVerified: user.isEmailVerified,
      }
    );
  } catch (error) {
    next(error);
  }
};


// Login User
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check required fields
    if (!email || !password) {
      return sendResponse(res, 400, "Email and password are required");
    }

    // Find user with password
  const user = await User.findOne({ email })
  .select("+password")
  .populate("role");

    if (!user) {
      return sendResponse(res, 401, "Invalid email or password");
    }

    // Check account status
    if (user.status !== "active") {
      return sendResponse(res, 403, "Your account is inactive or blocked");
    }


    // Check email verification
if (!user.isEmailVerified) {
  return sendResponse(
    res,
    403,
    "Please verify your email before login"
  );
}
    
    // Compare password
    const isPasswordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordMatch) {
      return sendResponse(res, 401, "Invalid email or password");
    }

    // Generate JWT Token
 const token = jwt.sign(
  {
    userId: user._id,
    role: user.role.roleName,
  },
  env.JWT_SECRET,
  { expiresIn: "7d" }
);

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    return sendResponse(res, 200, "Login successful", {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
       role: user.role.roleName,
        status: user.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,loginUser
};