const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const {
  getMyProfile,
  updateMyProfile,
  getAllCustomers,
} = require("../controllers/userController");

// Protected Profile Route
router.get("/profile", authMiddleware, getMyProfile);
// Update Logged-in User Profile
router.put("/profile", authMiddleware, updateMyProfile);
// Get All Customers (Super Admin Only)
router.get(
  "/customers",
  authMiddleware,
  require("../middleware/roleMiddleware")("super_admin"),
  getAllCustomers
);

module.exports = router;