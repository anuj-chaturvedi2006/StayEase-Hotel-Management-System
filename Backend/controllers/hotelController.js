
const Hotel = require("../models/Hotel");
const sendResponse = require("../utils/apiResponse");

// Create Hotel
const createHotel = async (req, res, next) => {
  try {
    const {
      hotelName,
      hotelCode,
      description,
      contactPerson,
      email,
      phone,
      address,
      facilities,
      totalFloors,
      checkInTime,
      checkOutTime,
    } = req.body;

    if (
      !hotelName ||
      !hotelCode ||
      !contactPerson ||
      !email ||
      !phone ||
      !address?.street ||
      !address?.city ||
      !address?.state ||
      !address?.pincode ||
      !totalFloors
    ) {
      return sendResponse(res, 400, "Please provide all required fields");
    }

    const existingHotel = await Hotel.findOne({
      hotelCode: hotelCode.trim().toUpperCase(),
    });

    if (existingHotel) {
      return sendResponse(res, 409, "Hotel code already exists");
    }

    const hotel = await Hotel.create({
      hotelName,
      hotelCode,
      description,
      contactPerson,
      email,
      phone,
      address,
      facilities,
      totalFloors,
      checkInTime,
      checkOutTime,
      createdBy: req.user._id,
    });

    return sendResponse(res, 201, "Hotel created successfully", hotel);
  } catch (error) {
    next(error);
  }
};

// Get All Hotels
const getAllHotels = async (req, res, next) => {
  try {
    const hotels = await Hotel.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return sendResponse(
      res,
      200,
      "Hotels fetched successfully",
      hotels
    );
  } catch (error) {
    next(error);
  }
};

// Get Single Hotel
const getHotelById = async (req, res, next) => {
  try {
    const hotel = await Hotel.findById(req.params.id)
      .populate("createdBy", "name email");

    if (!hotel) {
      return sendResponse(res, 404, "Hotel not found");
    }

    return sendResponse(res, 200, "Hotel fetched successfully", hotel);
  } catch (error) {
    next(error);
  }
};

// Update Hotel
const updateHotel = async (req, res, next) => {
  try {
    const hotel = await Hotel.findById(req.params.id);

    if (!hotel) {
      return sendResponse(res, 404, "Hotel not found");
    }

    const allowedFields = [
      "hotelName",
      "description",
      "contactPerson",
      "email",
      "phone",
      "address",
      "facilities",
      "totalFloors",
      "checkInTime",
      "checkOutTime",
      "status",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        hotel[field] = req.body[field];
      }
    });

    await hotel.save();

    return sendResponse(res, 200, "Hotel updated successfully", hotel);
  } catch (error) {
    next(error);
  }
};

// Delete Hotel
const deleteHotel = async (req, res, next) => {
  try {
    const hotel = await Hotel.findById(req.params.id);

    if (!hotel) {
      return sendResponse(res, 404, "Hotel not found");
    }

    await hotel.deleteOne();

    return sendResponse(res, 200, "Hotel deleted successfully");
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createHotel,
  getAllHotels,
  getHotelById,
  updateHotel,
  deleteHotel,
};
