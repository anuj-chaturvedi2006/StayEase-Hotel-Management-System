
const Hotel = require("../models/Hotel");
const sendResponse = require("../utils/apiResponse");
const Activity = require("../models/Activity");
const cloudinary = require("../config/cloudinary");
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

    // Parse multipart/form-data fields
const parsedAddress =
  typeof address === "string" ? JSON.parse(address) : address;

const parsedFacilities =
  typeof facilities === "string"
    ? JSON.parse(facilities)
    : facilities;
    if (
      !hotelName ||
      !hotelCode ||
      !contactPerson ||
      !email ||
      !phone ||
      !parsedAddress?.street ||
!parsedAddress?.city ||
!parsedAddress?.state ||
!parsedAddress?.pincode ||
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
      address: parsedAddress,
facilities: parsedFacilities,
      totalFloors,
      checkInTime,
      checkOutTime,

      // Cloudinary Image Details
      imageUrl: req.file?.path || "",
      imagePublicId: req.file?.filename || "",

      createdBy: req.user._id,
    });

    // Save hotel creation activity
    try {
      await Activity.create({
        action: "Hotel Created",
        description: `${req.user.name} created hotel ${hotel.hotelName}`,
        performedBy: req.user._id,
        entityType: "hotel",
        entityId: hotel._id,
      });
    } catch (activityError) {
      console.error("Hotel Activity Error:", activityError);
    }

    return sendResponse(
      res,
      201,
      "Hotel created successfully",
      hotel
    );
  } catch (error) {
    next(error);
  }
};


// Get All Hotels


const getAllHotels = async (req, res, next) => {
  try {
    // Public visitors and customers can see only active hotels
    let filter = { status: "active" };

    // Admin and manager can see all hotels
    if (
      req.user &&
      ["super_admin", "manager", "receptionist"].includes(
        req.user.role?.roleName || req.user.role
      )
    ) {
      filter = {};
    }

    const hotels = await Hotel.find(filter)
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
      "totalFloors",
      "checkInTime",
      "checkOutTime",
      "status",
    ];

    // Update normal fields
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        hotel[field] = req.body[field];
      }
    });

    // Parse address
    if (req.body.address !== undefined) {
      hotel.address =
        typeof req.body.address === "string"
          ? JSON.parse(req.body.address)
          : req.body.address;
    }

    // Parse facilities
    if (req.body.facilities !== undefined) {
      hotel.facilities =
        typeof req.body.facilities === "string"
          ? JSON.parse(req.body.facilities)
          : req.body.facilities;
    }

    // Store old image ID
    const oldImagePublicId = hotel.imagePublicId;

    // Update image if new image uploaded
    if (req.file) {
      hotel.imageUrl = req.file.path;
      hotel.imagePublicId = req.file.filename;
    }

    await hotel.save();

    // Delete old image after successful update
    if (req.file && oldImagePublicId) {
      try {
        await cloudinary.uploader.destroy(oldImagePublicId);
      } catch (imageError) {
        console.error("Old Hotel Image Delete Error:", imageError);
      }
    }

    return sendResponse(
      res,
      200,
      "Hotel updated successfully",
      hotel
    );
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

    // Store Cloudinary image ID
    const imagePublicId = hotel.imagePublicId;

    // Delete hotel from MongoDB
    await hotel.deleteOne();

    // Delete hotel image from Cloudinary
    if (imagePublicId) {
      try {
        await cloudinary.uploader.destroy(imagePublicId);
      } catch (imageError) {
        console.error("Hotel Image Delete Error:", imageError);
      }
    }

    return sendResponse(
      res,
      200,
      "Hotel deleted successfully"
    );
  } catch (error) {
    next(error);
  }
};

// Upload Hotel Gallery Images
const uploadHotelGallery = async (req, res, next) => {
  try {
    const { id } = req.params;

    const hotel = await Hotel.findById(id);

    if (!hotel) {
      return sendResponse(res, 404, "Hotel not found");
    }

    if (!req.files || req.files.length === 0) {
      return sendResponse(res, 400, "Please upload at least one image");
    }

    const galleryImages = req.files.map((file) => ({
      imageUrl: file.path,
      imagePublicId: file.filename,
    }));

    hotel.gallery.push(...galleryImages);

    await hotel.save();

    return sendResponse(
      res,
      200,
      "Hotel gallery images uploaded successfully",
      hotel.gallery
    );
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
  uploadHotelGallery
};
