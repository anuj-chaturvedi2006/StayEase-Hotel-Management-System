
const express = require("express");
const router = express.Router();

const {
  createBooking,
  getAllBookings,
  getBookingById,
  getMyBookings,
  updateBookingStatus,
  cancelBooking,
} = require("../controllers/bookingController");

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermissions = require("../middleware/permissionMiddleware");

// Create Booking
router.post(
  "/",
  authMiddleware,
  authorizePermissions("booking.create"),
  createBooking
);

// Get All Bookings
router.get(
  "/",
  authMiddleware,
  authorizePermissions("booking.manage"),
  getAllBookings
);

// Get Customer's Own Bookings
router.get(
  "/my-bookings",
  authMiddleware,
  authorizePermissions("booking.view"),
  getMyBookings
);

// Get Booking By ID
router.get(
  "/:id",
  authMiddleware,
  authorizePermissions("booking.view"),
  getBookingById
);

// Update Booking Status
router.patch(
  "/:id/status",
  authMiddleware,
  authorizePermissions("booking.manage"),
  updateBookingStatus
);

// Cancel Booking
router.patch(
  "/:id/cancel",
  authMiddleware,
  authorizePermissions("booking.cancel"),
  cancelBooking
);

module.exports = router;
