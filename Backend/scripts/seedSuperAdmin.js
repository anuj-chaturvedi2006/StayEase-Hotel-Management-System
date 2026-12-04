    const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const env = require("../config/env");
const Role = require("../models/Role");
const seedSuperAdmin = async () => {
  try {
    await mongoose.connect(env.MONGO_URI);

    const existingAdmin = await User.findOne({
      role: "super_admin",
    });

    if (existingAdmin) {
      console.log("Super Admin already exists");
      return;
    }

    const hashedPassword = await bcrypt.hash(
      "stayEase@123",
      12
    );

    const superAdminRole = await Role.findOne({
  roleName: "super_admin",
});

if (!superAdminRole) {
  throw new Error("Super Admin role not found");
}

    const superAdmin = await User.create({
      name: "StayEase Super Admin",
      email: "admin@stayEase.com",
      phone: "9999999999",
      password: hashedPassword,
      role: superAdminRole._id,
      status: "active",
      isEmailVerified: true,
    });

    console.log("Super Admin Created Successfully");
    console.log("Email:", superAdmin.email);
  } catch (error) {
    console.error("Seed Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedSuperAdmin();