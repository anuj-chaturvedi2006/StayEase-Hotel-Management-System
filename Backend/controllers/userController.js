const sendResponse = require("../utils/apiResponse");

// Get Logged-in User Profile
const getMyProfile = async (req, res, next) => {
  try {
    const user = req.user;

    return sendResponse(res, 200, "Profile fetched successfully", {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status,
      isEmailVerified: user.isEmailVerified,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyProfile,
};