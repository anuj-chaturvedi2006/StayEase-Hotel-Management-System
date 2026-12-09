
const Booking = require("../models/Booking");
const Hotel = require("../models/Hotel");
const Room = require("../models/Room");
const User = require("../models/User");

const sendResponse = require("../utils/apiResponse");
const createBooking = async (req, res, next) => {
  try {
    const {
      hotel,
      room,
      customer,
      checkInDate,
      checkOutDate,
      adults,
      children,
      specialRequests,
    } = req.body;

    const customerId =
  req.user.role?.roleName === "customer"
    ? req.user._id
    : customer;

    // Required fields validation
    if (
      !hotel ||
      !room ||
      !customerId ||
      !checkInDate ||
      !checkOutDate ||
      adults === undefined
    ) {
      return sendResponse(res, 400, "All required fields are required");
    }

    // Validate dates
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    if (
      Number.isNaN(checkIn.getTime()) ||
      Number.isNaN(checkOut.getTime()) ||
      checkOut <= checkIn
    ) {
      return sendResponse(res, 400, "Invalid check-in or check-out dates");
    }

    if (!Number.isInteger(adults) || adults < 1) {
      return sendResponse(res, 400, "At least one adult is required");
    }

    const childCount = children === undefined ? 0 : children;

    if (!Number.isInteger(childCount) || childCount < 0) {
      return sendResponse(res, 400, "Invalid children count");
    }

    // Check hotel
    const hotelExists = await Hotel.findById(hotel);

    if (!hotelExists || hotelExists.status !== "active") {
      return sendResponse(res, 404, "Active hotel not found");
    }

    // Check room
    const roomExists = await Room.findOne({
      _id: room,
      hotel,
      isActive: true,
      status: "available",
    });

    if (!roomExists) {
      return sendResponse(res, 404, "Available room not found in this hotel");
    }

    // Check customer
    const customerExists = await User.findById(customerId);

    if (!customerExists || customerExists.status !== "active") {
      return sendResponse(res, 404, "Active customer not found");
    }

    // Check guest capacity
    if (adults + childCount > roomExists.capacity) {
      return sendResponse(res, 400, "Guest count exceeds room capacity");
    }

    // Prevent overlapping bookings
    const overlappingBooking = await Booking.findOne({
      room,
      bookingStatus: {
        $in: ["pending", "confirmed", "checked_in"],
      },
      checkInDate: { $lt: checkOut },
      checkOutDate: { $gt: checkIn },
    });

    if (overlappingBooking) {
      return sendResponse(
        res,
        409,
        "Room is already booked for the selected dates"
      );
    }

    // Calculate booking amount
    const millisecondsPerDay = 24 * 60 * 60 * 1000;

    const totalNights = Math.ceil(
      (checkOut - checkIn) / millisecondsPerDay
    );

    const pricePerNight = roomExists.pricePerNight;
    const totalAmount = totalNights * pricePerNight;

    // Generate booking ID
    const bookingId = `STY-${Date.now()}`;

    // Create booking
    const booking = await Booking.create({
      bookingId,
      hotel,
      room,
      customer: customerId,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      adults,
      children: childCount,
      totalNights,
      pricePerNight,
      totalAmount,
      specialRequests,
      bookedBy: req.user._id,
    });

    return sendResponse(
      res,
      201,
      "Booking created successfully",
      booking
    );
  } catch (error) {
    next(error);
  }
};
// Get All Bookings (Super Admin)

