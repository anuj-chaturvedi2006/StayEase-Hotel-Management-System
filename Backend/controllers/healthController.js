const mongoose = require("mongoose");
const sendResponse = require("../utils/apiResponse");

const healthCheck = (req, res) => {
  const dbStatus =
    mongoose.connection.readyState === 1 ? "connected" : "disconnected";

  return sendResponse(res, 200, "StayEase API is healthy", {
    server: "running",
    database: dbStatus,
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date(),
  });
};

module.exports = { healthCheck };