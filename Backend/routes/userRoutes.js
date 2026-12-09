const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const {
  getMyProfile,
  updateMyProfile,
  getAllCustomers,
  getAllUsers,
  updateUserStatus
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

// Get All Users (Super Admin Only)
router.get(
  "/all",
  authMiddleware,
  require("../middleware/roleMiddleware")("super_admin"),
  getAllUsers
);


router.patch(
  "/:id/status",
  authMiddleware,
  require("../middleware/roleMiddleware")("super_admin"),
  updateUserStatus
);


module.exports = router;