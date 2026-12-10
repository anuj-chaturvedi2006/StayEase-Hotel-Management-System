const env = require("./config/env");
const express = require("express");
const app = express();
const cors = require("cors");
const errorMiddleware = require("./middleware/errorMiddleware");
const notFoundMiddleware = require("./middleware/notFoundMiddleware");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const roleRoutes = require("./routes/roleRoutes");
const otpRoutes = require("./routes/otpRoutes");
const hotelRoutes = require("./routes/hotelRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const roomRoutes = require("./routes/roomRoutes");
const activityRoutes =require("./routes/activityRoutes")
const bookingRoutes =require("./routes/bookingRoutes")
const reportRoutes = require("./routes/reportRoutes");
const settingRoutes=require("./routes/settingRoutes")
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);

app.use("/api/roles", roleRoutes);

app.use("/api/otp", otpRoutes);   
app.use("/api/hotels", hotelRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/bookings",bookingRoutes)

app.use("/api/reports", reportRoutes);
app.use("/api/settings",settingRoutes)







app.use(notFoundMiddleware);
// Error Middleware (Always last)
app.use(errorMiddleware);


const PORT = env.PORT;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();