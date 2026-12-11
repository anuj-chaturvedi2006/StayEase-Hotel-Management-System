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
     role: user.role
  ? {
      roleName: user.role.roleName,
    }
  : null,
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
    ).select("name email phone role status isEmailVerified isPhoneVerified lastLogin createdAt");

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


// Get All Users (Super Admin)
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .populate("role", "roleName")
      .select("-password")
      .sort({ createdAt: -1 });

    return sendResponse(
      res,
      200,
      "All users fetched successfully",
      users
    );
  } catch (error) {
    next(error);
  }
};


const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["active", "inactive", "blocked"];

    // Validate status
    if (!allowedStatuses.includes(status)) {
      return sendResponse(res, 400, "Invalid user status");
    }

    // Find user
    const user = await User.findById(id).populate("role", "roleName");

    if (!user) {
      return sendResponse(res, 404, "User not found");
    }

    // Super Admin cannot change own status
    if (user._id.toString() === req.user._id.toString()) {
      return sendResponse(
        res,
        403,
        "You cannot change your own status"
      );
    }

    // Super Admin cannot change another Super Admin's status
    if (user.role?.roleName === "super_admin") {
      return sendResponse(
        res,
        403,
        "You cannot change another Super Admin's status"
      );
    }

    user.status = status;
    await user.save();

    return sendResponse(
      res,
      200,
      "User status updated successfully",
      {
        id: user._id,
        name: user.name,
        email: user.email,
        status: user.status,
      }
    );
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getMyProfile,
  updateMyProfile,
  getAllCustomers,
  getAllUsers,
  updateUserStatus
};