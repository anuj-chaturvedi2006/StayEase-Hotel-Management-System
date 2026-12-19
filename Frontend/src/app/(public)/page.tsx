"use client"
import FeaturedHotels from "../../components/public/FearturedHotels"
import Link from "next/link";

const features = [
  {
    icon: "🏨",
    title: "Premium Hotels",
    description: "Explore comfortable and premium hotels for your perfect stay.",
  },
  {
    icon: "🔍",
    title: "Easy Discovery",
    description: "Find hotels and rooms that match your travel preferences.",
  },
  {
    icon: "🛎️",
    title: "Easy Booking",
    description: "Choose your preferred room and enjoy a simple booking experience.",
  },
  {
    icon: "✨",
    title: "Comfortable Stay",
    description: "Experience convenience, comfort and memorable hospitality.",
  },
];

export default function Home() {
  return (
    <div className="bg-[#F5F0E6]">

      {/* Hero Section */}
     <section
  className="relative min-h-[650px] flex items-center bg-cover bg-center overflow-hidden"
  style={{
    backgroundImage: "url('/images/hero-hotel.jpg')",
  }}
>
       <div className="absolute inset-0 bg-gradient-to-r from-[#102E27]/95 via-[#173F35]/75 to-[#173F35]/20" />
        <div className="relative max-w-7xl mx-auto w-full px-6 md:px-10 py-24">
          <div className="max-w-3xl">
            <p className="text-[#D6B879] uppercase tracking-[5px] text-sm mb-6">
              Welcome to StayEase
            </p>

            <h1 className="text-5xl md:text-7xl font-serif text-white leading-tight">
              Discover Your
              <br />
              <span className="text-[#D6B879] italic">
                Perfect Stay
              </span>
            </h1>

            <p className="text-gray-200 text-lg leading-8 mt-7 max-w-xl">
              Discover beautiful hotels, explore comfortable rooms and
              make your next journey a memorable experience with StayEase.
            </p>

            <div className="flex flex-wrap gap-4 mt-10">
              <Link
                href="/hotels"
                className="bg-[#D6B879] text-[#173F35] px-8 py-4 font-semibold rounded hover:bg-white transition duration-300"
              >
                Explore Hotels →
              </Link>

              <Link
                href="/about"
                className="border border-white text-white px-8 py-4 rounded hover:bg-white hover:text-[#173F35] transition duration-300"
              >
                Discover StayEase
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 right-0 w-1/3 h-1/2 bg-[#D6B879]/10 blur-3xl rounded-full" />
      </section>

      {/* Search Section */}
      <section className="relative max-w-6xl mx-auto px-6 -mt-12 z-10">
        <div className="bg-white shadow-xl rounded-xl p-7 md:p-9">
          <div className="mb-6">
            <p className="text-[#D6B879] text-xs tracking-[3px] uppercase font-semibold">
              Start Your Journey
            </p>
            <h2 className="text-2xl font-serif text-[#173F35] mt-2">
              Find Your Perfect Hotel
            </h2>
          </div>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm text-gray-600 mb-2">
                Destination
              </label>
              <input
                type="text"
                placeholder="Where do you want to stay?"
                className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#173F35]"
              />
            </div>

            <div className="flex items-end">
              <Link
                href="/hotels"
                className="w-full text-center bg-[#173F35] text-white px-8 py-3 rounded-lg hover:bg-[#24594B] transition"
              >
                Search Hotels
              </Link>
            </div>
          </div>
        </div>
      </section>
      {/* Featured Hotels Section */}
<FeaturedHotels />


      {/* Welcome Section */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-24">
        <div className="grid md:grid-cols-2 gap-14 items-center">
          <div>
            <p className="text-[#B49450] uppercase tracking-[4px] text-sm font-semibold">
              About StayEase
            </p>

            <h2 className="text-4xl md:text-5xl font-serif text-[#173F35] mt-5 leading-tight">
              A Better Way to
              <br />
              Experience Every Stay
            </h2>

            <p className="text-gray-600 leading-8 mt-7">
              At StayEase, we believe finding the right hotel should be
              simple and convenient. Explore available hotels, discover
              room options and choose a stay that suits your needs.
            </p>

            <Link
              href="/about"
              className="inline-block mt-8 text-[#173F35] font-semibold border-b-2 border-[#D6B879] pb-2 hover:text-[#B49450] transition"
            >
              Learn More About Us →
            </Link>
          </div>

          <div className="bg-[#173F35] rounded-2xl min-h-[350px] flex items-center justify-center p-10 relative overflow-hidden">
            <div className="absolute w-64 h-64 border border-[#D6B879]/30 rounded-full" />
            <div className="absolute w-48 h-48 border border-[#D6B879]/30 rounded-full" />

            <div className="relative text-center">
              <span className="text-7xl">🏨</span>
              <h3 className="text-3xl font-serif text-[#D6B879] mt-7">
                StayEase
              </h3>
              <p className="text-gray-300 mt-3 tracking-widest text-sm">
                YOUR STAY, OUR PRIORITY
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-[#B49450] uppercase tracking-[4px] text-sm font-semibold">
              Why Choose Us
            </p>

            <h2 className="text-4xl md:text-5xl font-serif text-[#173F35] mt-5">
              The StayEase Experience
            </h2>

            <p className="text-gray-500 mt-5 leading-7">
              Everything you need to discover and book your next comfortable stay.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="p-8 border border-gray-100 rounded-xl text-center hover:shadow-xl hover:-translate-y-2 transition duration-300"
              >
                <div className="text-5xl mb-6">{feature.icon}</div>

                <h3 className="text-xl font-serif font-semibold text-[#173F35]">
                  {feature.title}
                </h3>

                <p className="text-gray-500 text-sm leading-7 mt-4">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Explore Hotels CTA */}
      <section className="bg-[#173F35] py-24">
        <div className="max-w-4xl mx-auto text-center px-6">
          <p className="text-[#D6B879] uppercase tracking-[4px] text-sm">
            Your Journey Starts Here
          </p>

          <h2 className="text-4xl md:text-5xl font-serif text-white mt-6 leading-tight">
            Ready to Find Your
            <br />
            Next Perfect Stay?
          </h2>

          <p className="text-gray-300 mt-6 leading-8">
            Explore our available hotels and discover a comfortable
            place for your next journey.
          </p>

          <Link
            href="/hotels"
            className="inline-block mt-9 bg-[#D6B879] text-[#173F35] px-9 py-4 rounded font-semibold hover:bg-white transition duration-300"
          >
            Explore All Hotels →
          </Link>
        </div>
      </section>

    </div>
  );
}