// Get All Bookings with Search, Filters and Pagination
const getAllBookings = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      bookingStatus,
      paymentStatus,
      hotel,
      search,
      checkInFrom,
      checkInTo,
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(100, Math.max(1, Number(limit) || 10));

    const filter = {};

    // Booking Status Filter
    if (bookingStatus) {
      filter.bookingStatus = bookingStatus;
    }

    // Payment Status Filter
    if (paymentStatus) {
      filter.paymentStatus = paymentStatus;
    }

    // Hotel Filter
    if (hotel) {
      filter.hotel = hotel;
    }

    // Check-in Date Filter
    if (checkInFrom || checkInTo) {
      filter.checkInDate = {};

      if (checkInFrom) {
        const fromDate = new Date(checkInFrom);

        if (Number.isNaN(fromDate.getTime())) {
          return sendResponse(res, 400, "Invalid check-in start date");
        }

        filter.checkInDate.$gte = fromDate;
      }

      if (checkInTo) {
        const toDate = new Date(checkInTo);

        if (Number.isNaN(toDate.getTime())) {
          return sendResponse(res, 400, "Invalid check-in end date");
        }

        toDate.setUTCHours(23, 59, 59, 999);
        filter.checkInDate.$lte = toDate;
      }
    }

    // Customer Name / Email Search
    if (search && search.trim()) {
      const matchingCustomers = await User.find({
        $or: [
          { name: { $regex: search.trim(), $options: "i" } },
          { email: { $regex: search.trim(), $options: "i" } },
        ],
      }).select("_id");

      const customerIds = matchingCustomers.map(
        (customer) => customer._id
      );

      filter.$or = [
        { bookingId: { $regex: search.trim(), $options: "i" } },
        { customer: { $in: customerIds } },
      ];
    }

    // Total matching bookings
    const totalBookings = await Booking.countDocuments(filter);

    // Fetch paginated bookings
    const bookings = await Booking.find(filter)
      .populate("hotel", "hotelName hotelCode")
      .populate("room", "roomNumber roomType pricePerNight")
      .populate("customer", "name email phone")
      .populate("bookedBy", "name email")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit);

    return sendResponse(res, 200, "Bookings fetched successfully", {
      bookings,
      pagination: {
        currentPage,
        totalPages: Math.ceil(totalBookings / pageLimit),
        totalBookings,
        limit: pageLimit,
        hasNextPage: currentPage < Math.ceil(totalBookings / pageLimit),
        hasPrevPage: currentPage > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};


// Get Booking By ID


const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id)
      .populate("hotel", "hotelName hotelCode")
      .populate("room", "roomNumber roomType pricePerNight")
      .populate("customer", "name email phone")
      .populate("bookedBy", "name email");

    if (!booking) {
      return sendResponse(res, 404, "Booking not found");
    }

    // Customer can only access their own booking
    if (
      req.user.role?.roleName === "customer" &&
      booking.customer?._id.toString() !== req.user._id.toString()
    ) {
      return sendResponse(res, 403, "You are not authorized to view this booking");
    }

    return sendResponse(
      res,
      200,
      "Booking details fetched successfully",
      booking
    );
  } catch (error) {
    next(error);
  }
};


const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({
      customer: req.user._id,
    })
      .populate("hotel", "hotelName hotelCode")
      .populate("room", "roomNumber roomType pricePerNight")
      .sort({ createdAt: -1 });

    return sendResponse(
      res,
      200,
      "Your bookings fetched successfully",
      bookings
    );
  } catch (error) {
    next(error);
  }
};

// Update Booking Status
const updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { bookingStatus } = req.body;

    const allowedStatuses = [
      "pending",
      "confirmed",
      "checked_in",
      "checked_out",
      "cancelled",
    ];

    // Validate status
    if (!bookingStatus || !allowedStatuses.includes(bookingStatus)) {
      return sendResponse(res, 400, "Invalid booking status");
    }

    // Find booking
    const booking = await Booking.findById(id);

    if (!booking) {
      return sendResponse(res, 404, "Booking not found");
    }

    // Update status
    booking.bookingStatus = bookingStatus;

    await booking.save();

    return sendResponse(
      res,
      200,
      "Booking status updated successfully",
      booking
    );
  } catch (error) {
    next(error);
  }
};

// Cancel Booking

const cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id);

    if (!booking) {
      return sendResponse(res, 404, "Booking not found");
    }

    // Customer can cancel only their own booking
    if (
      req.user.role?.roleName === "customer" &&
      booking.customer.toString() !== req.user._id.toString()
    ) {
      return sendResponse(
        res,
        403,
        "You are not authorized to cancel this booking"
      );
    }

    if (booking.bookingStatus === "cancelled") {
      return sendResponse(res, 400, "Booking is already cancelled");
    }

    if (
      booking.bookingStatus === "checked_in" ||
      booking.bookingStatus === "checked_out"
    ) {
      return sendResponse(
        res,
        400,
        "This booking cannot be cancelled"
      );
    }

    booking.bookingStatus = "cancelled";

    await booking.save();

    return sendResponse(
      res,
      200,
      "Booking cancelled successfully",
      booking
    );
  } catch (error) {
    next(error);
  }
};


module.exports = { createBooking,getAllBookings,getBookingById,getMyBookings,updateBookingStatus,cancelBooking };
