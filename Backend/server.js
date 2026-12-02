const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test API
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "StayEase Backend Running Successfully"
  });
});

// Server
const PORT = process.env.PORT || 2002;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});