
"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import api from "../../../lib/api";

interface ChartItem {
  name: string;
  value: number;
}

interface DashboardStats {
  totalHotels: number;
  totalUsers: number;
  totalRooms: number;
  totalBookings: number | null;
  roomStatusDistribution: ChartItem[];
  roomTypeDistribution: ChartItem[];
  roomRegistrationTrend: {
    month: string;
    rooms: number;
  }[];
}

export default function SuperAdminDashboard() {
  // Component ke andar:
const [currentYear, setCurrentYear] = useState<number | null>(null);

useEffect(() => {
  setCurrentYear(new Date().getFullYear());
}, []);
  const [stats, setStats] = useState<DashboardStats>({
    totalHotels: 0,
    totalUsers: 0,
    totalRooms: 0,
    totalBookings: null,

    roomStatusDistribution: [
      { name: "available", value: 0 },
      { name: "occupied", value: 0 },
      { name: "maintenance", value: 0 },
      { name: "cleaning", value: 0 },
    ],

    roomTypeDistribution: [
      { name: "single", value: 0 },
      { name: "double", value: 0 },
      { name: "deluxe", value: 0 },
      { name: "suite", value: 0 },
    ],

    roomRegistrationTrend: [
      { month: "Jul", rooms: 0 },
      { month: "Aug", rooms: 0 },
      { month: "Sep", rooms: 0 },
      { month: "Oct", rooms: 0 },
      { month: "Nov", rooms: 0 },
      { month: "Dec", rooms: 0 },
    ],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
      icon: "⌂",
      color: "bg-indigo-100 text-indigo-600",
      note: "Registered properties",
    },
    {
      title: "Total Rooms",
      value: stats.totalRooms,
      icon: "▤",
      color: "bg-amber-100 text-amber-600",
      note: "Rooms in your hotels",
    },
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: "♙",
      color: "bg-emerald-100 text-emerald-600",
      note: "Registered users",
    },
    {
      title: "Total Bookings",
      value: stats.totalBookings ?? "Coming Soon",
      icon: "▣",
      color: "bg-blue-100 text-blue-600",
      note: "Booking statistics",
    },
  ];

  const statusColors = [
    "#5145cd",
    "#e6a23c",
    "#22a06b",
    "#8b80e8",
  ];

  const typeColors = [
    "#5145cd",
    "#e6a23c",
    "#22a06b",
    "#a5a0e8",
  ];

  const statusLabels: Record<string, string> = {
    available: "Available",
    occupied: "Occupied",
    maintenance: "Maintenance",
    cleaning: "Cleaning",
  };

  const typeLabels: Record<string, string> = {
    single: "Single Room",
    double: "Double Room",
    deluxe: "Deluxe Room",
    suite: "Suite Room",
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">

      {/* Page Heading */}
      <div>
        <h2 className="text-2xl font-bold text-[#172033]">
          Dashboard Overview
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Monitor your hotel management activities.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                {stat.title}
              </p>

              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${stat.color}`}
              >
                {stat.icon}
              </div>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-[#172033]">
              {loading ? "..." : stat.value}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              {stat.note}
            </p>
          </div>
        ))}
      </div>

      {/* Analytics */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Hotel Overview */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-[#172033]">
                Hotel Overview
              </h3>
              <p className="mt-1 text-xs text-gray-400">
                Current database statistics
              </p>
            </div>

            <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600">
              Live Data
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">

            <div className="rounded-xl bg-[#f7f7ff] p-5">
              <p className="text-sm text-gray-500">
                Registered Hotels
              </p>
              <h3 className="mt-3 text-3xl font-bold text-indigo-600">
                {loading ? "..." : stats.totalHotels}
              </h3>
              <p className="mt-2 text-xs text-gray-400">
                Total properties in database
              </p>
            </div>

            <div className="rounded-xl bg-[#f0faf5] p-5">
              <p className="text-sm text-gray-500">
                Registered Users
              </p>
              <h3 className="mt-3 text-3xl font-bold text-emerald-600">
                {loading ? "..." : stats.totalUsers}
              </h3>
              <p className="mt-2 text-xs text-gray-400">
                Total users in database
              </p>
            </div>

            <div className="rounded-xl bg-[#fff9ed] p-5">
              <p className="text-sm text-gray-500">
                Total Rooms
              </p>
              <h3 className="mt-3 text-3xl font-bold text-amber-600">
                {loading ? "..." : stats.totalRooms}
              </h3>
              <p className="mt-2 text-xs text-gray-400">
                Rooms registered in properties
              </p>
            </div>

            <div className="rounded-xl bg-[#f3f7ff] p-5">
              <p className="text-sm text-gray-500">
                Total Bookings
              </p>
              <h3 className="mt-3 text-2xl font-bold text-blue-600">
                {loading
                  ? "..."
                  : stats.totalBookings ?? "Coming Soon"}
              </h3>
              <p className="mt-2 text-xs text-gray-400">
                Total booking records
              </p>
            </div>

          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#172033]">
              Recent Activity
            </h3>
            <span className="text-xs font-semibold text-indigo-600">
              Overview
            </span>
          </div>

          <div className="mt-8 flex min-h-[230px] flex-col items-center justify-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-3xl">
              ▤
            </div>

            <h4 className="mt-4 font-semibold text-gray-700">
              No recent activity
            </h4>

            <p className="mt-2 max-w-[220px] text-xs leading-5 text-gray-400">
              Your latest hotel, room and user activities will appear here.
            </p>
          </div>
        </div>

      </div>

      {/* Room Analytics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* Room Occupancy */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-[#172033]">
            Room Occupancy
          </h3>

          <p className="mt-1 text-xs text-gray-400">
            Distribution by current room status
          </p>

          <div className="mt-5 grid grid-cols-1 items-center gap-4 sm:grid-cols-2">

            <div className="relative h-[230px]">
              {stats.totalRooms > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.roomStatusDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={90}
                      paddingAngle={3}
                    >
                      {stats.roomStatusDistribution.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={statusColors[index % statusColors.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value, name) => [
                        value,
                        statusLabels[String(name)] || String(name),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full flex-col items-center justify-center rounded-xl bg-gray-50">
                  <span className="text-4xl">🛏️</span>
                  <p className="mt-3 text-sm font-semibold text-gray-600">
                    No rooms available
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Add rooms to see occupancy
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {stats.roomStatusDistribution.map((item, index) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{
                        backgroundColor:
                          statusColors[index % statusColors.length],
                      }}
                    />
                    <span className="text-xs text-gray-500">
                      {statusLabels[item.name] || item.name}
                    </span>
                  </div>

                  <span className="text-xs font-semibold text-gray-700">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* Room Type Distribution */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-[#172033]">
            Room Type Distribution
          </h3>

          <p className="mt-1 text-xs text-gray-400">
            Rooms grouped by category
          </p>

          <div className="mt-5 grid grid-cols-1 items-center gap-4 sm:grid-cols-2">

            <div className="relative h-[230px]">
              {stats.totalRooms > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.roomTypeDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={90}
                      paddingAngle={3}
                    >
                      {stats.roomTypeDistribution.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={typeColors[index % typeColors.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value, name) => [
                        value,
                        typeLabels[String(name)] || String(name),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full flex-col items-center justify-center rounded-xl bg-gray-50">
                  <span className="text-4xl">🏨</span>
                  <p className="mt-3 text-sm font-semibold text-gray-600">
                    No room types yet
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Add rooms to see distribution
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {stats.roomTypeDistribution.map((item, index) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{
                        backgroundColor:
                          typeColors[index % typeColors.length],
                      }}
                    />
                    <span className="text-xs text-gray-500">
                      {typeLabels[item.name] || item.name}
                    </span>
                  </div>

                  <span className="text-xs font-semibold text-gray-700">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>

          </div>
        </div>

      </div>

      {/* Room Registration Trend */}
      <div className="w-full rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-800">
            Room Registration Trend
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Monthly room registrations over the last 6 months
          </p>
        </div>

        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={stats.roomRegistrationTrend}
              margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

              <XAxis
                dataKey="month"
                tick={{ fill: "#6b7280", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fill: "#6b7280", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                contentStyle={{
                  borderRadius: "10px",
                  border: "1px solid #e5e7eb",
                }}
              />

              <Line
                type="monotone"
                dataKey="rooms"
                name="Rooms Registered"
                stroke="#5145cd"
                strokeWidth={3}
                dot={{ r: 5, fill: "#5145cd" }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-6">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-[#172033]">
            Quick Actions
          </h3>

          <p className="mt-1 text-xs text-gray-400">
            Manage your hotel operations
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

            <button
              onClick={() => {
                window.location.href = "/super-admin/hotels";
              }}
              className="rounded-xl border border-gray-100 bg-gray-50 p-5 text-left transition hover:border-indigo-200 hover:bg-indigo-50"
            >
              <span className="text-2xl">🏨</span>
              <p className="mt-3 text-sm font-semibold">Hotels</p>
              <p className="mt-1 text-xs text-gray-400">
                Manage properties
              </p>
            </button>

            <button
              onClick={() => {
                window.location.href = "/super-admin/rooms";
              }}
              className="rounded-xl border border-gray-100 bg-gray-50 p-5 text-left transition hover:border-indigo-200 hover:bg-indigo-50"
            >
              <span className="text-2xl">🛏️</span>
              <p className="mt-3 text-sm font-semibold">Rooms</p>
              <p className="mt-1 text-xs text-gray-400">
                Manage rooms
              </p>
            </button>

          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 pt-5 text-center text-xs text-gray-400">
       © {currentYear ?? ""}StayEase Hotel Management System
      </div>

    </div>
  );
}
