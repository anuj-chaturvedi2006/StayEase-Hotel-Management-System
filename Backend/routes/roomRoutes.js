
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  createRoom,
  getAllRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
} = require("../controllers/roomController");

// Create Room
router.post(
  "/",
  authMiddleware,
  authorizeRoles("super_admin", "manager"),
  createRoom
);

// Get All Rooms
router.get(
  "/",
  authMiddleware,
  authorizeRoles("super_admin", "manager", "receptionist", "customer"),
  getAllRooms
);

// Get Single Room
router.get(
  "/:id",
  authMiddleware,
  authorizeRoles("super_admin", "manager", "receptionist", "customer"),
  getRoomById
);

// Update Room
router.put(
  "/:id",
  authMiddleware,
  authorizeRoles("super_admin", "manager"),
  updateRoom
);

// Delete Room
router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("super_admin"),
  deleteRoom
);

module.exports = router;
