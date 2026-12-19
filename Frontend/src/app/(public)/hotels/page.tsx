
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
        const response = await api.get("/hotels/customer");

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
  }, []);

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
    <main className="min-h-screen bg-[#F5F0E6] text-[#243B32]">

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#173F35] px-5 py-20 text-white sm:px-10 lg:px-16 lg:py-28">

        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-[#D6B879]/20" />
        <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full border border-[#D6B879]/20" />
        <div className="absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-[#D6B879]/10 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-7xl">

          <span className="inline-flex items-center gap-2 rounded-full border border-[#D6B879]/40 px-5 py-2 text-xs font-semibold tracking-[0.2em] text-[#D6B879]">
            <span className="h-2 w-2 rounded-full bg-[#D6B879]" />
            WELCOME TO STAYEASE
          </span>

          <div className="mt-7 max-w-3xl">
            <p className="mb-3 text-sm uppercase tracking-[0.25em] text-[#D6B879]">
              Discover · Relax · Experience
            </p>

            <h1 className="text-4xl font-semibold leading-tight sm:text-5xl lg:text-7xl">
              Find Your Perfect
              <span className="mt-2 block font-serif italic text-[#D6B879]">
                Luxury Stay.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
              Discover exceptional hotels, thoughtful hospitality
              and beautiful spaces designed to make every journey memorable.
            </p>
          </div>

          {/* Search */}
          <div className="mt-10 flex max-w-3xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row sm:items-center">

            <div className="flex flex-1 items-center gap-3 px-4">
              <span className="text-xl text-[#A68A52]">⌕</span>

              <input
                type="text"
                placeholder="Search hotel, city or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full min-w-0 bg-transparent py-4 text-sm text-[#173F35] outline-none placeholder:text-gray-400"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="px-2 text-gray-400 hover:text-[#173F35]"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>

            <button
              onClick={() =>
                document.getElementById("hotel-list")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
              className="rounded-xl bg-[#173F35] px-8 py-4 text-sm font-semibold text-[#D6B879] transition hover:bg-[#245849]"
            >
              Explore Hotels →
            </button>
          </div>

          <div className="mt-7 flex flex-wrap gap-x-7 gap-y-3 text-xs tracking-wide text-white/75 sm:text-sm">
            <span>✦ Exceptional Comfort</span>
            <span>✦ Thoughtful Hospitality</span>
            <span>✦ Memorable Experiences</span>
          </div>
        </div>
      </section>

      {/* Hotels Listing */}
      <section
        id="hotel-list"
        className="mx-auto max-w-7xl px-5 py-16 sm:px-10 lg:px-8 lg:py-20"
      >

        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#A68A52]">
              Explore StayEase
            </p>

            <h2 className="mt-3 font-serif text-3xl font-semibold text-[#173F35] sm:text-4xl">
              Our Distinguished Hotels
            </h2>

            <p className="mt-3 text-sm text-gray-500">
              Find a beautiful place for your next memorable journey.
            </p>
          </div>

          {!loading && !error && (
            <div className="w-fit border border-[#D6B879]/50 bg-white px-5 py-3">
              <p className="text-sm font-semibold text-[#173F35]">
                {filteredHotels.length} Hotels Available
              </p>
            </div>
          )}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center bg-white">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#D6B879] border-t-[#173F35]" />
            <p className="mt-5 text-sm text-gray-500">
              Discovering beautiful stays...
            </p>
          </div>
        ) : error ? (
          /* Error */
          <div className="border border-red-200 bg-white px-5 py-16 text-center">
            <div className="text-4xl">⚠️</div>

            <h3 className="mt-4 text-xl font-semibold text-[#173F35]">
              Unable to Load Hotels
            </h3>

            <p className="mt-2 text-sm text-gray-500">{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="mt-6 bg-[#173F35] px-7 py-3 text-sm font-semibold text-[#D6B879]"
            >
              Try Again
            </button>
          </div>
        ) : filteredHotels.length === 0 ? (
          /* Empty State */
          <div className="border border-[#E6DDCC] bg-white px-5 py-20 text-center">
            <div className="text-6xl">🏨</div>

            <h3 className="mt-5 font-serif text-2xl font-semibold text-[#173F35]">
              No Hotels Found
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
              {search
                ? "We couldn't find any hotels matching your search. Try another name or location."
                : "There are currently no active hotels available."}
            </p>

            {search && (
              <button
                onClick={() => setSearch("")}
                className="mt-6 bg-[#173F35] px-7 py-3 text-sm font-semibold text-[#D6B879]"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          /* Hotel Cards */
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 xl:grid-cols-3">

            {filteredHotels.map((hotel) => (
              <article
                key={hotel._id}
                className="group overflow-hidden border border-[#E9E1D3] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >

                {/* Hotel Visual */}
                <div className="relative flex h-56 items-center justify-center overflow-hidden bg-[#173F35]">

                  <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-[#D6B879]/30" />
                  <div className="absolute -right-6 -top-6 h-36 w-36 rounded-full border border-[#D6B879]/30" />
                  <div className="absolute -bottom-20 -left-10 h-52 w-52 rounded-full bg-[#D6B879]/10 blur-2xl" />

                  <div className="relative text-center transition duration-300 group-hover:scale-110">
                    <div className="text-7xl">🏨</div>
                    <p className="mt-3 text-xs font-semibold tracking-[0.3em] text-[#D6B879]">
                      STAYEASE
                    </p>
                  </div>

                  <span className="absolute left-4 top-4 border border-[#D6B879]/50 bg-[#173F35]/90 px-4 py-2 text-xs font-semibold text-[#D6B879]">
                    ✦ ACTIVE
                  </span>

                  <span className="absolute bottom-4 right-4 bg-black/40 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm">
                    {hotel.hotelCode}
                  </span>
                </div>

                {/* Hotel Details */}
                <div className="p-6">

                  <h3 className="font-serif text-2xl font-semibold text-[#173F35] transition group-hover:text-[#A68A52]">
                    {hotel.hotelName}
                  </h3>

                  <p className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                    <span className="text-[#A68A52]">📍</span>
                    {hotel.address.city}, {hotel.address.state}
                  </p>

                  <p className="mt-5 min-h-[48px] line-clamp-2 text-sm leading-6 text-gray-500">
                    {hotel.description ||
                      "Enjoy a comfortable and memorable stay with StayEase."}
                  </p>

                  {/* Facilities */}
                  <div className="mt-6">
                    <div className="mb-3 flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-[#173F35]">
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
                              className="border border-[#E9E1D3] bg-[#F5F0E6] px-3 py-2 text-xs font-medium text-[#315B4D]"
                            >
                              {facility}
                            </span>
                          ))}

                          {hotel.facilities.length > 4 && (
                            <span className="bg-[#173F35] px-3 py-2 text-xs font-semibold text-[#D6B879]">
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
                  <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#EEE8DC] py-5">

                    <div className="bg-[#F8F5EF] p-3">
                      <p className="text-xs text-gray-500">
                        Check-in Time
                      </p>
                      <p className="mt-2 text-sm font-semibold text-[#173F35]">
                        🕐 {hotel.checkInTime || "12:00"}
                      </p>
                    </div>

                    <div className="bg-[#F8F5EF] p-3">
                      <p className="text-xs text-gray-500">
                        Check-out Time
                      </p>
                      <p className="mt-2 text-sm font-semibold text-[#173F35]">
                        🕐 {hotel.checkOutTime || "11:00"}
                      </p>
                    </div>

                  </div>

                  {/* Details Button */}
                  <button
                    onClick={() => router.push(`/hotels/${hotel._id}`)}
                    className="flex w-full items-center justify-center gap-2 bg-[#173F35] px-5 py-4 text-sm font-semibold text-[#D6B879] transition hover:bg-[#245849]"
                  >
                    View Hotel Details
                    <span className="transition group-hover:translate-x-1">
                      →
                    </span>
                  </button>

                </div>
              </article>
            ))}

          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="bg-[#102F28] px-5 py-12 text-center text-white sm:px-10">

        <h3 className="font-serif text-3xl font-semibold">
          Stay<span className="text-[#D6B879]">Ease</span>
        </h3>

        <p className="mt-3 text-sm text-white/65">
          Making every stay comfortable and memorable.
        </p>

        <div className="mx-auto mt-8 max-w-7xl border-t border-white/15 pt-6">
          <p className="text-xs text-white/50">
            © {new Date().getFullYear()} StayEase. All rights reserved.
          </p>
        </div>

      </footer>

    </main>
  );
}
