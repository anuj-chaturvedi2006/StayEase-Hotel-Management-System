
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "../../../../lib/api";

interface Hotel {
  _id: string;
  hotelName: string;
  hotelCode: string;
  description: string;
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    pincode: string;
  };
  facilities: string[];
  checkInTime: string;
  checkOutTime: string;
}

interface Room {
  _id: string;
  hotel: {
    _id: string;
    hotelName: string;
  };
  roomNumber: string;
  floor: number;
  roomType: string;
  pricePerNight: number;
  capacity: number;
  description: string;
  amenities: string[];
  status: string;
}

export default function HotelDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const hotelId = params.id as string;

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHotelDetails = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        }

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [hotelResponse, roomResponse] = await Promise.all([
          api.get("/hotels", { headers }),
          api.get("/rooms", { headers }),
        ]);

        const hotels = hotelResponse.data.data || [];
        const allRooms = roomResponse.data.data || [];

        const selectedHotel = hotels.find(
          (item: Hotel) => item._id === hotelId
        );

        if (!selectedHotel) {
          setError("Hotel not found");
          return;
        }

        setHotel(selectedHotel);

        const hotelRooms = allRooms.filter(
          (room: Room) => room.hotel?._id === hotelId
        );

        setRooms(hotelRooms);
      } catch (err: any) {
        console.error("Hotel Details Error:", err);
        setError(
          err.response?.data?.message ||
            "Unable to load hotel details"
        );
      } finally {
        setLoading(false);
      }
    };

    if (hotelId) {
      fetchHotelDetails();
    }
  }, [hotelId, router]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-700 rounded-full animate-spin mx-auto" />
          <p className="mt-5 text-gray-500 font-medium">
            Loading hotel details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !hotel) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-5">
        <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center text-4xl">
          🏨
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mt-5">
          {error || "Hotel not found"}
        </h2>
        <button
          onClick={() => router.push("/hotels")}
          className="mt-6 bg-blue-900 hover:bg-blue-800 text-white px-7 py-3 rounded-xl font-semibold transition"
        >
          Back to Hotels
        </button>
      </div>
    );
  }

  return (
    <div className="pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 text-white">
        <div className="absolute -top-24 -right-20 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 w-80 h-80 bg-cyan-400/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-6 md:px-10 py-10 md:py-16">
          <button
            onClick={() => router.push("/hotels")}
            className="text-blue-200 hover:text-white flex items-center gap-2 text-sm font-medium transition mb-10"
          >
            ← Back to Hotels
          </button>

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 text-sm text-blue-100">
              <span className="w-2 h-2 rounded-full bg-green-400" />
              Premium Stay Experience
            </span>

            <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold mt-6 leading-tight">
              {hotel.hotelName}
            </h1>

            <p className="text-blue-100 mt-5 text-base md:text-lg flex items-center gap-2">
              <span>📍</span>
              {hotel.address?.city}, {hotel.address?.state},{" "}
              {hotel.address?.country}
            </p>

            <div className="flex flex-wrap gap-3 mt-7">
              <span className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-sm">
                Hotel Code: {hotel.hotelCode}
              </span>
              <span className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-sm">
                🏨 StayEase Partner Hotel
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto mt-10 px-1 md:px-0">
        {/* Hotel Overview */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          <div className="lg:col-span-2 bg-white border border-gray-100 rounded-3xl p-6 md:p-9 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center text-xl">
                🏨
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  About This Hotel
                </h2>
                <p className="text-sm text-gray-500">
                  Discover your next comfortable stay
                </p>
              </div>
            </div>

            <p className="text-gray-600 leading-8">
              {hotel.description || "No description available."}
            </p>

            <div className="mt-8 pt-7 border-t border-gray-100">
              <h3 className="font-bold text-gray-900 mb-4">
                Complete Address
              </h3>
              <div className="flex items-start gap-3 text-gray-600">
                <span className="text-xl">📍</span>
                <p className="leading-7">
                  {hotel.address?.street}, {hotel.address?.city},{" "}
                  {hotel.address?.state}, {hotel.address?.country} -{" "}
                  {hotel.address?.pincode}
                </p>
              </div>
            </div>
          </div>

          {/* Check-in Information */}
          <div className="bg-gradient-to-br from-blue-950 to-blue-800 rounded-3xl p-7 text-white shadow-lg">
            <p className="text-blue-200 text-sm font-medium">
              YOUR STAY INFORMATION
            </p>

            <h3 className="text-2xl font-bold mt-2">
              Plan Your Stay
            </h3>

            <div className="mt-8 space-y-5">
              <div className="bg-white/10 border border-white/10 rounded-2xl p-5">
                <p className="text-blue-200 text-sm">
                  🕛 Check-in Time
                </p>
                <p className="text-2xl font-bold mt-2">
                  {hotel.checkInTime}
                </p>
              </div>

              <div className="bg-white/10 border border-white/10 rounded-2xl p-5">
                <p className="text-blue-200 text-sm">
                  🌙 Check-out Time
                </p>
                <p className="text-2xl font-bold mt-2">
                  {hotel.checkOutTime}
                </p>
              </div>
            </div>

            <p className="text-blue-200 text-xs mt-6 leading-5">
              Please follow the hotel's check-in and check-out timings
              while planning your reservation.
            </p>
          </div>
        </section>

        {/* Facilities */}
        <section className="mt-10 bg-white border border-gray-100 rounded-3xl p-6 md:p-9 shadow-sm">
          <div className="flex items-center gap-3 mb-7">
            <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center text-xl">
              ✨
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Hotel Facilities
              </h2>
              <p className="text-sm text-gray-500">
                Facilities available at this property
              </p>
            </div>
          </div>

          {hotel.facilities?.length ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {hotel.facilities.map((facility, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 bg-green-50/70 border border-green-100 rounded-2xl p-4"
                >
                  <span className="w-9 h-9 bg-white rounded-xl flex items-center justify-center text-green-700 font-bold">
                    ✓
                  </span>
                  <span className="text-sm font-semibold text-gray-700">
                    {facility}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">
              No facilities listed.
            </p>
          )}
        </section>

        {/* Available Rooms */}
        <section className="mt-14">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <span className="text-blue-700 font-bold text-sm uppercase tracking-wider">
                Find Your Perfect Room
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2">
                Available Rooms
              </h2>
              <p className="text-gray-500 mt-3">
                Choose a room that matches your comfort and budget.
              </p>
            </div>

            <span className="inline-flex w-fit items-center gap-2 bg-blue-50 text-blue-800 px-4 py-2 rounded-full text-sm font-semibold">
              🛏️ {rooms.length} Rooms Available
            </span>
          </div>

          {rooms.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center mt-7 shadow-sm">
              <div className="text-5xl">🛏️</div>
              <h3 className="text-xl font-bold text-gray-800 mt-5">
                No Available Rooms
              </h3>
              <p className="text-gray-500 mt-2">
                Please check again later for room availability.
              </p>
              <button
                onClick={() => router.push("/hotels")}
                className="mt-6 bg-blue-900 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-800 transition"
              >
                Explore Other Hotels
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-7">
              {rooms.map((room) => (
                <div
                  key={room._id}
                  className="group bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  {/* Room Header */}
                  <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-blue-900 to-blue-700 p-7 text-white">
                    <div className="absolute -right-10 -top-10 w-36 h-36 bg-white/10 rounded-full" />
                    <div className="relative">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-bold tracking-widest text-blue-200 uppercase">
                          {room.roomType} Room
                        </span>
                        <span className="text-xs bg-green-400/20 text-green-200 border border-green-300/20 px-3 py-1 rounded-full">
                          Available
                        </span>
                      </div>

                      <h3 className="text-3xl font-bold mt-5">
                        Room {room.roomNumber}
                      </h3>
                      <p className="text-blue-200 text-sm mt-2">
                        Comfortable accommodation
                      </p>
                    </div>
                  </div>

                  {/* Room Details */}
                  <div className="p-6">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-xs text-gray-500">
                          Floor
                        </p>
                        <p className="font-bold text-gray-900 mt-1">
                          {room.floor}
                        </p>
                      </div>

                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-xs text-gray-500">
                          Guest Capacity
                        </p>
                        <p className="font-bold text-gray-900 mt-1">
                          👤 {room.capacity} Guests
                        </p>
                      </div>
                    </div>

                    <p className="text-gray-600 text-sm leading-6 mt-5 min-h-[48px]">
                      {room.description ||
                        "Enjoy a comfortable and relaxing stay in this room."}
                    </p>

                    <div className="mt-5">
                      <p className="text-sm font-bold text-gray-800 mb-3">
                        Room Amenities
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {room.amenities?.length ? (
                          room.amenities.map((amenity, index) => (
                            <span
                              key={index}
                              className="bg-blue-50 text-blue-800 text-xs font-medium px-3 py-2 rounded-lg"
                            >
                              ✓ {amenity}
                            </span>
                          ))
                        ) : (
                          <span className="text-gray-400 text-sm">
                            No amenities listed
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Price and Booking */}
                    <div className="mt-6 pt-5 border-t border-gray-100">
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <p className="text-xs text-gray-500">
                            Starting from
                          </p>
                          <p className="text-3xl font-bold text-blue-950 mt-1">
                            ₹{room.pricePerNight.toLocaleString("en-IN")}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            per night
                          </p>
                        </div>

                        <button
                          onClick={() =>
                            router.push(`/booking/${room._id}`)
                          }
                          className="bg-blue-900 hover:bg-blue-800 text-white px-5 py-3 rounded-xl font-semibold text-sm transition shadow-md shadow-blue-900/10"
                        >
                          Select Room →
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
