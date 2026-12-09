
"use client";

import { useCallback, useEffect, useState } from "react";
import api from "../../../lib/api";

interface Booking {
  _id: string;
  bookingId: string;
  customer: {
    name: string;
    email: string;
    phone?: string;
  };
  hotel: {
    hotelName: string;
    hotelCode?: string;
  };
  room: {
    roomNumber: string | number;
    roomType?: string;
  };
  checkInDate: string;
  checkOutDate: string;
  totalNights: number;
  adults: number;
  children: number;
  totalAmount: number;
  bookingStatus: string;
  paymentStatus: string;
  paymentMethod?: string;
  specialRequests?: string;
  createdAt: string;
}

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalBookings: number;
  limit: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export default function BookingsPage() {
  const [actionLoading, setActionLoading] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);

  const [search, setSearch] = useState("");
  const [bookingStatus, setBookingStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedBooking, setSelectedBooking] =
    useState<Booking | null>(null);

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await api.get("/bookings", {
        params: {
          page,
          limit: 10,
          search: search.trim() || undefined,
          bookingStatus: bookingStatus || undefined,
          paymentStatus: paymentStatus || undefined,
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = response.data.data;

      setBookings(result.bookings || []);
      setPagination(result.pagination || null);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to fetch bookings"
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, bookingStatus, paymentStatus]);

const handleUpdateStatus = async () => {
  if (!selectedBooking) return;

  try {
    setActionLoading(true);

    const token = localStorage.getItem("token");

    const response = await api.patch(
      `/bookings/${selectedBooking._id}/status`,
      {
        bookingStatus: selectedBooking.bookingStatus,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    alert(response.data.message || "Booking status updated successfully");

    setSelectedBooking(null);
    await fetchBookings();
  } catch (err: any) {
    alert(
      err.response?.data?.message || "Unable to update booking status"
    );
  } finally {
    setActionLoading(false);
  }
};

const handleCancelBooking = async () => {
  if (!selectedBooking) return;

  const confirmed = window.confirm(
    "Are you sure you want to cancel this booking?"
  );

  if (!confirmed) return;

  try {
    setActionLoading(true);

    const token = localStorage.getItem("token");

    const response = await api.patch(
      `/bookings/${selectedBooking._id}/cancel`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    alert(response.data.message || "Booking cancelled successfully");

    setSelectedBooking(null);
    await fetchBookings();
  } catch (err: any) {
    alert(
      err.response?.data?.message || "Unable to cancel booking"
    );
  } finally {
    setActionLoading(false);
  }
};

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBookings();
    }, 400);

    return () => clearTimeout(timer);
  }, [fetchBookings]);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      case "checked_in":
        return "bg-blue-100 text-blue-700";
      case "checked_out":
        return "bg-purple-100 text-purple-700";
      case "paid":
        return "bg-green-100 text-green-700";
      case "failed":
        return "bg-red-100 text-red-700";
      case "refunded":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const formatStatus = (status: string) => {
    return status.replaceAll("_", " ");
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Booking Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage and monitor all hotel bookings
          </p>
        </div>

        <button
          onClick={fetchBookings}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium"
        >
          Refresh Bookings
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Total Bookings</p>
          <h2 className="text-2xl font-bold mt-2 text-gray-800">
            {pagination?.totalBookings ?? 0}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Confirmed (Current Page)</p>
          <h2 className="text-2xl font-bold mt-2 text-green-600">
            {bookings.filter((b) => b.bookingStatus === "confirmed").length}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Pending (Current Page)</p>
          <h2 className="text-2xl font-bold mt-2 text-yellow-600">
            {bookings.filter((b) => b.bookingStatus === "pending").length}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Cancelled (Current Page)</p>
          <h2 className="text-2xl font-bold mt-2 text-red-600">
            {bookings.filter((b) => b.bookingStatus === "cancelled").length}
          </h2>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Search booking ID, customer name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="border border-gray-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />

          <select
            value={bookingStatus}
            onChange={(e) => {
              setBookingStatus(e.target.value);
              setPage(1);
            }}
            className="border border-gray-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Booking Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="checked_in">Checked In</option>
            <option value="checked_out">Checked Out</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={paymentStatus}
            onChange={(e) => {
              setPaymentStatus(e.target.value);
              setPage(1);
            }}
            className="border border-gray-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Payment Status</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* Booking Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">
            All Bookings
          </h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading bookings...
          </div>
        ) : error ? (
          <div className="p-10 text-center text-red-600">
            {error}
            <button
              onClick={fetchBookings}
              className="block mx-auto mt-3 text-blue-600 underline"
            >
              Try Again
            </button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No bookings found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-4">Booking ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Hotel / Room</th>
                  <th className="p-4">Check In</th>
                  <th className="p-4">Check Out</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Booking Status</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {bookings.map((booking) => (
                  <tr
                    key={booking._id}
                    className="border-t border-gray-100 hover:bg-gray-50"
                  >
                    <td className="p-4 font-medium text-blue-600">
                      {booking.bookingId}
                    </td>

                    <td className="p-4">
                      <p className="font-medium text-gray-800">
                        {booking.customer?.name || "N/A"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {booking.customer?.email || ""}
                      </p>
                    </td>

                    <td className="p-4">
                      <p className="font-medium text-gray-800">
                        {booking.hotel?.hotelName || "N/A"}
                      </p>
                      <p className="text-xs text-gray-500">
                        Room {booking.room?.roomNumber ?? "N/A"}
                      </p>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      {formatDate(booking.checkInDate)}
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      {formatDate(booking.checkOutDate)}
                    </td>

                    <td className="p-4 font-semibold whitespace-nowrap">
                      ₹{booking.totalAmount?.toLocaleString("en-IN")}
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusClass(
                          booking.bookingStatus
                        )}`}
                      >
                        {formatStatus(booking.bookingStatus)}
                      </span>
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusClass(
                          booking.paymentStatus
                        )}`}
                      >
                        {booking.paymentStatus}
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => setSelectedBooking(booking)}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && pagination && pagination.totalPages > 0 && (
          <div className="p-4 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="text-sm text-gray-500">
              Page {pagination.currentPage} of {pagination.totalPages}
              {" · "}
              {pagination.totalBookings} bookings
            </p>

            <div className="flex gap-2">
              <button
                disabled={!pagination.hasPrevPage}
                onClick={() => setPage((prev) => prev - 1)}
                className="px-4 py-2 border rounded-lg text-sm disabled:opacity-40"
              >
                Previous
              </button>

              <button
                disabled={!pagination.hasNextPage}
                onClick={() => setPage((prev) => prev + 1)}
                className="px-4 py-2 border rounded-lg text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  Booking Details
                </h2>
                <p className="text-sm text-blue-600">
                  {selectedBooking.bookingId}
                </p>
              </div>

              <button
                onClick={() => setSelectedBooking(null)}
                className="text-gray-500 hover:text-gray-800 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
              <div>
                <p className="text-gray-500">Customer</p>
                <p className="font-semibold">
                  {selectedBooking.customer?.name || "N/A"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Email</p>
                <p className="font-semibold">
                  {selectedBooking.customer?.email || "N/A"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Phone</p>
                <p className="font-semibold">
                  {selectedBooking.customer?.phone || "N/A"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Hotel</p>
                <p className="font-semibold">
                  {selectedBooking.hotel?.hotelName || "N/A"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Room</p>
                <p className="font-semibold">
                  {selectedBooking.room?.roomNumber ?? "N/A"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Room Type</p>
                <p className="font-semibold">
                  {selectedBooking.room?.roomType || "N/A"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Check In</p>
                <p className="font-semibold">
                  {formatDate(selectedBooking.checkInDate)}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Check Out</p>
                <p className="font-semibold">
                  {formatDate(selectedBooking.checkOutDate)}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Total Nights</p>
                <p className="font-semibold">
                  {selectedBooking.totalNights}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Guests</p>
                <p className="font-semibold">
                  {selectedBooking.adults} Adults, {selectedBooking.children} Children
                </p>
              </div>

              <div>
                <p className="text-gray-500">Price Per Night</p>
                <p className="font-semibold">
                  ₹{selectedBooking.pricePerNight?.toLocaleString("en-IN")}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Total Amount</p>
                <p className="font-semibold text-green-600">
                  ₹{selectedBooking.totalAmount?.toLocaleString("en-IN")}
                </p>
              </div>

             <div>
  <p className="text-gray-500 mb-2">Update Booking Status</p>

  <select
    value={selectedBooking.bookingStatus}
    onChange={(e) =>
      setSelectedBooking({
        ...selectedBooking,
        bookingStatus: e.target.value,
      })
    }
    className="w-full border border-gray-300 rounded-lg px-3 py-2 capitalize"
  >
    <option value="pending">Pending</option>
    <option value="confirmed">Confirmed</option>
    <option value="checked_in">Checked In</option>
    <option value="checked_out">Checked Out</option>
    <option value="cancelled">Cancelled</option>
  </select>
</div>

              <div>
                <p className="text-gray-500">Payment Status</p>
                <p className="font-semibold capitalize">
                  {selectedBooking.paymentStatus}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Payment Method</p>
                <p className="font-semibold capitalize">
                  {selectedBooking.paymentMethod || "N/A"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Booking Date</p>
                <p className="font-semibold">
                  {formatDate(selectedBooking.createdAt)}
                </p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-gray-500">Special Requests</p>
                <p className="font-semibold">
                  {selectedBooking.specialRequests || "No special requests"}
                </p>
              </div>
            </div>

           <div className="p-5 border-t flex flex-wrap justify-between gap-3">
  <button
    onClick={handleCancelBooking}
    disabled={
      actionLoading ||
      selectedBooking.bookingStatus === "cancelled" ||
      selectedBooking.bookingStatus === "checked_in" ||
      selectedBooking.bookingStatus === "checked_out"
    }
    className="bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white px-5 py-2 rounded-lg"
  >
    Cancel Booking
  </button>

  <div className="flex gap-3">
    <button
      onClick={() => setSelectedBooking(null)}
      disabled={actionLoading}
      className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-5 py-2 rounded-lg"
    >
      Close
    </button>

    <button
      onClick={handleUpdateStatus}
      disabled={actionLoading}
      className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2 rounded-lg"
    >
      {actionLoading ? "Updating..." : "Update Status"}
    </button>
  </div>
</div>
          </div>
        </div>
      )}
    </div>
  );
}
