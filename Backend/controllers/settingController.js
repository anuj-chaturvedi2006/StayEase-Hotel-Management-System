
const Setting = require("../models/Setting");

// Get Settings
const getSettings = async (req, res, next) => {
  try {
    let settings = await Setting.findOne();

    if (!settings) {
      settings = await Setting.create({});
    }

    return res.status(200).json({
      success: true,
      message: "Settings fetched successfully",
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

// Update Settings
const updateSettings = async (req, res, next) => {
  try {
    const {
      systemName,
      supportEmail,
      contactPhone,
      currency,
      businessAddress,
      checkInTime,
      checkOutTime,
      maxBookingDays,
      cancellationWindow,
      notifications,
    } = req.body;

    const updateData = {};

    if (systemName !== undefined) updateData.systemName = systemName;
    if (supportEmail !== undefined) updateData.supportEmail = supportEmail;
    if (contactPhone !== undefined) updateData.contactPhone = contactPhone;
    if (currency !== undefined) updateData.currency = currency;
    if (businessAddress !== undefined) updateData.businessAddress = businessAddress;
    if (checkInTime !== undefined) updateData.checkInTime = checkInTime;
    if (checkOutTime !== undefined) updateData.checkOutTime = checkOutTime;
    if (maxBookingDays !== undefined) updateData.maxBookingDays = maxBookingDays;
    if (cancellationWindow !== undefined) updateData.cancellationWindow = cancellationWindow;

    if (notifications !== undefined) {
      Object.entries(notifications).forEach(([key, value]) => {
        const allowedKeys = [
          "newBooking",
          "bookingCancellation",
          "payment",
          "newUserRegistration",
          "email",
        ];

        if (allowedKeys.includes(key) && typeof value === "boolean") {
          updateData[`notifications.${key}`] = value;
        }
      });
    }

    const settings = await Setting.findOneAndUpdate(
      {},
      { $set: updateData },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Settings updated successfully",
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSettings,
  updateSettings,
};
