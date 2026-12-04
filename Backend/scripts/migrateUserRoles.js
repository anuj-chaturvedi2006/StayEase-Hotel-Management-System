const mongoose = require("mongoose");
const User = require("../models/User");
const Role = require("../models/Role");
const env = require("../config/env");

const migrateUserRoles = async () => {
  try {
    await mongoose.connect(env.MONGO_URI);

    console.log("MongoDB Connected");

    const users = await User.collection.find({}).toArray();

    for (const user of users) {
      // Already migrated users skip karo
      if (user.role instanceof mongoose.Types.ObjectId) {
        continue;
      }

      const roleName = user.role || "customer";

      const role = await Role.findOne({
        roleName: roleName.toLowerCase(),
      });

      if (!role) {
        console.log(`Role not found for user: ${user.email}`);
        continue;
      }

      await User.collection.updateOne(
        { _id: user._id },
        {
          $set: {
            role: role._id,
          },
        }
      );

      console.log(`${user.email} migrated successfully`);
    }

    console.log("User Role Migration Completed");
  } catch (error) {
    console.error("Migration Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

migrateUserRoles();