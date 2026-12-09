
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "../../../../lib/api";

interface Room {
  _id: string;
  roomNumber: string;
  roomType: string;
  floor: number;
  pricePerNight: number;
  capacity: number;
  amenities: string[];
  hotel: {
    _id: string;
    hotelName: string;
    hotelCode: string;
  };
}

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getNights = (checkIn: string, checkOut: string) => {
  if (!checkIn || !checkOut) return 0;

  const [inYear, inMonth, inDay] = checkIn.split("-").map(Number);
  const [outYear, outMonth, outDay] = checkOut.split("-").map(Number);

  const start = Date.UTC(inYear, inMonth - 1, inDay);
  const end = Date.UTC(outYear, outMonth - 1, outDay);

  return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
};

export default function BookingDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = params.roomId as string;

  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [specialRequests, setSpecialRequests] = useState("");

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        }

        const response = await api.get(`/rooms/${roomId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setRoom(response.data.data);
      } catch (err: any) {
        setError(
          err.response?.data?.message ||
            "Room details could not be loaded."
        );
      } finally {
        setLoading(false);
      }
    };

    if (roomId) fetchRoom();
  }, [roomId, router]);

  const totalNights = getNights(checkInDate, checkOutDate);

  const totalAmount =
    room && totalNights > 0
      ? room.pricePerNight * totalNights
      : 0;

  const handleBooking = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");

    if (!room) return;

    if (!checkInDate || !checkOutDate) {
      setError("Please select check-in and check-out dates.");
      return;
    }

    if (totalNights <= 0) {
      setError("Check-out date must be after check-in date.");
      return;
    }

    if (adults < 1 || children < 0) {
      setError("Please enter valid guest details.");
      return;
    }

    if (adults + children > room.capacity) {
      setError(
        `Maximum room capacity is ${room.capacity} guests.`
      );
      return;
    }

    try {
      setSubmitting(true);

      const token = localStorage.getItem("token");

      const response = await api.post(
        "/bookings",
        {
          hotel: room.hotel._id,
          room: room._id,
          checkInDate,
          checkOutDate,
          adults,
          children,
          specialRequests,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const booking = response.data.data;

      router.push(`/booking/confirmation/${booking._id}`);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Booking could not be created."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-600">
        Loading room details...
      </div>
    );
  }

  if (!room) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <p className="text-red-600">
          {error || "Room not found."}
        </p>

        <button
          onClick={() => router.back()}
          className="rounded-lg bg-blue-600 px-5 py-2 text-white"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 px-4 py-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="mb-4 text-sm font-medium text-blue-600 hover:underline"
          >
            ← Back to Hotel
          </button>

          <h1 className="text-3xl font-bold text-gray-900">
            Complete Your Booking
          </h1>

          <p className="mt-2 text-gray-500">
            Enter your stay details to reserve your room.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Booking Form */}
          <div className="lg:col-span-2">
            <form
              onSubmit={handleBooking}
              className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Stay Details
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Select your check-in and check-out dates.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Check-in Date
                  </label>

                  <input
                    type="date"
                    required
                    min={getToday()}
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Check-out Date
                  </label>

                  <input
                    type="date"
                    required
                    min={checkInDate || getToday()}
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="border-t border-gray-100 pt-5">
                <h2 className="mb-4 text-xl font-semibold text-gray-900">
                  Guest Details
                </h2>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Adults
                    </label>

                    <input
                      type="number"
                      min="1"
                      max={room.capacity}
                      value={adults}
                      onChange={(e) =>
                        setAdults(Math.max(1, Number(e.target.value)))
                      }
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Children
                    </label>

                    <input
                      type="number"
                      min="0"
                      max={room.capacity}
                      value={children}
                      onChange={(e) =>
                        setChildren(Math.max(0, Number(e.target.value)))
                      }
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <p className="mt-2 text-xs text-gray-500">
                  Maximum capacity: {room.capacity} guests
                </p>
              </div>

              <div className="border-t border-gray-100 pt-5">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Special Requests (Optional)
                </label>

                <textarea
                  rows={4}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Any special requirements?"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-blue-600 py-3.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? "Creating Booking..."
                  : "Confirm Booking"}
              </button>
            </form>
          </div>

          {/* Room Summary */}
          <div>
            <div className="sticky top-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-xl font-semibold text-gray-900">
                Booking Summary
              </h2>

              <div className="mb-5 rounded-xl bg-blue-50 p-4">
                <p className="text-sm text-blue-600">
                  {room.hotel?.hotelName}
                </p>

                <h3 className="mt-1 text-lg font-bold text-gray-900">
                  Room {room.roomNumber}
                </h3>

                <p className="mt-1 text-sm capitalize text-gray-600">
                  {room.roomType} Room · Floor {room.floor}
                </p>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">
                    Price per night
                  </span>

                  <span className="font-medium text-gray-900">
                    ₹{room.pricePerNight}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">
                    Total nights
                  </span>

                  <span className="font-medium text-gray-900">
                    {totalNights > 0 ? totalNights : "—"}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">Guests</span>

                  <span className="font-medium text-gray-900">
                    {adults + children}
                  </span>
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between text-base">
                    <span className="font-semibold text-gray-900">
                      Total Amount
                    </span>

                    <span className="text-xl font-bold text-blue-600">
                      ₹{totalAmount.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-gray-500">
                    Final amount will be calculated by the server.
                  </p>
                </div>
              </div>

              {room.amenities?.length > 0 && (
                <div className="mt-6 border-t border-gray-100 pt-5">
                  <h3 className="mb-3 font-semibold text-gray-900">
                    Room Amenities
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {room.amenities.map((amenity, index) => (
                      <span
                        key={index}
                        className="rounded-full bg-gray-100 px-3 py-1.5 text-xs text-gray-600"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
