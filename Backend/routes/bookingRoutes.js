
const express = require("express");
const router = express.Router();

const {
  createBooking,getAllBookings,getBookingById,getMyBookings,updateBookingStatus,cancelBooking
} = require("../controllers/bookingController");

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Create Booking
router.post(
  "/",
  authMiddleware,
  authorizeRoles("super_admin", "manager", "receptionist", "customer"),
  createBooking
);
// Get All Bookings (Super Admin Only)
router.get(
  "/",
  authMiddleware,
  authorizeRoles("super_admin"),
  getAllBookings
);

router.get(
  "/my-bookings",
  authMiddleware,
  authorizeRoles("customer"),
  getMyBookings
);
// Get Booking By ID (Super Admin Only)
router.get(
  "/:id",
  authMiddleware,
  authorizeRoles("super_admin", "customer"),
  getBookingById
);
// Update Booking Status (Super Admin / Manager)
router.patch(
  "/:id/status",
  authMiddleware,
  authorizeRoles("super_admin", "manager"),
  updateBookingStatus
);

// Cancel Booking (Super Admin / Manager)
router.patch(
  "/:id/cancel",
  authMiddleware,
  authorizeRoles("super_admin", "manager", "customer"),
  cancelBooking
);

module.exports = router;
