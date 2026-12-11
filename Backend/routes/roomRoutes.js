
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermissions = require("../middleware/permissionMiddleware");

const {
  createRoom,
  getAllRooms,
  getRoomById,
  updateRoom,
  updateRoomStatus,
  deleteRoom,
} = require("../controllers/roomController");

// Create Room
router.post(
  "/",
  authMiddleware,
  authorizePermissions("room.create"),
  createRoom
);

// Get All Rooms
router.get(
  "/",
  authMiddleware,
  authorizePermissions("room.view"),
  getAllRooms
);

// Get Single Room
router.get(
  "/:id",
  authMiddleware,
  authorizePermissions("room.view"),
  getRoomById
);

// Update Room Status
router.patch(
  "/:id/status",
  authMiddleware,
  authorizePermissions("room.update_status"),
  updateRoomStatus
);
// Update Room
router.put(
  "/:id",
  authMiddleware,
  authorizePermissions("room.update"),
  updateRoom
);

// Delete Room
router.delete(
  "/:id",
  authMiddleware,
  authorizePermissions("room.delete"),
  deleteRoom
);



module.exports = router;
