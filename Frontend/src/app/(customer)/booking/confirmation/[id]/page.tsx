
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "../../../../../lib/api";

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
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  checkInDate: string;
  checkOutDate: string;
  totalNights: number;
  adults: number;
  children: number;
  totalAmount: number;
  bookingStatus: string;
  paymentStatus: string;
  specialRequests: string;
}

export default function BookingConfirmationPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        }

        const response = await api.get(`/bookings/${bookingId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setBooking(response.data.data);
      } catch (err: any) {
        setError(
          err.response?.data?.message ||
            "Booking details could not be loaded."
        );
      } finally {
        setLoading(false);
      }
    };

    if (bookingId) fetchBooking();
  }, [bookingId, router]);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatStatus = (status: string) => {
    return status.replace(/_/g, " ");
  };

  const bookingStatusColor = (status: string) => {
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
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto w-12 h-12 rounded-full border-4 border-blue-100 border-t-blue-700 animate-spin" />
          <p className="mt-5 text-gray-500 font-medium">
            Loading booking confirmation...
          </p>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-5 text-center">
        <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center text-4xl">
          ⚠️
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mt-5">
          Booking Not Found
        </h2>

        <p className="text-gray-500 mt-2">
          {error || "Booking details could not be loaded."}
        </p>

        <button
          onClick={() => router.push("/hotels")}
          className="mt-6 rounded-xl bg-blue-900 px-6 py-3 text-white font-semibold hover:bg-blue-800 transition"
        >
          Browse Hotels
        </button>
      </div>
    );
  }

  return (
    <div className="pb-16">
      <div className="max-w-5xl mx-auto">

        {/* Success Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 px-6 py-12 md:py-16 text-center text-white">
          <div className="absolute -top-20 -right-20 w-72 h-72 bg-green-400/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl" />

          <div className="relative">
            <div className="mx-auto w-24 h-24 rounded-full bg-green-400/15 border border-green-300/30 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center text-4xl font-bold shadow-lg shadow-green-500/30">
                ✓
              </div>
            </div>

            <span className="inline-block mt-7 rounded-full bg-green-400/15 border border-green-300/20 px-4 py-2 text-sm font-semibold text-green-200">
              Booking Request Created
            </span>

            <h1 className="text-3xl md:text-5xl font-bold mt-5">
              Booking Successful!
            </h1>

            <p className="mt-4 text-blue-100 max-w-xl mx-auto leading-7">
              Thank you for choosing StayEase. Your booking details are
              available below. We look forward to welcoming you!
            </p>

            <div className="mt-8 inline-block bg-white/10 border border-white/20 rounded-2xl px-7 py-4">
              <p className="text-blue-200 text-xs uppercase tracking-widest">
                Your Booking ID
              </p>
              <p className="text-xl md:text-2xl font-bold mt-2 tracking-wide">
                {booking.bookingId}
              </p>
            </div>
          </div>
        </section>

        {/* Booking Status */}
        <section className="mt-7 bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-sm text-gray-500">
                Current Booking Status
              </p>

              <span
                className={`inline-flex mt-2 rounded-full px-4 py-2 text-sm font-bold capitalize ${bookingStatusColor(
                  booking.bookingStatus
                )}`}
              >
                {formatStatus(booking.bookingStatus)}
              </span>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Payment Status
              </p>

              <span className="inline-flex mt-2 rounded-full bg-blue-50 text-blue-700 px-4 py-2 text-sm font-bold capitalize">
                {formatStatus(booking.paymentStatus)}
              </span>
            </div>
          </div>
        </section>

        {/* Hotel Information */}
        <section className="mt-7 bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-blue-950 to-blue-800 p-6 md:p-8 text-white">
            <p className="text-blue-200 text-sm font-semibold uppercase tracking-wider">
              Your Accommodation
            </p>

            <h2 className="text-2xl md:text-3xl font-bold mt-3">
              {booking.hotel?.hotelName}
            </h2>

            <p className="text-blue-200 text-sm mt-2">
              Hotel Code: {booking.hotel?.hotelCode}
            </p>
          </div>

          <div className="p-6 md:p-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="bg-gray-50 rounded-2xl p-5">
                <div className="text-2xl">🛏️</div>
                <p className="text-sm text-gray-500 mt-3">
                  Room Number
                </p>
                <p className="text-xl font-bold text-gray-900 mt-1">
                  {booking.room?.roomNumber}
                </p>
              </div>

              <div className="bg-gray-50 rounded-2xl p-5">
                <div className="text-2xl">🏨</div>
                <p className="text-sm text-gray-500 mt-3">
                  Room Type
                </p>
                <p className="text-xl font-bold text-gray-900 mt-1 capitalize">
                  {booking.room?.roomType}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Stay Details */}
        <section className="mt-7 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8">
          <div className="mb-7">
            <h2 className="text-2xl font-bold text-gray-900">
              Your Stay Details
            </h2>
            <p className="text-sm text-gray-500 mt-2">
              Review your reservation dates and guest information.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-green-50 rounded-xl flex items-center justify-center text-xl">
                  📅
                </div>
                <div>
                  <p className="text-sm text-gray-500">
                    Check-in
                  </p>
                  <p className="font-bold text-gray-900 mt-1">
                    {formatDate(booking.checkInDate)}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-orange-50 rounded-xl flex items-center justify-center text-xl">
                  🌙
                </div>
                <div>
                  <p className="text-sm text-gray-500">
                    Check-out
                  </p>
                  <p className="font-bold text-gray-900 mt-1">
                    {formatDate(booking.checkOutDate)}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-blue-50 rounded-xl flex items-center justify-center text-xl">
                  🌃
                </div>
                <div>
                  <p className="text-sm text-gray-500">
                    Total Nights
                  </p>
                  <p className="font-bold text-gray-900 mt-1">
                    {booking.totalNights} Nights
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-purple-50 rounded-xl flex items-center justify-center text-xl">
                  👥
                </div>
                <div>
                  <p className="text-sm text-gray-500">
                    Guests
                  </p>
                  <p className="font-bold text-gray-900 mt-1">
                    {booking.adults} Adults, {booking.children} Children
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Customer Details */}
        <section className="mt-7 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-2xl">
              👤
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Customer Information
              </h2>
              <p className="text-sm text-gray-500">
                Guest details associated with this booking
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-gray-100 pb-4">
              <span className="text-sm text-gray-500">
                Full Name
              </span>
              <span className="font-semibold text-gray-900">
                {booking.customer?.name}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-gray-100 pb-4">
              <span className="text-sm text-gray-500">
                Email Address
              </span>
              <span className="font-semibold text-gray-900 break-all">
                {booking.customer?.email}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
              <span className="text-sm text-gray-500">
                Phone Number
              </span>
              <span className="font-semibold text-gray-900">
                {booking.customer?.phone}
              </span>
            </div>
          </div>
        </section>

        {/* Special Requests */}
        {booking.specialRequests && (
          <section className="mt-7 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8">
            <h2 className="text-xl font-bold text-gray-900">
              Special Requests
            </h2>
            <p className="text-gray-600 leading-7 mt-3">
              {booking.specialRequests}
            </p>
          </section>
        )}

        {/* Payment Summary */}
        <section className="mt-7 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8">
          <div className="flex items-center gap-3 mb-7">
            <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-2xl">
              💳
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Payment Summary
              </h2>
              <p className="text-sm text-gray-500">
                Your booking cost breakdown
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between gap-3">
              <span className="text-gray-500">
                Price per night
              </span>
              <span className="font-semibold text-gray-900">
                ₹{booking.room?.pricePerNight.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">
                Total nights
              </span>
              <span className="font-semibold text-gray-900">
                {booking.totalNights}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">
                Payment Status
              </span>
              <span className="font-semibold capitalize text-gray-900">
                {formatStatus(booking.paymentStatus)}
              </span>
            </div>

            <div className="border-t border-dashed border-gray-200 pt-5 mt-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-lg font-bold text-gray-900">
                    Total Amount
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Amount associated with this booking
                  </p>
                </div>

                <p className="text-3xl font-bold text-blue-900">
                  ₹{booking.totalAmount.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Important Note */}
        <div className="mt-7 bg-blue-50 border border-blue-100 rounded-2xl p-5 flex items-start gap-3">
          <span className="text-xl">ℹ️</span>
          <p className="text-sm text-blue-900 leading-6">
            Keep your Booking ID handy when contacting the hotel.
            You can view your latest booking status anytime from the
            My Bookings section.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => router.push("/my-bookings")}
            className="rounded-2xl bg-blue-900 hover:bg-blue-800 text-white px-6 py-4 font-bold transition shadow-lg shadow-blue-900/10"
          >
            View My Bookings →
          </button>

          <button
            onClick={() => router.push("/hotels")}
            className="rounded-2xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-800 px-6 py-4 font-bold transition"
          >
            Explore More Hotels
          </button>
        </div>
      </div>
    </div>
  );
}
