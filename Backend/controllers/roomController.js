const mongoose = require("mongoose");
const Room = require("../models/Room");
const Hotel = require("../models/Hotel");
const sendResponse = require("../utils/apiResponse");
const Activity = require("../models/Activity");
const Booking = require("../models/Booking");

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

    if (
  typeof roomNumber !== "string" ||
  !roomNumber.trim()
) {
  return sendResponse(res, 400, "Valid room number is required");
}

    if (!mongoose.Types.ObjectId.isValid(hotel)) {
      return sendResponse(res, 400, "Invalid hotel ID");
    }

    const hotelExists = await Hotel.findById(hotel);

    if (!hotelExists) {
      return sendResponse(res, 404, "Hotel not found");
    }

    if (hotelExists.status !== "active") {
      return sendResponse(
        res,
        400,
        "Cannot create room in an inactive or maintenance hotel",
      );
    }

    if (
  !Number.isInteger(Number(floor)) ||
  Number(floor) < 1 ||
  Number(floor) > hotelExists.totalFloors
) {
  return sendResponse(
    res,
    400,
    `Floor must be between 1 and ${hotelExists.totalFloors}`
  );
}

if (!Number.isFinite(Number(pricePerNight)) || Number(pricePerNight) < 0) {
  return sendResponse(res, 400, "Price per night must be a valid non-negative number");
}

if (!Number.isInteger(Number(capacity)) || Number(capacity) < 1) {
  return sendResponse(res, 400, "Room capacity must be at least 1");
}

const allowedRoomTypes = [
  "single",
  "double",
  "deluxe",
  "suite",
];

if (!allowedRoomTypes.includes(roomType.toLowerCase())) {
  return sendResponse(res, 400, "Invalid room type");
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
      roomNumber: roomNumber.trim(),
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

    const userRole = req.user?.role?.roleName;

    // Public visitors and customers can see only
    // available and active rooms
    if (!req.user || userRole === "customer") {
      filter.status = "available";
      filter.isActive = true;
    }

    const rooms = await Room.find(filter)
      .populate({
        path: "hotel",
        select: "hotelName hotelCode status",
      })
      .sort({ createdAt: -1 });

    // Public visitors and customers can see rooms
    // of active hotels only
    const filteredRooms =
      !req.user || userRole === "customer"
        ? rooms.filter(
            (room) => room.hotel?.status === "active"
          )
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
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendResponse(res, 400, "Invalid room ID");
    }

    const room = await Room.findById(id)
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
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendResponse(res, 400, "Invalid room ID");
    }

    const allowedFields = [
      "roomNumber",
      "floor",
      "roomType",
      "pricePerNight",
      "capacity",
      "description",
      "amenities",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // Find existing room
   const existingRoom = await Room.findById(id).populate("hotel");

    if (!existingRoom) {
      return sendResponse(res, 404, "Room not found");
    }

    // Validate room number
    if (updates.roomNumber !== undefined) {
      if (
        typeof updates.roomNumber !== "string" ||
        !updates.roomNumber.trim()
      ) {
        return sendResponse(res, 400, "Valid room number is required");
      }

      updates.roomNumber = updates.roomNumber.trim();

      // Check duplicate room number in same hotel
      const duplicateRoom = await Room.findOne({
        hotel: existingRoom.hotel,
        roomNumber: updates.roomNumber,
        _id: { $ne: id },
      });

      if (duplicateRoom) {
        return sendResponse(
          res,
          409,
          "Room number already exists in this hotel"
        );
      }
    }

    if (updates.floor !== undefined) {
  if (
    !Number.isInteger(Number(updates.floor)) ||
    Number(updates.floor) < 1 ||
    Number(updates.floor) > existingRoom.hotel.totalFloors
  ) {
    return sendResponse(
      res,
      400,
      `Floor must be between 1 and ${existingRoom.hotel.totalFloors}`
    );
  }
}

if (updates.pricePerNight !== undefined) {
  if (
    !Number.isFinite(Number(updates.pricePerNight)) ||
    Number(updates.pricePerNight) < 0
  ) {
    return sendResponse(
      res,
      400,
      "Price per night must be a valid non-negative number"
    );
  }
}
if (updates.capacity !== undefined) {
  if (
    !Number.isInteger(Number(updates.capacity)) ||
    Number(updates.capacity) < 1
  ) {
    return sendResponse(
      res,
      400,
      "Room capacity must be at least 1"
    );
  }
}

if (updates.roomType !== undefined) {
  const allowedRoomTypes = [
    "single",
    "double",
    "deluxe",
    "suite",
  ];

  if (
    typeof updates.roomType !== "string" ||
    !allowedRoomTypes.includes(updates.roomType.toLowerCase())
  ) {
    return sendResponse(res, 400, "Invalid room type");
  }

  updates.roomType = updates.roomType.toLowerCase();
}
    const room = await Room.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate("hotel", "hotelName hotelCode")
      .populate("createdBy", "name email");

    return sendResponse(res, 200, "Room updated successfully", room);
  } catch (error) {
    next(error);
  }
};


const updateRoomStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendResponse(res, 400, "Invalid room ID");
    }

    // Allowed room statuses
    const allowedStatuses = [
      "available",
      "occupied",
      "maintenance",
      "cleaning",
    ];

    // Validate status
    if (
      typeof status !== "string" ||
      !allowedStatuses.includes(status)
    ) {
      return sendResponse(res, 400, "Invalid room status");
    }

// Check active check-in before making room available
if (status === "available") {
  const activeBooking = await Booking.findOne({
    room: id,
    bookingStatus: "checked_in",
  });

  if (activeBooking) {
    return sendResponse(
      res,
      400,
      "Room cannot be marked available because an active booking exists"
    );
  }
}

    const room = await Room.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!room) {
      return sendResponse(res, 404, "Room not found");
    }

    return sendResponse(
      res,
      200,
      "Room status updated successfully",
      room
    );
  } catch (error) {
    next(error);
  }
};

// DELETE ROOM

const deleteRoom = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendResponse(res, 400, "Invalid room ID");
    }

const existingRoom = await Room.findById(id);

if (!existingRoom) {
  return sendResponse(res, 404, "Room not found");
}

if (existingRoom.status === "occupied") {
  return sendResponse(
    res,
    400,
    "Occupied room cannot be deleted"
  );
}

    // Check existing booking history
    const existingBooking = await Booking.findOne({ room: id });

    if (existingBooking) {
      return sendResponse(
        res,
        400,
        "Room cannot be deleted because booking records exist",
      );
    }

    const room = await Room.findByIdAndDelete(id);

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
  updateRoomStatus,
  deleteRoom,
};
