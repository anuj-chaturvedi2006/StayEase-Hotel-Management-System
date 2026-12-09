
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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-600">
        Loading booking confirmation...
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <p className="text-red-600">
          {error || "Booking not found."}
        </p>

        <button
          onClick={() => router.push("/hotels")}
          className="rounded-lg bg-blue-600 px-5 py-2 text-white"
        >
          Browse Hotels
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-3xl">

        {/* Success Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-600">
            ✓
          </div>

          <h1 className="text-3xl font-bold text-gray-900">
            Booking Successful!
          </h1>

          <p className="mt-2 text-gray-500">
            Your booking has been created successfully.
          </p>
        </div>

        {/* Booking Card */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-6">
            <div>
              <p className="text-sm text-gray-500">
                Booking ID
              </p>

              <h2 className="mt-1 text-lg font-bold text-gray-900">
                {booking.bookingId}
              </h2>
            </div>

            <span className="rounded-full bg-yellow-100 px-4 py-2 text-sm font-semibold capitalize text-yellow-700">
              {booking.bookingStatus.replace("_", " ")}
            </span>
          </div>

          <div className="space-y-6 p-6">

            {/* Hotel Details */}
            <div>
              <h3 className="mb-3 text-lg font-bold text-gray-900">
                Hotel Details
              </h3>

              <p className="text-xl font-semibold text-gray-800">
                {booking.hotel?.hotelName}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Hotel Code: {booking.hotel?.hotelCode}
              </p>

              <p className="mt-2 text-gray-700">
                Room {booking.room?.roomNumber} ·{" "}
                <span className="capitalize">
                  {booking.room?.roomType}
                </span>
              </p>
            </div>

            {/* Stay Details */}
            <div className="grid gap-5 rounded-xl bg-gray-50 p-5 sm:grid-cols-2">
              <div>
                <p className="text-sm text-gray-500">
                  Check-in
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {formatDate(booking.checkInDate)}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Check-out
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {formatDate(booking.checkOutDate)}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Total Nights
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {booking.totalNights}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Guests
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {booking.adults} Adults, {booking.children} Children
                </p>
              </div>
            </div>

            {/* Customer Details */}
            <div>
              <h3 className="mb-3 text-lg font-bold text-gray-900">
                Customer Details
              </h3>

              <p className="text-gray-800">
                {booking.customer?.name}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                {booking.customer?.email}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                {booking.customer?.phone}
              </p>
            </div>

            {/* Special Requests */}
            {booking.specialRequests && (
              <div>
                <h3 className="mb-2 font-semibold text-gray-900">
                  Special Requests
                </h3>

                <p className="text-sm text-gray-600">
                  {booking.specialRequests}
                </p>
              </div>
            )}

            {/* Payment Details */}
            <div className="border-t border-gray-200 pt-5">
              <div className="flex justify-between">
                <span className="text-gray-500">
                  Price per night
                </span>

                <span className="font-medium">
                  ₹{booking.room?.pricePerNight.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="mt-3 flex justify-between">
                <span className="text-gray-500">
                  Payment Status
                </span>

                <span className="font-semibold capitalize">
                  {booking.paymentStatus}
                </span>
              </div>

              <div className="mt-4 flex justify-between border-t border-gray-200 pt-4">
                <span className="text-lg font-bold text-gray-900">
                  Total Amount
                </span>

                <span className="text-2xl font-bold text-blue-600">
                  ₹{booking.totalAmount.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={() => router.push("/my-bookings")}
            className="flex-1 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            View My Bookings
          </button>

          <button
            onClick={() => router.push("/hotels")}
            className="flex-1 rounded-xl border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-700 hover:bg-gray-100"
          >
            Explore More Hotels
          </button>
        </div>
      </div>
    </div>
  );
}
