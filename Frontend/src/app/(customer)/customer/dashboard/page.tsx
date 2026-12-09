
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "../../../../lib/api";

interface Booking {
  _id: string;
  bookingId: string;
  hotel?: {
    hotelName: string;
  };
  room?: {
    roomNumber: string;
    roomType: string;
  };
  checkInDate: string;
  checkOutDate: string;
  bookingStatus: string;
  paymentStatus: string;
  totalAmount: number;
  createdAt: string;
}

export default function CustomerDashboard() {
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboardBookings();
  }, []);

  const fetchDashboardBookings = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      const response = await api.get("/bookings/my-bookings", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setBookings(response.data.data || []);
    } catch (error: any) {
      console.error("Dashboard booking error:", error);
      setError(
        error.response?.data?.message ||
          "Unable to load your bookings."
      );
    } finally {
      setLoading(false);
    }
  };

  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const totalBookings = bookings.length;

  const upcomingBookings = bookings.filter((booking) => {
    const checkIn = booking.checkInDate?.slice(0, 10);

    return (
      checkIn >= todayString &&
      ["pending", "confirmed"].includes(booking.bookingStatus)
    );
  }).length;

  const completedStays = bookings.filter(
    (booking) => booking.bookingStatus === "checked_out"
  ).length;

  const recentBookings = [...bookings]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const formatDate = (date: string) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
      case "checked_in":
      case "checked_out":
        return "bg-green-100 text-green-700";

      case "pending":
        return "bg-yellow-100 text-yellow-700";

      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <>
      {/* Welcome */}
      <section className="bg-gradient-to-r from-blue-950 to-blue-700 rounded-2xl p-8 md:p-10 text-white">
        <p className="text-blue-200 text-sm font-medium">
          WELCOME TO STAYEASE
        </p>

        <h1 className="text-3xl md:text-4xl font-bold mt-3">
          Your Next Stay Starts Here!
        </h1>

        <p className="text-blue-100 mt-3 max-w-xl">
          Discover comfortable hotels, explore available rooms and
          manage all your bookings from one place.
        </p>

        <button
          onClick={() => router.push("/hotels")}
          className="mt-7 bg-white text-blue-950 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50"
        >
          Explore Hotels →
        </button>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
        {[
          {
            title: "Total Bookings",
            value: totalBookings,
            icon: "📋",
          },
          {
            title: "Upcoming Bookings",
            value: upcomingBookings,
            icon: "🗓️",
          },
          {
            title: "Completed Stays",
            value: completedStays,
            icon: "✓",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm"
          >
            <div className="flex justify-between items-center">
              <p className="text-gray-500 text-sm">{item.title}</p>
              <span className="text-2xl">{item.icon}</span>
            </div>

            <h3 className="text-3xl font-bold text-gray-800 mt-4">
              {loading ? "..." : item.value}
            </h3>
          </div>
        ))}
      </section>

      {/* Quick Actions */}
      <section className="mt-10">
        <h2 className="text-xl font-bold text-gray-800">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
          <button
            onClick={() => router.push("/hotels")}
            className="bg-white border border-gray-200 rounded-xl p-6 text-left hover:shadow-md transition"
          >
            <span className="text-3xl">🏨</span>
            <h3 className="text-lg font-bold text-gray-800 mt-3">
              Book a Hotel
            </h3>
            <p className="text-sm text-gray-500 mt-2">
              Explore hotels and find your perfect room.
            </p>
            <span className="inline-block text-blue-700 font-semibold mt-4">
              Browse Hotels →
            </span>
          </button>

          <button
            onClick={() => router.push("/my-bookings")}
            className="bg-white border border-gray-200 rounded-xl p-6 text-left hover:shadow-md transition"
          >
            <span className="text-3xl">📅</span>
            <h3 className="text-lg font-bold text-gray-800 mt-3">
              My Bookings
            </h3>
            <p className="text-sm text-gray-500 mt-2">
              View and manage your hotel reservations.
            </p>
            <span className="inline-block text-blue-700 font-semibold mt-4">
              View Bookings →
            </span>
          </button>
        </div>
      </section>

      {/* Recent Bookings */}
      <section className="mt-10 bg-white border border-gray-100 rounded-xl p-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">
            Recent Bookings
          </h2>

          <button
            onClick={() => router.push("/my-bookings")}
            className="text-blue-700 text-sm font-semibold"
          >
            View All
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">
            Loading your bookings...
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-600">{error}</p>
            <button
              onClick={fetchDashboardBookings}
              className="mt-4 text-blue-700 font-semibold"
            >
              Try Again
            </button>
          </div>
        ) : recentBookings.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-4xl">🏨</span>
            <h3 className="text-lg font-semibold text-gray-700 mt-4">
              No Bookings Yet
            </h3>
            <p className="text-gray-500 text-sm mt-2">
              Your hotel reservations will appear here.
            </p>
            <button
              onClick={() => router.push("/hotels")}
              className="mt-5 bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium"
            >
              Find a Hotel
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {recentBookings.map((booking) => (
              <div
                key={booking._id}
                className="border border-gray-100 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <h3 className="font-bold text-gray-800">
                    {booking.hotel?.hotelName || "Hotel"}
                  </h3>

                  <p className="text-sm text-gray-500 mt-1">
                    Booking ID: {booking.bookingId}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    Room {booking.room?.roomNumber || "-"} ·{" "}
                    {booking.room?.roomType || "-"}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    {formatDate(booking.checkInDate)} -{" "}
                    {formatDate(booking.checkOutDate)}
                  </p>
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3">
                  <p className="font-bold text-gray-800">
                    ₹{booking.totalAmount?.toLocaleString("en-IN")}
                  </p>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusColor(
                      booking.bookingStatus
                    )}`}
                  >
                    {booking.bookingStatus.replace("_", " ")}
                  </span>

                  <button
                    onClick={() =>
                      router.push(
                        `/booking/confirmation/${booking._id}`
                      )
                    }
                    className="text-blue-700 text-sm font-semibold"
                  >
                    View Details →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
