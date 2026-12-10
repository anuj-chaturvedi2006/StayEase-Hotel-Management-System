"use client";

import { useEffect, useState } from "react";
import api from "../../../lib/api";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general");

  interface Settings {
    _id?: string;
    systemName: string;
    supportEmail: string;
    contactPhone: string;
    currency: string;
    businessAddress: string;
    checkInTime: string;
    checkOutTime: string;
    maxBookingDays: number;
    cancellationWindow: number;
    notifications: {
      newBooking: boolean;
      bookingCancellation: boolean;
      payment: boolean;
      newUserRegistration: boolean;
      email: boolean;
    };
  }

  const defaultSettings: Settings = {
    systemName: "StayEase",
    supportEmail: "",
    contactPhone: "",
    currency: "INR",
    businessAddress: "",
    checkInTime: "12:00",
    checkOutTime: "11:00",
    maxBookingDays: 30,
    cancellationWindow: 24,
    notifications: {
      newBooking: true,
      bookingCancellation: true,
      payment: true,
      newUserRegistration: true,
      email: true,
    },
  };

  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const fetchSettings = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.get("/settings", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSettings(response.data.data);
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Unable to fetch settings");
    } finally {
      setSettingsLoading(false);
    }
  };
  const handleSettingChange = (
    field: keyof Settings,
    value: string | number,
  ) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }));
  };
  const handleNotificationChange = (
    field: keyof Settings["notifications"],
    checked: boolean,
  ) => {
    setSettings((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [field]: checked,
      },
    }));
  };
  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      setMessage("");

      const token = localStorage.getItem("token");

      const response = await api.put("/settings", settings, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSettings(response.data.data);
      setMessage("Settings saved successfully!");
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Unable to save settings");
    } finally {
      setSaving(false);
    }
  };
  const handleChangePassword = async () => {
    try {
      setPasswordSaving(true);
      setPasswordMessage("");
      setPasswordError("");

      const token = localStorage.getItem("token");

      const response = await api.put(
        "/auth/change-password",
        {
          currentPassword,
          newPassword,
          confirmPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setPasswordMessage(
        response.data.message || "Password changed successfully",
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      setPasswordError(
        error.response?.data?.message || "Unable to change password",
      );
    } finally {
      setPasswordSaving(false);
    }
  };
  useEffect(() => {
    fetchSettings();
  }, []);

  const tabs = [
    { id: "general", label: "General Settings", icon: "⚙️" },
    { id: "booking", label: "Booking Settings", icon: "📅" },
    { id: "notifications", label: "Notifications", icon: "🔔" },
    { id: "security", label: "Security", icon: "🔒" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Tabs */}
        <div className="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm h-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold mb-1 transition ${
                activeTab === tab.id
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          {activeTab === "general" && (
            <div>
              <h3 className="text-lg font-bold text-slate-800">
                General Settings
              </h3>
              <p className="text-sm text-slate-500 mt-1 mb-6">
                Configure your hotel management system information.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">
                    System Name
                  </label>
                  <input
                    value={settings.systemName}
                    onChange={(e) =>
                      handleSettingChange("systemName", e.target.value)
                    }
                    defaultValue="StayEase"
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">
                    Support Email
                  </label>
                  <input
                    type="email"
                    value={settings.supportEmail}
                    onChange={(e) =>
                      handleSettingChange("supportEmail", e.target.value)
                    }
                    placeholder="support@stayease.com"
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={settings.contactPhone}
                    onChange={(e) =>
                      handleSettingChange("contactPhone", e.target.value)
                    }
                    placeholder="+91 9876543210"
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">
                    Currency
                  </label>
                  <select
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none"
                    value={settings.currency}
                    onChange={(e) =>
                      handleSettingChange("currency", e.target.value)
                    }
                  >
                    <option value="INR">Indian Rupee (INR ₹)</option>
                    <option value="USD">US Dollar (USD $)</option>
                    <option value="EUR">Euro (EUR €)</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-600 mb-2">
                    Business Address
                  </label>
                  <textarea
                    value={settings.businessAddress}
                    onChange={(e) =>
                      handleSettingChange("businessAddress", e.target.value)
                    }
                    rows={3}
                    placeholder="Enter business address"
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "booking" && (
            <div>
              <h3 className="text-lg font-bold text-slate-800">
                Booking Settings
              </h3>
              <p className="text-sm text-slate-500 mt-1 mb-6">
                Configure default booking preferences.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">
                    Default Check-in Time
                  </label>
                  <input
                    type="time"
                    value={settings.checkInTime}
                    onChange={(e) =>
                      handleSettingChange("checkInTime", e.target.value)
                    }
                    defaultValue="12:00"
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">
                    Default Check-out Time
                  </label>
                  <input
                    type="time"
                    value={settings.checkOutTime}
                    onChange={(e) =>
                      handleSettingChange("checkOutTime", e.target.value)
                    }
                    defaultValue="11:00"
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">
                    Maximum Booking Days
                  </label>
                  <input
                    type="number"
                    value={settings.maxBookingDays}
                    onChange={(e) =>
                      handleSettingChange(
                        "maxBookingDays",
                        Number(e.target.value),
                      )
                    }
                    defaultValue={30}
                    min={1}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">
                    Cancellation Window (Hours)
                  </label>
                  <input
                    type="number"
                    value={settings.cancellationWindow}
                    onChange={(e) =>
                      handleSettingChange(
                        "cancellationWindow",
                        Number(e.target.value),
                      )
                    }
                    defaultValue={24}
                    min={0}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div>
              <h3 className="text-lg font-bold text-slate-800">
                Notification Settings
              </h3>
              <p className="text-sm text-slate-500 mt-1 mb-6">
                Manage system notification preferences.
              </p>

              {[
                {
                  label: "New Booking Notifications",
                  field: "newBooking" as const,
                },
                {
                  label: "Booking Cancellation Alerts",
                  field: "bookingCancellation" as const,
                },
                {
                  label: "Payment Notifications",
                  field: "payment" as const,
                },
                {
                  label: "New User Registration Alerts",
                  field: "newUserRegistration" as const,
                },
                {
                  label: "Email Notifications",
                  field: "email" as const,
                },
              ].map((item) => (
                <div
                  key={item.field}
                  className="flex items-center justify-between py-4 border-b border-slate-100"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-700">
                      {item.label}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Enable or disable this notification.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={settings.notifications[item.field]}
                    onChange={(e) =>
                      handleNotificationChange(item.field, e.target.checked)
                    }
                    className="w-5 h-5 accent-slate-900"
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === "security" && (
            <div>
              <h3 className="text-lg font-bold text-slate-800">
                Security Settings
              </h3>

              <p className="text-sm text-slate-500 mt-1 mb-6">
                Manage your account security and password.
              </p>

              <div className="space-y-5 mb-8">
                {[
                  "JWT Authentication",
                  "Role-Based Access Control",
                  "Password Protection",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center justify-between border-b border-slate-100 pb-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-700">
                        {item}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        Security feature enabled in the system.
                      </p>
                    </div>

                    <span className="text-xs font-semibold bg-green-50 text-green-700 px-3 py-1.5 rounded-full">
                      Enabled
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-200 pt-6">
                <h4 className="text-base font-bold text-slate-800 mb-5">
                  Change Password
                </h4>

                <div className="space-y-4 max-w-xl">
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-2">
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-2">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-2">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm"
                    />
                  </div>

                  {passwordMessage && (
                    <p className="text-sm text-green-600 font-medium">
                      {passwordMessage}
                    </p>
                  )}

                  {passwordError && (
                    <p className="text-sm text-red-600 font-medium">
                      {passwordError}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleChangePassword}
                    disabled={passwordSaving}
                    className="bg-slate-900 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-slate-700 disabled:opacity-50"
                  >
                    {passwordSaving ? "Updating..." : "Update Password"}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end mt-8 pt-5 border-t border-slate-100">
            <button
              type="button"
              onClick={handleSaveSettings}
              disabled={saving}
              className="bg-slate-900 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-slate-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Settings"}
            </button>
            {message && (
              <p className="text-sm font-medium text-center mb-4 text-green-600">
                {message}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
