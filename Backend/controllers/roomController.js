
const Room = require("../models/Room");
const Hotel = require("../models/Hotel");
const sendResponse = require("../utils/apiResponse");
const Activity=require("../models/Activity")
// CREATE ROOM
const createRoom = async (req, res, next) => {
  try {
    const {
      hotel,
      roomNumber,
      floor,
      roomType,
      pricePerNight,
      capacity,
      description,
      amenities,
    } = req.body;

    if (
      !hotel ||
      !roomNumber ||
      floor === undefined ||
      !roomType ||
      pricePerNight === undefined ||
      capacity === undefined
    ) {
      return sendResponse(res, 400, "All required fields are required");
    }

    const hotelExists = await Hotel.findById(hotel);

    if (!hotelExists) {
      return sendResponse(res, 404, "Hotel not found");
    }

    const existingRoom = await Room.findOne({
      hotel,
      roomNumber: roomNumber.trim(),
    });

    if (existingRoom) {
      return sendResponse(res, 409, "Room number already exists in this hotel");
    }

    const room = await Room.create({
      hotel,
      roomNumber,
      floor,
      roomType,
      pricePerNight,
      capacity,
      description,
      amenities,
      createdBy: req.user._id,
    });
// Save room creation activity
try {
  await Activity.create({
    action: "Room Created",
    description: `${req.user.name} created room ${room.roomNumber} in ${hotelExists.hotelName}`,
    performedBy: req.user._id,
    entityType: "room",
    entityId: room._id,
  });
} catch (activityError) {
  console.error("Room Activity Error:", activityError);
}
    return sendResponse(res, 201, "Room created successfully", room);
  } catch (error) {
    next(error);
  }
};

// GET ALL ROOMS

// GET ALL ROOMS
const getAllRooms = async (req, res, next) => {
  try {
    let filter = {};

    // Customer can only see available and active rooms
    if (req.user.role?.roleName === "customer") {
      filter.status = "available";
      filter.isActive = true;
    }

    const rooms = await Room.find(filter)
      .populate({
        path: "hotel",
        select: "hotelName hotelCode status",
      })
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    // For customers, remove rooms belonging to inactive hotels
    const filteredRooms =
      req.user.role?.roleName === "customer"
        ? rooms.filter((room) => room.hotel?.status === "active")
        : rooms;

    return sendResponse(
      res,
      200,
      "Rooms fetched successfully",
      filteredRooms
    );
  } catch (error) {
    next(error);
  }
};


// GET SINGLE ROOM
const getRoomById = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id)
      .populate("hotel", "hotelName hotelCode")
      .populate("createdBy", "name email");

    if (!room) {
      return sendResponse(res, 404, "Room not found");
    }

    return sendResponse(res, 200, "Room fetched successfully", room);
  } catch (error) {
    next(error);
  }
};

// UPDATE ROOM
const updateRoom = async (req, res, next) => {
  try {
    const allowedFields = [
      "roomNumber",
      "floor",
      "roomType",
      "pricePerNight",
      "capacity",
      "description",
      "amenities",
      "status",
      "isActive",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const room = await Room.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate("hotel", "hotelName hotelCode")
      .populate("createdBy", "name email");

    if (!room) {
      return sendResponse(res, 404, "Room not found");
    }

    return sendResponse(res, 200, "Room updated successfully", room);
  } catch (error) {
    next(error);
  }
};

// DELETE ROOM
const deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);

    if (!room) {
      return sendResponse(res, 404, "Room not found");
    }

    return sendResponse(res, 200, "Room deleted successfully");
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRoom,
  getAllRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
};
