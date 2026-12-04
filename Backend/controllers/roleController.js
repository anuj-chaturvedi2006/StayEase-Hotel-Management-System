const mongoose =require("mongoose")
const User = require("../models/User");
const Role = require("../models/Role");
const sendResponse = require("../utils/apiResponse");
// Get All Roles
const getAllRoles = async (req, res, next) => {
  try {
    const roles = await Role.find().sort({ createdAt: -1 });

    return sendResponse(
      res,
      200,
      "Roles fetched successfully",
      roles
    );
  } catch (error) {
    next(error);
  }
};


// Create New Role
const createRole = async (req, res, next) => {
  try {
    const { roleName, description, permissions } = req.body;

    if (!roleName) {
      return sendResponse(res, 400, "Role name is required");
    }

    const normalizedRoleName = roleName.trim().toLowerCase();

    const existingRole = await Role.findOne({
      roleName: normalizedRoleName,
    });

    if (existingRole) {
      return sendResponse(res, 409, "Role already exists");
    }

    const role = await Role.create({
      roleName: normalizedRoleName,
      description: description || "",
      permissions: permissions || [],
      isSystemRole: false,
      isActive: true,
    });

    return sendResponse(res, 201, "Role created successfully", role);
  } catch (error) {
    next(error);
  }
};

// Update Role
const updateRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { roleName, description, permissions, isActive } = req.body;

    const role = await Role.findById(id);

    if (!role) {
      return sendResponse(res, 404, "Role not found");
    }

    // System roles cannot be renamed or deactivated
    if (role.isSystemRole) {
      if (roleName && roleName.trim().toLowerCase() !== role.roleName) {
        return sendResponse(res, 403, "System role name cannot be changed");
      }

      if (isActive === false) {
        return sendResponse(res, 403, "System role cannot be deactivated");
      }
    }

    if (roleName !== undefined) {
      const normalizedRoleName = roleName.trim().toLowerCase();

      const existingRole = await Role.findOne({
        roleName: normalizedRoleName,
        _id: { $ne: id },
      });

      if (existingRole) {
        return sendResponse(res, 409, "Role name already exists");
      }

      role.roleName = normalizedRoleName;
    }

    if (description !== undefined) {
      role.description = description;
    }

    if (permissions !== undefined) {
      role.permissions = permissions;
    }

    if (isActive !== undefined) {
      role.isActive = isActive;
    }

    await role.save();

    return sendResponse(res, 200, "Role updated successfully", role);
  } catch (error) {
    next(error);
  }
};


// Delete Role
const deleteRole = async (req, res, next) => {
  try {
    const { id } = req.params;

    const role = await Role.findById(id);

    if (!role) {
      return sendResponse(res, 404, "Role not found");
    }

    // System roles cannot be deleted
    if (role.isSystemRole) {
      return sendResponse(
        res,
        403,
        "System roles cannot be deleted"
      );
    }

    // Check whether any user is assigned to this role
    const User = require("../models/User");

    const assignedUser = await User.findOne({ role: id });

    if (assignedUser) {
      return sendResponse(
        res,
        400,
        "This role is assigned to users and cannot be deleted"
      );
    }

    await Role.findByIdAndDelete(id);

    return sendResponse(res, 200, "Role deleted successfully");
  } catch (error) {
    next(error);
  }
};

// Assign Role to User
const assignRole = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { roleId } = req.body;

    if (!roleId) {
      return sendResponse(res, 400, "Role ID is required");
    }

    if (
      !mongoose.Types.ObjectId.isValid(userId) ||
      !mongoose.Types.ObjectId.isValid(roleId)
    ) {
      return sendResponse(res, 400, "Invalid User ID or Role ID");
    }

    const user = await User.findById(userId);

    if (!user) {
      return sendResponse(res, 404, "User not found");
    }

    const role = await Role.findById(roleId);

    if (!role) {
      return sendResponse(res, 404, "Role not found");
    }

    if (!role.isActive) {
      return sendResponse(res, 400, "Cannot assign an inactive role");
    }

    user.role = role._id;

    await user.save();

    return sendResponse(res, 200, "Role assigned successfully", {
      userId: user._id,
      name: user.name,
      email: user.email,
      role: role.roleName,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllRoles,
  createRole,
  updateRole,
  deleteRole,
  assignRole
};