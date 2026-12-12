
"use client";

import { useRouter } from "next/navigation";

export default function AboutPage() {
  const router = useRouter();

  return (
    <main className="bg-[#F5F0E6] min-h-screen">

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#173F35] text-white">
        <div className="absolute -top-32 -right-20 w-96 h-96 bg-[#D6B879]/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-5 md:px-10 py-20 md:py-28 text-center">
          <span className="text-[#D6B879] uppercase tracking-[0.25em] text-sm font-semibold">
            Discover StayEase
          </span>

          <h1 className="text-4xl md:text-6xl font-semibold mt-6 leading-tight">
            More Than Just a Stay
          </h1>

          <p className="max-w-2xl mx-auto mt-6 text-[#E8E3D8] text-base md:text-lg leading-8">
            We believe every journey deserves a comfortable stay.
            StayEase helps you discover hotels and find a place
            where you can feel at home.
          </p>

          <button
            onClick={() => router.push("/hotels")}
            className="mt-9 bg-[#D6B879] hover:bg-[#c7a65e] text-[#173F35] px-8 py-4 rounded-xl font-bold transition"
          >
            Explore Hotels →
          </button>
        </div>
      </section>

      {/* About StayEase */}
      <section className="max-w-7xl mx-auto px-5 md:px-10 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">

          <div>
            <span className="text-[#A78745] font-bold uppercase tracking-widest text-sm">
              Who We Are
            </span>

            <h2 className="text-3xl md:text-4xl font-semibold text-[#173F35] mt-4 leading-tight">
              Making Every Stay
              <br />
              Comfortable & Memorable
            </h2>

            <p className="text-gray-600 mt-6 leading-8">
              StayEase is a hotel discovery and booking platform
              designed to make finding your next stay simple and
              convenient.
            </p>

            <p className="text-gray-600 mt-4 leading-8">
              From exploring hotel facilities to comparing room
              options and viewing prices, we bring important
              information together to help you make a confident
              booking decision.
            </p>

            <p className="text-gray-600 mt-4 leading-8">
              Our goal is to make the hotel discovery experience
              smooth, transparent and enjoyable.
            </p>
          </div>

          <div className="bg-[#173F35] rounded-[2rem] p-8 md:p-12 text-white relative overflow-hidden">
            <div className="absolute -right-16 -top-16 w-64 h-64 bg-[#D6B879]/10 rounded-full" />

            <div className="relative">
              <div className="text-5xl mb-7">🏨</div>

              <h3 className="text-3xl font-semibold leading-snug">
                Your Comfort,
                <br />
                Our Priority.
              </h3>

              <p className="text-[#E8E3D8] mt-5 leading-8">
                Every detail matters when it comes to choosing
                the right place to stay. We aim to make that
                choice easier for every traveller.
              </p>

              <div className="mt-9 border-t border-white/20 pt-6">
                <p className="text-[#D6B879] font-semibold tracking-widest text-sm">
                  THE STAYEASE EXPERIENCE
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Mission and Vision */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-5 md:px-10">

          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-[#A78745] font-bold uppercase tracking-widest text-sm">
              Our Purpose
            </span>

            <h2 className="text-3xl md:text-4xl font-semibold text-[#173F35] mt-4">
              What Drives Us
            </h2>

            <p className="text-gray-500 mt-4 leading-7">
              Everything we do is focused on creating a better
              hotel discovery and booking experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">

            <div className="bg-[#F5F0E6] rounded-3xl p-8 md:p-10 border border-[#E8E0D1]">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-2xl">
                🎯
              </div>

              <h3 className="text-2xl font-semibold text-[#173F35] mt-6">
                Our Mission
              </h3>

              <p className="text-gray-600 mt-4 leading-8">
                To simplify hotel discovery by providing an
                accessible platform where travellers can explore
                hotel details, facilities and room options with ease.
              </p>
            </div>

            <div className="bg-[#F5F0E6] rounded-3xl p-8 md:p-10 border border-[#E8E0D1]">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-2xl">
                🌟
              </div>

              <h3 className="text-2xl font-semibold text-[#173F35] mt-6">
                Our Vision
              </h3>

              <p className="text-gray-600 mt-4 leading-8">
                To build a trusted and convenient hotel management
                and booking experience that connects travellers
                with comfortable places to stay.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Why Choose StayEase */}
      <section className="max-w-7xl mx-auto px-5 md:px-10 py-20">

        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-[#A78745] font-bold uppercase tracking-widest text-sm">
            Why StayEase
          </span>

          <h2 className="text-3xl md:text-4xl font-semibold text-[#173F35] mt-4">
            Why Choose StayEase?
          </h2>

          <p className="text-gray-500 mt-4 leading-7">
            A simple and convenient way to discover your next stay.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

          {[
            {
              icon: "🔎",
              title: "Easy Discovery",
              description:
                "Explore available hotels and find accommodation that suits your needs.",
            },
            {
              icon: "🏨",
              title: "Hotel Information",
              description:
                "View hotel details, locations and available facilities.",
            },
            {
              icon: "🛏️",
              title: "Room Choices",
              description:
                "Explore room types, amenities, capacity and pricing.",
            },
            {
              icon: "📋",
              title: "Easy Booking",
              description:
                "Move through a simple booking process with your account.",
            },
          ].map((item, index) => (
            <div
              key={index}
              className="bg-white border border-[#E8E0D1] rounded-3xl p-7 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
            >
              <div className="w-14 h-14 bg-[#F5F0E6] rounded-2xl flex items-center justify-center text-2xl">
                {item.icon}
              </div>

              <h3 className="text-xl font-semibold text-[#173F35] mt-6">
                {item.title}
              </h3>

              <p className="text-gray-500 text-sm leading-7 mt-3">
                {item.description}
              </p>
            </div>
          ))}

        </div>
      </section>

      {/* Call To Action */}
      <section className="px-5 md:px-10 pb-20">
        <div className="max-w-7xl mx-auto bg-[#173F35] rounded-[2rem] px-7 py-14 md:p-16 text-center text-white relative overflow-hidden">

          <div className="absolute -top-28 -right-20 w-80 h-80 bg-[#D6B879]/10 rounded-full blur-2xl" />

          <div className="relative">
            <span className="text-[#D6B879] uppercase tracking-widest text-sm font-semibold">
              Start Your Journey
            </span>

            <h2 className="text-3xl md:text-5xl font-semibold mt-5">
              Find Your Perfect Stay
            </h2>

            <p className="text-[#E8E3D8] max-w-xl mx-auto mt-5 leading-8">
              Explore our available hotels and discover a place
              that makes your journey more comfortable.
            </p>

            <button
              onClick={() => router.push("/hotels")}
              className="mt-8 bg-[#D6B879] hover:bg-[#c7a65e] text-[#173F35] px-8 py-4 rounded-xl font-bold transition"
            >
              Explore Hotels →
            </button>
          </div>

        </div>
      </section>

    </main>
  );
}
