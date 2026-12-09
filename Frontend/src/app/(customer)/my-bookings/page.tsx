
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "../../../lib/api";

interface Booking {
  _id: string;
  bookingId: string;
  hotel: {
    hotelName: string;
    hotelCode: string;
  };
  room: {
    roomNumber: string;
    roomType: string;
    pricePerNight: number;
  };
  checkInDate: string;
  checkOutDate: string;
  totalNights: number;
  adults: number;
  children: number;
  totalAmount: number;
  bookingStatus: string;
  paymentStatus: string;
  createdAt: string;
}

export default function MyBookingsPage() {
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [cancellingId, setCancellingId] = useState("");

  const fetchBookings = async () => {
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
      setError("");
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to load your bookings."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);

      const token = localStorage.getItem("token");

      await api.patch(
        `/bookings/${bookingId}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Booking cancelled successfully!");
      await fetchBookings();
    } catch (err: any) {
      alert(
        err.response?.data?.message || "Unable to cancel booking."
      );
    } finally {
      setCancellingId("");
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const filteredBookings = bookings.filter((booking) => {
    if (filter === "all") return true;
    return booking.bookingStatus === filter;
  });

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-700 border-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "cancelled":
        return "bg-red-100 text-red-700 border-red-200";
      case "checked_in":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "checked_out":
        return "bg-gray-100 text-gray-700 border-gray-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const statistics = [
    {
      label: "Total Bookings",
      value: bookings.length,
      icon: "🏨",
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Confirmed",
      value: bookings.filter((b) => b.bookingStatus === "confirmed").length,
      icon: "✓",
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      label: "Pending",
      value: bookings.filter((b) => b.bookingStatus === "pending").length,
      icon: "◷",
      color: "text-yellow-600",
      bg: "bg-yellow-50",
    },
    {
      label: "Cancelled",
      value: bookings.filter((b) => b.bookingStatus === "cancelled").length,
      icon: "×",
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="mt-4 text-sm text-gray-500">
            Loading your bookings...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl">

      {/* Page Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-semibold text-blue-600">
            CUSTOMER BOOKINGS
          </p>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            My Bookings
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage and track all your hotel reservations.
          </p>
        </div>

        <button
          onClick={() => router.push("/hotels")}
          className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700 sm:w-auto"
        >
          + Book a Hotel
        </button>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {item.label}
                </p>

                <h2 className={`mt-3 text-3xl font-bold ${item.color}`}>
                  {item.value}
                </h2>
              </div>

              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${item.bg} ${item.color}`}
              >
                {item.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="mb-3">
          <h2 className="font-bold text-gray-900">Your Reservations</h2>
          <p className="mt-1 text-xs text-gray-500">
            Filter bookings by their current status.
          </p>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {[
            "all",
            "pending",
            "confirmed",
            "checked_in",
            "checked_out",
            "cancelled",
          ].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium capitalize transition ${
                filter === status
                  ? "bg-blue-600 text-white shadow-sm"
                  : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              {status.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Empty State */}
      {filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center shadow-sm">
          <div className="mb-4 text-5xl">🏨</div>

          <h2 className="text-xl font-bold text-gray-900">
            No bookings found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {filter === "all"
              ? "Your hotel reservations will appear here."
              : `You don't have any ${filter.replace("_", " ")} bookings.`}
          </p>

          <button
            onClick={() => router.push("/hotels")}
            className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Explore Hotels
          </button>
        </div>
      ) : (
        /* Booking Cards */
        <div className="space-y-5">
          {filteredBookings.map((booking) => (
            <div
              key={booking._id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
            >
              {/* Card Header */}
              <div className="flex flex-col justify-between gap-3 border-b border-gray-100 bg-gray-50/70 p-4 sm:flex-row sm:items-center sm:px-6">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                    Booking Reference
                  </p>

                  <h3 className="mt-1 break-all font-bold text-gray-900">
                    {booking.bookingId}
                  </h3>
                </div>

                <span
                  className={`w-fit rounded-full border px-4 py-2 text-xs font-bold capitalize ${getStatusStyle(
                    booking.bookingStatus
                  )}`}
                >
                  {booking.bookingStatus.replace("_", " ")}
                </span>
              </div>

              {/* Card Body */}
              <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-3">

                {/* Hotel Details */}
                <div className="lg:col-span-2">
                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-3xl">
                      🏨
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-lg font-bold text-gray-900 sm:text-xl">
                        {booking.hotel?.hotelName || "Hotel"}
                      </h3>

                      <p className="mt-1 text-sm capitalize text-gray-500">
                        Room {booking.room?.roomNumber} ·{" "}
                        {booking.room?.roomType}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Hotel Code: {booking.hotel?.hotelCode || "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* Stay Information */}
                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl bg-gray-50 p-4">
                      <p className="text-xs font-medium text-gray-500">
                        Check-in
                      </p>

                      <p className="mt-2 font-bold text-gray-900">
                        📅 {formatDate(booking.checkInDate)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-4">
                      <p className="text-xs font-medium text-gray-500">
                        Check-out
                      </p>

                      <p className="mt-2 font-bold text-gray-900">
                        📅 {formatDate(booking.checkOutDate)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-4">
                      <p className="text-xs font-medium text-gray-500">
                        Duration
                      </p>

                      <p className="mt-2 font-bold text-gray-900">
                        🌙 {booking.totalNights} Nights
                      </p>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-4">
                      <p className="text-xs font-medium text-gray-500">
                        Guests
                      </p>

                      <p className="mt-2 font-bold text-gray-900">
                        👥 {booking.adults} Adults, {booking.children} Children
                      </p>
                    </div>
                  </div>
                </div>

                {/* Price and Actions */}
                <div className="flex flex-col justify-between border-t border-gray-100 pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                  <div>
                    <p className="text-xs font-medium text-gray-500">
                      Total Booking Amount
                    </p>

                    <h3 className="mt-2 text-3xl font-bold text-blue-600">
                      ₹{booking.totalAmount.toLocaleString("en-IN")}
                    </h3>

                    <div className="mt-5">
                      <p className="text-xs text-gray-500">
                        Payment Status
                      </p>

                      <span
                        className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          booking.paymentStatus === "paid"
                            ? "bg-green-100 text-green-700"
                            : booking.paymentStatus === "failed"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {booking.paymentStatus}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 space-y-3">
                    <button
                      onClick={() =>
                        router.push(`/booking/confirmation/${booking._id}`)
                      }
                      className="w-full rounded-xl border border-blue-600 px-4 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
                    >
                      View Booking Details →
                    </button>

                    {booking.bookingStatus !== "cancelled" &&
                      booking.bookingStatus !== "checked_in" &&
                      booking.bookingStatus !== "checked_out" && (
                        <button
                          onClick={() => handleCancelBooking(booking._id)}
                          disabled={cancellingId === booking._id}
                          className="w-full rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {cancellingId === booking._id
                            ? "Cancelling..."
                            : "Cancel Booking"}
                        </button>
                      )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
