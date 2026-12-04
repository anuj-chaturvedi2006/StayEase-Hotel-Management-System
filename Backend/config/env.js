const dotenv = require("dotenv");

dotenv.config();

const env = {
  PORT: process.env.PORT || 2006,
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  NODE_ENV: process.env.NODE_ENV || "development",
};

module.exports = env;