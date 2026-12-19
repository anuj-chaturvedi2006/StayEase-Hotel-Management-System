
const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploadMiddleware");
const {
  createHotel,
  getAllHotels,
  getCustomerHotels,
  getHotelById,
  updateHotel,
  uploadHotelGallery,
  deleteHotel,
  deleteHotelGalleryImage,
  reorderHotelGallery
} = require("../controllers/hotelController");


const authMiddleware = require("../middleware/authMiddleware");
const authorizePermissions = require("../middleware/permissionMiddleware");

// Create Hotel
// Create Hotel
router.post("/",
  authMiddleware,
  authorizePermissions("hotel.create"),
  upload.single("image"),
  createHotel
);

// Customer - Get Active Hotels Only
router.get("/customer", getCustomerHotels);

// Admin - Get All Hotels
router.get("/", authMiddleware, getAllHotels);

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
  (req, res, next) => {
    upload.array("images", 6)(req, res, (error) => {
      if (error) {
        console.error("GALLERY MULTER/CLOUDINARY ERROR:", error);
        return next(error);
      }

      next();
    });
  },
  uploadHotelGallery
);

router.delete(
  "/:id/gallery/:imageId",
  authMiddleware,
  authorizePermissions("hotel.update"),
  deleteHotelGalleryImage
);

// Delete Hotel
router.delete(
  "/:id",
  authMiddleware,
  authorizePermissions("hotel.delete"),
  deleteHotel
);
// Reorder Hotel Gallery Images
router.put(
  "/:id/gallery/reorder",
  authMiddleware,
  authorizePermissions("hotel.update"),
  reorderHotelGallery
);

module.exports = router;
