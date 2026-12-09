
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "../../../lib/api";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: any;
  status: string;
  isEmailVerified: boolean;
  lastLogin: string;
  createdAt: string;
}

export default function MyProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        }

        const response = await api.get("/users/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const user = response.data.data;

        setProfile(user);
        setName(user.name || "");
        setPhone(user.phone || "");
      } catch (err: any) {
        setError(err.response?.data?.message || "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  const handleEdit = () => {
    if (!profile) return;

    setName(profile.name || "");
    setPhone(profile.phone || "");
    setError("");
    setSuccess("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    if (!profile) return;

    setName(profile.name || "");
    setPhone(profile.phone || "");
    setError("");
    setIsEditing(false);
  };

  const handleUpdateProfile = async () => {
    try {
      setError("");
      setSuccess("");

      if (!name.trim()) {
        setError("Name is required.");
        return;
      }

      if (!/^\d{10}$/.test(phone.trim())) {
        setError("Please enter a valid 10-digit phone number.");
        return;
      }

      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      setSaving(true);

      const response = await api.put(
        "/users/profile",
        {
          name: name.trim(),
          phone: phone.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProfile((prev) =>
        prev
          ? {
              ...prev,
              name: response.data.data.name,
              phone: response.data.data.phone,
            }
          : prev
      );

      setIsEditing(false);
      setSuccess("Profile updated successfully!");
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-gray-600">
        Loading profile...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <p className="text-red-600">{error || "Profile not found."}</p>

        <button
          onClick={() => router.push("/customer/dashboard")}
          className="rounded-lg bg-blue-600 px-5 py-2 text-white"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          My Profile
        </h1>
        <p className="mt-2 text-gray-500">
          Manage your personal account information.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

        {/* Profile Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white">
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-3xl font-bold text-blue-600">
              {profile.name?.charAt(0).toUpperCase()}
            </div>

            <div>
              <h2 className="text-2xl font-bold">{profile.name}</h2>
              <p className="mt-1 text-blue-100">{profile.email}</p>

              <span className="mt-3 inline-block rounded-full bg-white/20 px-3 py-1 text-xs capitalize">
                {typeof profile.role === "object"
                  ? profile.role?.roleName
                  : profile.role}
              </span>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">

          {/* Personal Information */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xl font-bold text-gray-900">
              Personal Information
            </h3>

            {!isEditing && (
              <button
                onClick={handleEdit}
                className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700"
              >
                Edit Profile
              </button>
            )}
          </div>

          {success && (
            <div className="mb-5 rounded-lg bg-green-100 p-3 text-sm font-medium text-green-700">
              {success}
            </div>
          )}

          {error && (
            <div className="mb-5 rounded-lg bg-red-100 p-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="grid gap-6 sm:grid-cols-2">

            {/* Full Name */}
            <div>
              <p className="text-sm text-gray-500">Full Name</p>

              {isEditing ? (
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Enter your name"
                />
              ) : (
                <p className="mt-2 font-semibold text-gray-900">
                  {profile.name || "Not available"}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <p className="text-sm text-gray-500">Email Address</p>
              <p className="mt-2 font-semibold text-gray-900">
                {profile.email || "Not available"}
              </p>

              {isEditing && (
                <p className="mt-1 text-xs text-gray-400">
                  Email cannot be changed here.
                </p>
              )}
            </div>

            {/* Phone */}
            <div>
              <p className="text-sm text-gray-500">Phone Number</p>

              {isEditing ? (
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/\D/g, ""))
                  }
                  className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Enter 10-digit phone number"
                />
              ) : (
                <p className="mt-2 font-semibold text-gray-900">
                  {profile.phone || "Not available"}
                </p>
              )}
            </div>

            {/* Account Status */}
            <div>
              <p className="text-sm text-gray-500">Account Status</p>
              <span className="mt-2 inline-block rounded-full bg-green-100 px-3 py-1 text-sm font-semibold capitalize text-green-700">
                {profile.status}
              </span>
            </div>

            {/* Email Verification */}
            <div>
              <p className="text-sm text-gray-500">Email Verification</p>
              <span
                className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-semibold ${
                  profile.isEmailVerified
                    ? "bg-green-100 text-green-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {profile.isEmailVerified ? "Verified" : "Not Verified"}
              </span>
            </div>

            {/* Member Since */}
            <div>
              <p className="text-sm text-gray-500">Member Since</p>
              <p className="mt-2 font-semibold text-gray-900">
                {formatDate(profile.createdAt)}
              </p>
            </div>

            {/* Last Login */}
            <div>
              <p className="text-sm text-gray-500">Last Login</p>
              <p className="mt-2 font-semibold text-gray-900">
                {formatDate(profile.lastLogin)}
              </p>
            </div>

          </div>

          {/* Edit Actions */}
          {isEditing && (
            <div className="mt-8 flex flex-wrap gap-3 border-t border-gray-100 pt-6">
              <button
                onClick={handleUpdateProfile}
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                onClick={handleCancel}
                disabled={saving}
                className="rounded-xl border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Back Button */}
          <div className="mt-8 border-t border-gray-100 pt-6">
            <button
              onClick={() => router.push("/customer/dashboard")}
              className="rounded-xl bg-gray-800 px-6 py-3 font-semibold text-white hover:bg-gray-900"
            >
              Back to Dashboard
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
