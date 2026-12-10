
const Booking = require("../models/Booking");
const Room = require("../models/Room");
const Hotel = require("../models/Hotel");

// GET REPORTS
const getReports = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    // Date filter
    const dateFilter = {};

    if (startDate || endDate) {
      dateFilter.createdAt = {};

      if (startDate) {
        const start = new Date(startDate);
        if (isNaN(start.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date",
            data: null,
          });
        }
        start.setHours(0, 0, 0, 0);
        dateFilter.createdAt.$gte = start;
      }

      if (endDate) {
        const end = new Date(endDate);
        if (isNaN(end.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid end date",
            data: null,
          });
        }
        end.setHours(23, 59, 59, 999);
        dateFilter.createdAt.$lte = end;
      }

      if (
        startDate &&
        endDate &&
        dateFilter.createdAt.$gte > dateFilter.createdAt.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: "Start date cannot be after end date",
          data: null,
        });
      }
    }

    // Booking report
    const bookings = await Booking.find(dateFilter);

    const totalBookings = bookings.length;

    const bookingStatus = {
      pending: 0,
      confirmed: 0,
      checked_in: 0,
      checked_out: 0,
      cancelled: 0,
    };

    const paymentStatus = {
      pending: 0,
      paid: 0,
      failed: 0,
      refunded: 0,
    };

    let totalRevenue = 0;
    let pendingRevenue = 0;

    bookings.forEach((booking) => {
      bookingStatus[booking.bookingStatus] =
        (bookingStatus[booking.bookingStatus] || 0) + 1;

      paymentStatus[booking.paymentStatus] =
        (paymentStatus[booking.paymentStatus] || 0) + 1;

      if (
        booking.paymentStatus === "paid" &&
        booking.bookingStatus !== "cancelled"
      ) {
        totalRevenue += booking.totalAmount;
      }

      if (
        booking.paymentStatus === "pending" &&
        booking.bookingStatus !== "cancelled"
      ) {
        pendingRevenue += booking.totalAmount;
      }
    });

    // Hotel-wise performance
    const hotelPerformance = await Booking.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: "$hotel",
          totalBookings: { $sum: 1 },
          revenue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$paymentStatus", "paid"] },
                    { $ne: ["$bookingStatus", "cancelled"] },
                  ],
                },
                "$totalAmount",
                0,
              ],
            },
          },
        },
      },
      {
        $lookup: {
          from: "hotels",
          localField: "_id",
          foreignField: "_id",
          as: "hotel",
        },
      },
      { $unwind: { path: "$hotel", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          hotelId: "$_id",
          hotelName: "$hotel.hotelName",
          hotelCode: "$hotel.hotelCode",
          totalBookings: 1,
          revenue: 1,
        },
      },
      { $sort: { totalBookings: -1 } },
    ]);

    // Room occupancy report
    const roomStatus = await Room.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const occupancy = {
      available: 0,
      occupied: 0,
      maintenance: 0,
      cleaning: 0,
    };

    roomStatus.forEach((item) => {
      occupancy[item._id] = item.count;
    });

    const totalRooms = Object.values(occupancy).reduce(
      (sum, count) => sum + count,
      0
    );

    const occupiedPercentage =
      totalRooms > 0
        ? Number(((occupancy.occupied / totalRooms) * 100).toFixed(2))
        : 0;

    // Booking trend
    const bookingTrend = await Booking.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
            },
          },
          totalBookings: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Overall counts
    const totalHotels = await Hotel.countDocuments();
    const activeHotels = await Hotel.countDocuments({ status: "active" });

    return res.status(200).json({
      success: true,
      message: "Reports fetched successfully",
      data: {
        summary: {
          totalBookings,
          totalRevenue,
          pendingRevenue,
          totalHotels,
          activeHotels,
          totalRooms,
          occupiedPercentage,
        },
        bookingStatus,
        paymentStatus,
        occupancy,
        hotelPerformance,
        bookingTrend,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getReports };
