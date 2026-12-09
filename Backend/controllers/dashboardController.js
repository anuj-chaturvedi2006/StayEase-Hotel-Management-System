
const Hotel = require("../models/Hotel");
const User = require("../models/User");
const Room = require("../models/Room");

const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();

    // Current month सहित last 6 months
    const startDate = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1)
    );

    const [
      totalHotels,
      totalUsers,
      totalRooms,
      roomStatusData,
      roomTypeData,
      roomTrendData,
    ] = await Promise.all([
      Hotel.countDocuments(),
      User.countDocuments(),
      Room.countDocuments(),

      Room.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      Room.aggregate([
        {
          $group: {
            _id: "$roomType",
            count: { $sum: 1 },
          },
        },
      ]),

      // Monthly room registration
      Room.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
      ]),
    ]);

    const statuses = [
      "available",
      "occupied",
      "maintenance",
      "cleaning",
    ];

    const roomStatusDistribution = statuses.map((status) => ({
      name: status,
      value:
        roomStatusData.find((item) => item._id === status)?.count || 0,
    }));

    const roomTypes = ["single", "double", "deluxe", "suite"];

    const roomTypeDistribution = roomTypes.map((type) => ({
      name: type,
      value:
        roomTypeData.find((item) => item._id === type)?.count || 0,
    }));

    // Fill all 6 months, including months with zero registrations
    const roomRegistrationTrend = [];

    for (let i = 0; i < 6; i++) {
      const date = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1)
      );

      const year = date.getUTCFullYear();
      const month = date.getUTCMonth() + 1;

      const matchedMonth = roomTrendData.find(
        (item) =>
          item._id.year === year && item._id.month === month
      );

      roomRegistrationTrend.push({
        month: date.toLocaleString("en-US", {
          month: "short",
          timeZone: "UTC",
        }),
        rooms: matchedMonth?.count || 0,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics fetched successfully",
      data: {
        totalHotels,
        totalUsers,
        totalRooms,
        totalBookings: null,
        roomStatusDistribution,
        roomTypeDistribution,
        roomRegistrationTrend,
      },
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard statistics",
      data: null,
    });
  }
};

module.exports = { getDashboardStats };
