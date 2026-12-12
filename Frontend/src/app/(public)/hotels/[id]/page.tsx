
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "../../../../lib/api";

interface Hotel {
  _id: string;
  hotelName: string;
  hotelCode: string;
  imageUrl?: string;
imagePublicId?: string;
gallery: {
  imageUrl: string;
  imagePublicId: string;
}[];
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
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchHotelDetails = async () => {
      try {
        const [hotelResponse, roomResponse] = await Promise.all([
          api.get(`/hotels/${hotelId}`),
          api.get("/rooms"),
        ]);

        const selectedHotel = hotelResponse.data.data;

        if (!selectedHotel) {
          setError("Hotel not found");
          return;
        }

        setHotel(selectedHotel);

        const allRooms = roomResponse.data.data || [];

        const hotelRooms = allRooms.filter(
          (room: Room) => room.hotel?._id === hotelId
        );

        setRooms(hotelRooms);
      } catch (err: any) {
        console.error("Hotel Details Error:", err);
        setError(
          err.response?.data?.message || "Unable to load hotel details"
        );
      } finally {
        setLoading(false);
      }
    };

    if (hotelId) {
      fetchHotelDetails();
    }
  }, [hotelId]);

  // Loading
  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#F5F0E6]">

        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#D6B879]/30 border-t-[#173F35] rounded-full animate-spin mx-auto" />
          <p className="mt-5 text-[#173F35] font-medium">
            Preparing your stay...
          </p>
        </div>
      </div>
    );
  }

  // Error
  if (error || !hotel) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-5 bg-[#F5F0E6]">
        <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center text-4xl shadow-sm">
          🏨
        </div>

        <h2 className="text-2xl font-bold text-[#173F35] mt-5">
          {error || "Hotel not found"}
        </h2>

        <button
          onClick={() => router.push("/hotels")}
          className="mt-6 bg-[#173F35] hover:bg-[#24594B] text-white px-7 py-3 rounded-xl font-semibold transition"
        >
          Back to Hotels
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F0E6] min-h-screen pb-20">

