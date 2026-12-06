
"use client";

import { useEffect, useState } from "react";
import api from "../../../lib/api";

interface DashboardStats {
  totalHotels: number;
  totalUsers: number;
  totalRooms: number;
  totalBookings: number | null;
}

export default function SuperAdminDashboard() {
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [stats, setStats] = useState<DashboardStats>({
    totalHotels: 0,
    totalUsers: 0,
    totalRooms: 0,
    totalBookings: null,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const menuItems = [
    "Dashboard",
    "Hotels",
    "Rooms",
    "Users",
    "Roles & Permissions",
    "Reports",
    "Settings",
  ];

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await api.get("/dashboard/stats", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setStats(response.data.data);
      } catch (error: any) {
        setError(
          error.response?.data?.message ||
            "Unable to load dashboard statistics"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  const statCards = [
    {
      title: "Total Hotels",
      value: stats.totalHotels,
      icon: "🏨",
    },
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: "👥",
    },
    {
      title: "Total Rooms",
      value: stats.totalRooms,
      icon: "🛏️",
    },
    {
      title: "Total Bookings",
      value: stats.totalBookings ?? "Coming Soon",
      icon: "📅",
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="hidden w-64 flex-col bg-slate-900 text-white md:flex">
        <div className="border-b border-slate-700 p-6">
          <h1 className="text-2xl font-bold text-blue-400">
            StayEase
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Hotel Management
          </p>
        </div>

        <nav className="flex-1 space-y-2 p-4">
          {menuItems.map((item) => (
            <button
              key={item}
              onClick={() => setActiveMenu(item)}
              className={`w-full rounded-lg px-4 py-3 text-left transition ${
                activeMenu === item
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:bg-slate-800"
              }`}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="border-t border-slate-700 p-4">
          <p className="text-sm text-gray-400">Logged in as</p>
          <p className="font-semibold">Super Admin</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">
        <header className="flex items-center justify-between bg-white px-6 py-5 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {activeMenu}
            </h2>
            <p className="text-sm text-gray-500">
              Welcome to StayEase Admin Panel
            </p>
          </div>

          <button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              window.location.href = "/login";
            }}
            className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600"
          >
            Logout
          </button>
        </header>

        <div className="p-6">
          <h3 className="mb-6 text-lg font-semibold text-gray-800">
            Dashboard Overview
          </h3>

          {loading && (
            <p className="mb-4 text-gray-500">
              Loading dashboard statistics...
            </p>
          )}

          {error && (
            <p className="mb-4 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((stat) => (
              <div
                key={stat.title}
                className="rounded-xl bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    {stat.title}
                  </p>
                  <span className="text-3xl">{stat.icon}</span>
                </div>

                <h3 className="mt-4 text-3xl font-bold text-gray-800">
                  {loading ? "..." : stat.value}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  Live database records
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-gray-800">
              Recent Activity
            </h3>

            <p className="text-sm text-gray-500">
              No recent activity available.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
