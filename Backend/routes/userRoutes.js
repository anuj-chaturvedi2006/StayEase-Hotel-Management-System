
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermissions = require("../middleware/permissionMiddleware");

const {
  getMyProfile,
  updateMyProfile,
  getAllCustomers,
  getAllUsers,
  updateUserStatus,
} = require("../controllers/userController");

// Get Logged-in User Profile
router.get(
  "/profile",
  authMiddleware,
  authorizePermissions("profile.view"),
  getMyProfile
);

// Update Logged-in User Profile
router.put(
  "/profile",
  authMiddleware,
  authorizePermissions("profile.update"),
  updateMyProfile
);

// Get All Customers
router.get(
  "/customers",
  authMiddleware,
  authorizePermissions("user.view_customers"),
  getAllCustomers
);

// Get All Users
router.get(
  "/all",
  authMiddleware,
  authorizePermissions("user.view"),
  getAllUsers
);

// Update User Status
router.patch(
  "/:id/status",
  authMiddleware,
  authorizePermissions("user.update_status"),
  updateUserStatus
);

module.exports = router;
