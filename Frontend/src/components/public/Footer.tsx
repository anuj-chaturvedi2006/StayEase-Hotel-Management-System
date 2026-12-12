
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#173F35] text-white">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand */}
          <div>
            <Link href="/" className="inline-block">
              <h2 className="text-3xl font-serif font-bold tracking-wide">
                Stay<span className="text-[#D6B879]">Ease</span>
              </h2>
            </Link>

            <p className="text-gray-300 text-sm leading-7 mt-5 max-w-xs">
              Discover comfortable stays and explore hotels with ease.
              Your next stay begins with StayEase.
            </p>

            <div className="mt-6">
              <span className="text-[#D6B879] text-sm tracking-widest">
                COMFORT • ELEGANCE • EXPERIENCE
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-[#D6B879]">
              Quick Links
            </h3>

            <ul className="space-y-4 text-sm text-gray-300">
              <li>
                <Link href="/" className="hover:text-[#D6B879] transition">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/hotels" className="hover:text-[#D6B879] transition">
                  Explore Hotels
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#D6B879] transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#D6B879] transition">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-[#D6B879]">
              Customer Support
            </h3>

            <ul className="space-y-4 text-sm text-gray-300">
              <li>
                <Link href="/login" className="hover:text-[#D6B879] transition">
                  Login
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[#D6B879] transition">
                  Create Account
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#D6B879] transition">
                  Help & Support
                </Link>
              </li>
              <li>
                <Link href="/hotels" className="hover:text-[#D6B879] transition">
                  Find a Hotel
                </Link>
              </li>
            </ul>
          </div>

          {/* Stay Connected */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-[#D6B879]">
              Stay Connected
            </h3>

            <p className="text-sm text-gray-300 leading-7">
              Have questions or need assistance with your stay?
              We would love to hear from you.
            </p>

            <Link
              href="/contact"
              className="inline-block mt-5 border border-[#D6B879] text-[#D6B879] px-6 py-3 text-sm rounded hover:bg-[#D6B879] hover:text-[#173F35] transition duration-300"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-white/15">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-5 flex flex-col md:flex-row justify-between items-center gap-3 text-sm text-gray-300">
          <p>
            © {new Date().getFullYear()} StayEase. All rights reserved.
          </p>

          <p>
            Designed for a comfortable stay.
          </p>
        </div>
      </div>
    </footer>
  );
}
