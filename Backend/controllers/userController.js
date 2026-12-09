const sendResponse = require("../utils/apiResponse");
const User = require("../models/User");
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
// Update Logged-in User Profile
const updateMyProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;

    // Validation
    if (!name || !name.trim()) {
      return sendResponse(res, 400, "Name is required");
    }

    if (!phone || !phone.trim()) {
      return sendResponse(res, 400, "Phone number is required");
    }

    // Update only logged-in user's profile
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        name: name.trim(),
        phone: phone.trim(),
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!updatedUser) {
      return sendResponse(res, 404, "User not found");
    }

    return sendResponse(
      res,
      200,
      "Profile updated successfully",
      {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
      }
    );
  } catch (error) {
    next(error);
  }
};

// Get All Customers (Super Admin)
const getAllCustomers = async (req, res, next) => {
  try {
    const customers = await User.find()
      .populate("role", "roleName")
      .select("name email phone status isEmailVerified createdAt")
      .sort({ createdAt: -1 });

    const filteredCustomers = customers.filter(
      (user) => user.role?.roleName === "customer"
    );

    return sendResponse(
      res,
      200,
      "Customers fetched successfully",
      filteredCustomers
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  getAllCustomers,
};