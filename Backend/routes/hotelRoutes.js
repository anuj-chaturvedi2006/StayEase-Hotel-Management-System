
const express = require("express");
const router = express.Router();

const {
  createHotel,
  getAllHotels,
  getHotelById,
  updateHotel,
  deleteHotel,
} = require("../controllers/hotelController");

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Create Hotel - Super Admin only
router.post(
  "/",
  authMiddleware,
  authorizeRoles("super_admin"),
  createHotel
);

// Get All Hotels
router.get(
  "/",
  authMiddleware,
  authorizeRoles(
    "super_admin",
    "manager",
    "receptionist",
    "customer"
  ),
  getAllHotels
);

// Get Single Hotel
router.get(
  "/:id",
  authMiddleware,
  authorizeRoles(
    "super_admin",
    "manager",
    "receptionist",
    "customer"
  ),
  getHotelById
);

// Update Hotel - Super Admin only
router.put(
  "/:id",
  authMiddleware,
  authorizeRoles("super_admin"),
  updateHotel
);

// Delete Hotel - Super Admin only
router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("super_admin"),
  deleteHotel
);

module.exports = router;