{/* Hotel Image Lightbox */}
      {selectedImageIndex !== null && hotel.gallery?.[selectedImageIndex] && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4"
          onClick={() => setSelectedImageIndex(null)}
        >
          {/* Close Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedImageIndex(null);
            }}
            className="absolute top-5 right-6 text-white text-4xl hover:text-[#D6B879] z-20"
          >
            &times;
          </button>

          {/* Previous Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedImageIndex((prev) =>
                prev === null
                  ? 0
                  : (prev - 1 + hotel.gallery.length) % hotel.gallery.length
              );
            }}
            className="absolute left-4 md:left-8 text-white text-5xl hover:text-[#D6B879] z-20"
          >
            &#8249;
          </button>

          {/* Selected Image */}
          <img
            src={hotel.gallery[selectedImageIndex].imageUrl}
            alt={`${hotel.hotelName} gallery preview`}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] object-contain rounded-lg"
          />

          {/* Next Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedImageIndex((prev) =>
                prev === null
                  ? 0
                  : (prev + 1) % hotel.gallery.length
              );
            }}
            className="absolute right-4 md:right-8 text-white text-5xl hover:text-[#D6B879] z-20"
          >
            &#8250;
          </button>

          {/* Image Counter */}
          <div className="absolute bottom-5 text-white text-sm">
            {selectedImageIndex + 1} / {hotel.gallery.length}
          </div>
        </div>
      )}
     
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#173F35] text-white min-h-[500px] flex items-center">

        {/* Hotel Image */}
        {hotel.imageUrl && (
          <img
            src={hotel.imageUrl}
            alt={hotel.hotelName}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        {/* Image Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#102E27]/95 via-[#173F35]/75 to-[#173F35]/30" />

        <div className="absolute -top-32 -right-20 w-96 h-96 bg-[#D6B879]/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-5 md:px-10 py-12 md:py-20">

          <button
            onClick={() => router.push("/hotels")}
            className="text-[#D6B879] hover:text-white flex items-center gap-2 text-sm font-medium transition mb-12"
          >
            ← Back to Hotels
          </button>

          <div className="max-w-4xl">

            <span className="inline-flex items-center gap-2 border border-[#D6B879]/40 bg-white/5 rounded-full px-5 py-2 text-sm text-[#E8D6AD]">
              <span className="w-2 h-2 rounded-full bg-[#D6B879]" />
              A Premium Stay Experience
            </span>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-semibold mt-7 leading-tight tracking-tight">
              {hotel.hotelName}
            </h1>

            <p className="text-[#E8E3D8] mt-6 text-base md:text-lg flex items-center gap-2">
              <span className="text-[#D6B879]">📍</span>
              {hotel.address?.city}, {hotel.address?.state},{" "}
              {hotel.address?.country}
            </p>

            <div className="flex flex-wrap gap-3 mt-8">

              <span className="border border-white/20 bg-white/5 rounded-xl px-5 py-3 text-sm">
                Hotel Code: {hotel.hotelCode}
              </span>

              <span className="border border-[#D6B879]/40 bg-[#D6B879]/10 text-[#E8D6AD] rounded-xl px-5 py-3 text-sm">
                ✦ StayEase Partner Hotel
              </span>

            </div>
          </div>
        </div>
      </section>

      {/* Hotel Photo Gallery */}
      {hotel.gallery && hotel.gallery.length > 0 && (
        <section className="max-w-7xl mx-auto px-5 md:px-10 mt-10">
          <div className="mb-6">
            <p className="text-[#A78745] font-bold text-sm uppercase tracking-widest">
              Explore Our Property
            </p>
            <h2 className="text-3xl font-semibold text-[#173F35] mt-2">
              Hotel Photo Gallery
            </h2>
            <p className="text-gray-500 mt-2">
              Take a closer look at our hotel and its beautiful spaces.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {hotel.gallery.slice(0, 5).map((image, index) => (
            <div
  key={image.imagePublicId}
  onClick={() => {
    console.log("Gallery image clicked:", index);
    setSelectedImageIndex(index);
  }}
  className={`relative overflow-hidden rounded-2xl group cursor-pointer ${
    index === 0
      ? "col-span-2 row-span-2 h-64 md:h-[420px]"
      : "h-32 md:h-[202px]"
  }`}
>
                <img
                  src={image.imageUrl}
                  alt={`${hotel.hotelName} gallery image ${index + 1}`}
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                />
              </div>
            ))}
          </div>
        </section>
      )}


      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-5 md:px-8">

        {/* Hotel Overview */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-7 mt-10">

          <div className="lg:col-span-2 bg-white border border-[#E8E0D1] rounded-3xl p-7 md:p-10 shadow-sm">

            <div className="flex items-center gap-4 mb-7">

              <div className="w-12 h-12 rounded-2xl bg-[#F5F0E6] flex items-center justify-center text-2xl">
                🏨
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[#173F35]">
                  About This Hotel
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Discover your next comfortable stay
                </p>
              </div>

            </div>

            <p className="text-gray-600 leading-8">
              {hotel.description || "No description available."}
            </p>

            <div className="mt-9 pt-7 border-t border-[#EAE5DB]">

              <h3 className="font-semibold text-[#173F35] mb-4">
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
          <div className="bg-[#173F35] rounded-3xl p-7 md:p-8 text-white shadow-lg">

            <p className="text-[#D6B879] text-sm font-semibold tracking-widest">
              YOUR STAY INFORMATION
            </p>

            <h3 className="text-2xl font-semibold mt-3">
              Plan Your Stay
            </h3>

            <div className="mt-8 space-y-5">

              <div className="bg-white/10 border border-white/10 rounded-2xl p-5">
                <p className="text-[#D6B879] text-sm">
                  🕛 Check-in Time
                </p>
                <p className="text-2xl font-semibold mt-2">
                  {hotel.checkInTime}
                </p>
              </div>

              <div className="bg-white/10 border border-white/10 rounded-2xl p-5">
                <p className="text-[#D6B879] text-sm">
                  🌙 Check-out Time
                </p>
                <p className="text-2xl font-semibold mt-2">
                  {hotel.checkOutTime}
                </p>
              </div>

            </div>

            <p className="text-[#E8E3D8] text-xs mt-7 leading-6">
              Please follow the hotel's check-in and check-out timings while
              planning your reservation.
            </p>

          </div>
        </section>

        {/* Facilities */}
        <section className="mt-10 bg-white border border-[#E8E0D1] rounded-3xl p-7 md:p-10 shadow-sm">

          <div className="flex items-center gap-4 mb-8">

            <div className="w-12 h-12 rounded-2xl bg-[#F5F0E6] flex items-center justify-center text-2xl">
              ✨
            </div>

            <div>
              <h2 className="text-2xl font-semibold text-[#173F35]">
                Hotel Facilities
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Everything you need for a relaxing stay
              </p>
            </div>

          </div>

          {hotel.facilities?.length ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">

              {hotel.facilities.map((facility, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 bg-[#F5F0E6] border border-[#E8E0D1] rounded-2xl p-4"
                >
                  <span className="w-9 h-9 bg-white rounded-xl flex items-center justify-center text-[#173F35] font-bold">
                    ✓
                  </span>

                  <span className="text-sm font-semibold text-[#314D43]">
                    {facility}
                  </span>
                </div>
              ))}

            </div>
          ) : (
            <p className="text-gray-500">No facilities listed.</p>
          )}
        </section>

        {/* Available Rooms */}
        <section className="mt-16">

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">

            <div>
              <span className="text-[#A78745] font-bold text-sm uppercase tracking-widest">
                Find Your Perfect Room
              </span>

              <h2 className="text-3xl md:text-4xl font-semibold text-[#173F35] mt-3">
                Available Rooms
              </h2>

              <p className="text-gray-500 mt-3">
                Choose a room that matches your comfort and budget.
              </p>
            </div>

            <span className="inline-flex w-fit items-center gap-2 bg-white border border-[#E8E0D1] text-[#173F35] px-5 py-3 rounded-full text-sm font-semibold">
              🛏️ {rooms.length} Rooms Available
            </span>

          </div>

          {rooms.length === 0 ? (

            <div className="bg-white border border-[#E8E0D1] rounded-3xl p-12 text-center mt-8 shadow-sm">

              <div className="text-5xl">🛏️</div>

              <h3 className="text-xl font-semibold text-[#173F35] mt-5">
                No Available Rooms
              </h3>

              <p className="text-gray-500 mt-2">
                Please check again later for room availability.
              </p>

              <button
                onClick={() => router.push("/hotels")}
                className="mt-6 bg-[#173F35] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#24594B] transition"
              >
                Explore Other Hotels
              </button>

            </div>

          ) : (

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7 mt-8">

              {rooms.map((room) => (

                <div
                  key={room._id}
                  className="group bg-white rounded-3xl border border-[#E8E0D1] overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >

                  {/* Room Header */}
                  <div className="relative overflow-hidden bg-[#173F35] p-7 text-white">

                    <div className="absolute -right-10 -top-10 w-36 h-36 bg-[#D6B879]/15 rounded-full" />

                    <div className="relative">

                      <div className="flex items-center justify-between gap-3">

                        <span className="text-xs font-bold tracking-widest text-[#D6B879] uppercase">
                          {room.roomType} Room
                        </span>

                        <span className="text-xs bg-[#D6B879]/15 text-[#E8D6AD] border border-[#D6B879]/30 px-3 py-1 rounded-full">
                          Available
                        </span>

                      </div>

                      <h3 className="text-3xl font-semibold mt-5">
                        Room {room.roomNumber}
                      </h3>

                      <p className="text-[#E8E3D8] text-sm mt-2">
                        Comfortable accommodation
                      </p>

                    </div>
                  </div>

                  {/* Room Details */}
                  <div className="p-6">

                    <div className="grid grid-cols-2 gap-3">

                      <div className="bg-[#F5F0E6] rounded-xl p-4">
                        <p className="text-xs text-gray-500">Floor</p>
                        <p className="font-semibold text-[#173F35] mt-1">
                          {room.floor}
                        </p>
                      </div>

                      <div className="bg-[#F5F0E6] rounded-xl p-4">
                        <p className="text-xs text-gray-500">
                          Guest Capacity
                        </p>
                        <p className="font-semibold text-[#173F35] mt-1">
                          👤 {room.capacity} Guests
                        </p>
                      </div>

                    </div>

                    <p className="text-gray-600 text-sm leading-6 mt-5 min-h-[48px]">
                      {room.description ||
                        "Enjoy a comfortable and relaxing stay in this room."}
                    </p>

                    <div className="mt-6">

                      <p className="text-sm font-bold text-[#173F35] mb-3">
                        Room Amenities
                      </p>

                      <div className="flex flex-wrap gap-2">

                        {room.amenities?.length ? (
                          room.amenities.map((amenity, index) => (
                            <span
                              key={index}
                              className="bg-[#F5F0E6] border border-[#E8E0D1] text-[#456052] text-xs font-medium px-3 py-2 rounded-lg"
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
                    <div className="mt-7 pt-5 border-t border-[#EAE5DB]">

                      <div className="flex items-end justify-between gap-3">

                        <div>
                          <p className="text-xs text-gray-500">
                            Starting from
                          </p>

                          <p className="text-3xl font-bold text-[#173F35] mt-1">
                            ₹{room.pricePerNight.toLocaleString("en-IN")}
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            per night
                          </p>
                        </div>

                        <button
                          onClick={() => {
                            const token = localStorage.getItem("token");

                            if (!token) {
                              router.push("/login");
                              return;
                            }

                            router.push(`/booking/${room._id}`);
                          }}
                          className="bg-[#173F35] hover:bg-[#24594B] text-white px-5 py-3 rounded-xl font-semibold text-sm transition shadow-md"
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
