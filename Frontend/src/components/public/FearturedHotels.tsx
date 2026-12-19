
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "../../lib/api";

interface Hotel {
  _id: string;
  hotelName: string;
  hotelCode: string;
    imageUrl?: string;
  imagePublicId?: string;
  address: {
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  facilities?: string[];
  
}

export default function FeaturedHotels() {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHotels = async () => {
      try {
        const response = await api.get("/hotels/customer");

        const hotelData = response.data.data || [];

        setHotels(hotelData.slice(0, 3));
      } catch (error) {
        console.error("Featured Hotels Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHotels();
  }, []);

  return (
    <section className="py-24 bg-[#F5F0E6]">
      <div className="max-w-7xl mx-auto px-6 md:px-10">

        {/* Section Heading */}
        <div className="text-center mb-14">
          <p className="text-[#B49450] uppercase tracking-[4px] text-sm font-semibold">
            Discover Our Hotels
          </p>

          <h2 className="text-4xl md:text-5xl font-serif text-[#173F35] mt-5">
            Featured Hotels
          </h2>

          <p className="text-gray-500 mt-5 max-w-2xl mx-auto leading-7">
            Explore our available hotels and discover the perfect place
            for your next comfortable stay.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-16 text-[#173F35]">
            Loading hotels...
          </div>
        )}

        {/* Empty State */}
        {!loading && hotels.length === 0 && (
          <div className="text-center py-16 bg-white rounded-xl">
            <p className="text-gray-500">
              No hotels are available right now.
            </p>
          </div>
        )}

        {/* Hotel Cards */}
        {!loading && hotels.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {hotels.map((hotel) => (
              <div
                key={hotel._id}
                className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition duration-300 group"
              >
                {/* Hotel Cover */}
               
{/* Hotel Cover */}
<div className="h-56 relative overflow-hidden bg-gradient-to-br from-[#173F35] to-[#356B58]">
  {hotel.imageUrl ? (
    <img
      src={hotel.imageUrl}
      alt={hotel.hotelName}
      className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
    />
  ) : (
    <div className="h-full flex items-center justify-center">
      <div className="text-center">
        <span className="text-6xl">🏨</span>
        <p className="text-[#D6B879] text-xs tracking-[3px] mt-4">
          STAYEASE COLLECTION
        </p>
      </div>
    </div>
  )}

  <span className="absolute top-4 left-4 bg-[#D6B879] text-[#173F35] text-xs font-semibold px-4 py-2 rounded">
    Featured
  </span>
</div>


                {/* Hotel Information */}
                <div className="p-6">
                  <p className="text-xs text-[#B49450] font-semibold tracking-widest uppercase">
                    {hotel.hotelCode}
                  </p>

                  <h3 className="text-2xl font-serif text-[#173F35] mt-2">
                    {hotel.hotelName}
                  </h3>

                  <p className="text-sm text-gray-500 mt-3 min-h-12">
                    {[hotel.address?.street, hotel.address?.city, hotel.address?.state]
                      .filter(Boolean)
                      .join(", ")}
                  </p>

                  {hotel.facilities && hotel.facilities.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {hotel.facilities.slice(0, 3).map((facility) => (
                        <span
                          key={facility}
                          className="text-xs bg-[#F5F0E6] text-[#173F35] px-3 py-2 rounded-full"
                        >
                          {facility}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="border-t border-gray-100 mt-6 pt-5">
                    <Link
                      href={`/hotels/${hotel._id}`}
                      className="flex justify-between items-center text-[#173F35] font-semibold text-sm hover:text-[#B49450] transition"
                    >
                      View Hotel Details
                      <span className="text-xl">→</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* View All */}
        {!loading && hotels.length > 0 && (
          <div className="text-center mt-14">
            <Link
              href="/hotels"
              className="inline-block bg-[#173F35] text-white px-9 py-4 rounded hover:bg-[#24594B] transition duration-300 font-medium"
            >
              View All Hotels →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
