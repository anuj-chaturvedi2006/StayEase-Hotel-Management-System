const mongoose = require("mongoose");
const Role = require("../models/Role");
const env = require("../config/env");

const defaultRoles = [
  {
    roleName: "super_admin",
    description: "Full system access",
    permissions: ["*"],
    isSystemRole: true,
  },
  {
    roleName: "manager",
    description: "Hotel management access",
    permissions: [
  "dashboard.view",
  "booking.view",
  "booking.create",
  "booking.cancel",
  "booking.manage",
  "room.manage",
  "staff.view",
  "customer.view",
  "hotel.view",
],
    isSystemRole: true,
  },
  {
    roleName: "receptionist",
    description: "Front desk and booking management",
    permissions: [
      "dashboard.view",
      "booking.create",
      "booking.view",
      "booking.update",
      "customer.view",
      "hotel.view",
    ],
    isSystemRole: true,
  },
  {
    roleName: "housekeeping",
    description: "Room cleaning and housekeeping management",
    permissions: [
      "dashboard.view",
      "room.view",
      "room.update_status",
    ],
    isSystemRole: true,
  },
  {
    roleName: "customer",
    description: "Hotel customer access",
    permissions: [
      "profile.view",
      "profile.update",
      "booking.create",
      "booking.view",
      "booking.cancel",
      "hotel.view",
    ],
    isSystemRole: true,
  },
];

const seedRoles = async () => {
  try {
    await mongoose.connect(env.MONGO_URI);
    console.log("MongoDB Connected");

    for (const role of defaultRoles) {
      await Role.findOneAndUpdate(
        { roleName: role.roleName },
        { $setOnInsert: role },
        { upsert: true, new: true }
      );
    }

    console.log("Default Roles Created Successfully");
  } catch (error) {
    console.error("Seed Roles Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedRoles();