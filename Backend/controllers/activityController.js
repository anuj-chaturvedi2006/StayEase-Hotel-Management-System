
const Activity = require("../models/Activity");

// Get Recent Activities
const getRecentActivities = async (req, res) => {
  try {
    const activities = await Activity.find()
      .populate("performedBy", "name email")
      .sort({ createdAt: -1 })
      .limit(10);

    return res.status(200).json({
      success: true,
      message: "Recent activities fetched successfully",
      data: activities,
    });
  } catch (error) {
    console.error("Recent Activities Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch recent activities",
      data: null,
    });
  }
};

module.exports = { getRecentActivities };
