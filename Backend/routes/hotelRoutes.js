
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
const authorizePermissions = require("../middleware/permissionMiddleware");

// Create Hotel
router.post(
  "/",
  authMiddleware,
  authorizePermissions("hotel.create"),
  createHotel
);

// Get All Hotels
router.get(
  "/",
  authMiddleware,
  authorizePermissions("hotel.view"),
  getAllHotels
);

// Get Single Hotel
router.get(
  "/:id",
  authMiddleware,
  authorizePermissions("hotel.view"),
  getHotelById
);

// Update Hotel
router.put(
  "/:id",
  authMiddleware,
  authorizePermissions("hotel.update"),
  updateHotel
);

// Delete Hotel
router.delete(
  "/:id",
  authMiddleware,
  authorizePermissions("hotel.delete"),
  deleteHotel
);

module.exports = router;
