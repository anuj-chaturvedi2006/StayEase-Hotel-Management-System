
const Hotel = require("../models/Hotel");
const User = require("../models/User");
const Room = require("../models/Room");

const getDashboardStats = async (req, res) => {
  try {
    const [totalHotels, totalUsers, totalRooms] = await Promise.all([
      Hotel.countDocuments(),
      User.countDocuments(),
      Room.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics fetched successfully",
      data: {
        totalHotels,
        totalUsers,
        totalRooms,
        totalBookings: null,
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
