
const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploadMiddleware");
const {
  createHotel,
  getAllHotels,
  getHotelById,
  updateHotel,
  uploadHotelGallery,
  deleteHotel,
} = require("../controllers/hotelController");

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermissions = require("../middleware/permissionMiddleware");

// Create Hotel
// Create Hotel
router.post(
  "/",
  authMiddleware,
  authorizePermissions("hotel.create"),
  upload.single("image"),
  createHotel
);

// Get All Hotels - Public Route
router.get("/", getAllHotels);

// Get Single Hotel
// Get Single Hotel - Public Route
router.get("/:id", getHotelById);

// Update Hotel
// Update Hotel
router.put(
  "/:id",
  authMiddleware,
  authorizePermissions("hotel.update"),
  upload.single("image"),
  updateHotel
);

// Upload Multiple Hotel Gallery Images
router.post(
  "/:id/gallery",
  authMiddleware,
  authorizePermissions("hotel.update"),
  upload.array("images", 6),
  uploadHotelGallery
);

// Delete Hotel
router.delete(
  "/:id",
  authMiddleware,
  authorizePermissions("hotel.delete"),
  deleteHotel
);

module.exports = router;
