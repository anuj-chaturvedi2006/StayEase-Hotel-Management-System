const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const Otp = require("../models/Otp");
const sendEmail = require("./emailService");

const generateOTP = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

const sendOTP = async (email, purpose) => {
  try {
    const normalizedEmail = email.toLowerCase().trim();

    // Generate 6 digit OTP
    const otp = generateOTP();

    // Hash OTP before storing
    const otpHash = await bcrypt.hash(otp, 10);

    // Delete previous OTP for same purpose
    await Otp.deleteMany({
      email: normalizedEmail,
      purpose,
    });

    // Save OTP in database
    await Otp.create({
      email: normalizedEmail,
      otpHash,
      purpose,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    // Send OTP email
    await sendEmail({
      to: normalizedEmail,
      subject:
        purpose === "email_verification"
          ? "StayEase Email Verification OTP"
          : "StayEase Password Reset OTP",
      html: `
        <div style="font-family: Arial; padding: 20px;">
          <h2>StayEase</h2>
          <p>Your verification OTP is:</p>
          <h1 style="letter-spacing: 8px;">${otp}</h1>
          <p>This OTP will expire in 5 minutes.</p>
          <p>Please do not share this OTP with anyone.</p>
        </div>
      `,
    });

    return true;
  } catch (error) {
    console.error("OTP Service Error:", error.message);
    throw error;
  }
};


// Verify OTP
const verifyOTP = async (email, enteredOTP, purpose) => {
  const normalizedEmail = email.toLowerCase().trim();

  const otpRecord = await Otp.findOne({
    email: normalizedEmail,
    purpose,
  });

  if (!otpRecord) {
    throw new Error("OTP not found. Please request a new OTP");
  }

  // Check expiry
  if (otpRecord.expiresAt <= new Date()) {
    await Otp.deleteOne({ _id: otpRecord._id });
    throw new Error("OTP has expired. Please request a new OTP");
  }

  // Maximum 5 attempts
  if (otpRecord.attempts >= 5) {
    throw new Error("Maximum OTP attempts exceeded. Request a new OTP");
  }

  // Compare entered OTP with hashed OTP
  const isMatch = await bcrypt.compare(
    enteredOTP.toString(),
    otpRecord.otpHash
  );

  if (!isMatch) {
    otpRecord.attempts += 1;
    await otpRecord.save();

    throw new Error("Invalid OTP");
  }

  // Mark OTP as verified
  otpRecord.verifiedAt = new Date();
  await otpRecord.save();

  return true;
};

module.exports = {
  sendOTP,
  verifyOTP,
};