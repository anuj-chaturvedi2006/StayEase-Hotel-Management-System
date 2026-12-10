
const mongoose = require("mongoose");

const settingSchema = new mongoose.Schema(
  {
    systemName: {
      type: String,
      default: "StayEase",
      trim: true,
    },
    supportEmail: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },
    contactPhone: {
      type: String,
      default: "",
      trim: true,
    },
    currency: {
      type: String,
      enum: ["INR", "USD", "EUR"],
      default: "INR",
    },
    businessAddress: {
      type: String,
      default: "",
      trim: true,
    },
    checkInTime: {
      type: String,
      default: "12:00",
    },
    checkOutTime: {
      type: String,
      default: "11:00",
    },
    maxBookingDays: {
      type: Number,
      default: 30,
      min: 1,
    },
    cancellationWindow: {
      type: Number,
      default: 24,
      min: 0,
    },
    notifications: {
      newBooking: { type: Boolean, default: true },
      bookingCancellation: { type: Boolean, default: true },
      payment: { type: Boolean, default: true },
      newUserRegistration: { type: Boolean, default: true },
      email: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Setting", settingSchema);
