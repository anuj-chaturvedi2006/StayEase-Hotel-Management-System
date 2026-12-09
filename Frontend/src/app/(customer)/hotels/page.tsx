
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "../../../lib/api";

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
  status: string;
}

export default function HotelsPage() {
  const router = useRouter();

  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHotels = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        }

        const response = await api.get("/hotels", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setHotels(
          (response.data.data || []).filter(
            (hotel: Hotel) => hotel.status === "active"
          )
        );
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Unable to load hotels"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHotels();
  }, [router]);

  const filteredHotels = hotels.filter((hotel) => {
    const keyword = search.toLowerCase().trim();

    return (
      hotel.hotelName.toLowerCase().includes(keyword) ||
      hotel.address.city.toLowerCase().includes(keyword) ||
      hotel.address.state.toLowerCase().includes(keyword) ||
      hotel.address.country.toLowerCase().includes(keyword) ||
      hotel.hotelCode.toLowerCase().includes(keyword)
    );
  });

  return (
    <div className="mx-auto max-w-7xl">

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-700 px-5 py-12 text-white shadow-lg sm:px-10 sm:py-16 lg:px-14">

        {/* Background Decoration */}
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blue-400/10 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-300/30 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wider text-blue-100">
            <span className="h-2 w-2 rounded-full bg-green-400" />
            WELCOME TO STAYEASE
          </span>

          <h1 className="mt-6 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
            Find Your Perfect
            <span className="block text-blue-300">
              Stay With Us.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
            Discover comfortable hotels, explore premium facilities
            and make your next journey memorable with StayEase.
          </p>

          {/* Search Bar */}
          <div className="mt-8 flex flex-col gap-3 rounded-2xl bg-white p-2 shadow-xl sm:flex-row sm:items-center">

            <div className="flex flex-1 items-center gap-3 px-3">
              <span className="text-xl">🔍</span>

              <input
                type="text"
                placeholder="Search by hotel name, city or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full min-w-0 bg-transparent py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="shrink-0 rounded-lg px-2 py-1 text-sm text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>

            <button
              onClick={() => {
                document.getElementById("hotel-list")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
              className="rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              Search Hotels
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-5 text-xs text-blue-100 sm:text-sm">
            <span>✓ Comfortable Stays</span>
            <span>✓ Multiple Facilities</span>
            <span>✓ Easy Booking</span>
          </div>
        </div>
      </section>

      {/* Hotels Section */}
      <section id="hotel-list" className="py-10 sm:py-12">

        {/* Section Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              Explore StayEase
            </p>

            <h2 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
              Explore Our Hotels
            </h2>

            <p className="mt-2 text-sm text-gray-500 sm:text-base">
              Choose the perfect hotel for your next stay.
            </p>
          </div>

          {!loading && !error && (
            <div className="w-fit rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
              <p className="text-sm font-semibold text-blue-700">
                {filteredHotels.length} Hotels Available
              </p>
            </div>
          )}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl bg-white">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

            <p className="mt-4 text-sm font-medium text-gray-500">
              Discovering hotels for you...
            </p>
          </div>
        ) : error ? (
          /* Error */
          <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-14 text-center">
            <div className="text-4xl">⚠️</div>

            <h3 className="mt-4 text-xl font-bold text-red-700">
              Unable to Load Hotels
            </h3>

            <p className="mt-2 text-sm text-red-600">
              {error}
            </p>

            <button
              onClick={() => window.location.reload()}
              className="mt-5 rounded-xl bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredHotels.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center shadow-sm">
            <div className="text-6xl">🏨</div>

            <h3 className="mt-5 text-xl font-bold text-gray-900">
              No Hotels Found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              {search
                ? "We couldn't find any hotels matching your search. Try another name or location."
                : "There are currently no active hotels available."}
            </p>

            {search && (
              <button
                onClick={() => setSearch("")}
                className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          /* Hotel Cards */
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">

            {filteredHotels.map((hotel) => (
              <div
                key={hotel._id}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* Hotel Image Placeholder */}
                <div className="relative flex h-52 items-center justify-center overflow-hidden bg-gradient-to-br from-blue-200 via-blue-100 to-slate-200">

                  <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/30 blur-xl" />
                  <div className="absolute -bottom-16 -right-10 h-48 w-48 rounded-full bg-blue-300/30 blur-xl" />

                  <div className="relative text-center transition duration-300 group-hover:scale-110">
                    <div className="text-7xl">🏨</div>

                    <p className="mt-2 text-sm font-bold tracking-widest text-blue-950">
                      STAYEASE
                    </p>
                  </div>

                  <span className="absolute left-4 top-4 rounded-full border border-white/60 bg-white/90 px-3 py-1.5 text-xs font-bold text-green-700 shadow-sm">
                    ● Active
                  </span>

                  <span className="absolute bottom-4 right-4 rounded-lg bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                    {hotel.hotelCode}
                  </span>
                </div>

                {/* Hotel Information */}
                <div className="p-5 sm:p-6">

                  {/* Name and Location */}
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 transition group-hover:text-blue-700">
                      {hotel.hotelName}
                    </h3>

                    <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                      <span>📍</span>
                      {hotel.address.city}, {hotel.address.state}
                    </p>
                  </div>

                  {/* Description */}
                  <p className="mt-4 min-h-[48px] text-sm leading-6 text-gray-500 line-clamp-2">
                    {hotel.description ||
                      "Enjoy a comfortable and memorable stay with StayEase."}
                  </p>

                  {/* Facilities */}
                  <div className="mt-5">
                    <div className="mb-3 flex items-center justify-between">
                      <h4 className="text-sm font-bold text-gray-800">
                        Hotel Facilities
                      </h4>

                      <span className="text-xs text-gray-400">
                        {(hotel.facilities || []).length} Facilities
                      </span>
                    </div>

                    <div className="flex min-h-[60px] flex-wrap content-start gap-2">
                      {(hotel.facilities || []).length > 0 ? (
                        <>
                          {hotel.facilities.slice(0, 4).map((facility, index) => (
                            <span
                              key={`${facility}-${index}`}
                              className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700"
                            >
                              {facility}
                            </span>
                          ))}

                          {hotel.facilities.length > 4 && (
                            <span className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-600">
                              +{hotel.facilities.length - 4} More
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-xs text-gray-400">
                          Facilities information not available
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Check-in / Check-out */}
                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-gray-100 py-5">
                    <div className="rounded-xl bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">
                        Check-in Time
                      </p>

                      <p className="mt-2 font-bold text-gray-800">
                        🕐 {hotel.checkInTime || "12:00"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">
                        Check-out Time
                      </p>

                      <p className="mt-2 font-bold text-gray-800">
                        🕐 {hotel.checkOutTime || "11:00"}
                      </p>
                    </div>
                  </div>

                  {/* View Details */}
                  <button
                    onClick={() => router.push(`/hotels/${hotel._id}`)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 font-semibold text-white shadow-sm transition hover:bg-blue-700"
                  >
                    View Hotel Details
                    <span className="transition group-hover:translate-x-1">
                      →
                    </span>
                  </button>
                </div>
              </div>
            ))}

          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="mt-6 rounded-2xl bg-slate-950 px-5 py-7 text-center text-sm text-slate-400">
        <h3 className="text-xl font-bold text-white">
          Stay<span className="text-blue-400">Ease</span>
        </h3>

        <p className="mt-2">
          Making every stay comfortable and memorable.
        </p>

        <div className="mt-5 border-t border-slate-800 pt-5">
          © {new Date().getFullYear()} StayEase. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
