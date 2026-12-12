
"use client";

import { useState } from "react";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    alert("Contact form UI is ready. Backend integration will be added later.");

    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  return (
    <main className="min-h-screen bg-[#F5F0E6]">

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#173F35] text-white">
        <div className="absolute -top-32 -right-20 w-96 h-96 bg-[#D6B879]/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-5 md:px-10 py-20 md:py-24 text-center">
          <span className="text-[#D6B879] uppercase tracking-[0.25em] text-sm font-semibold">
            Get In Touch
          </span>

          <h1 className="text-4xl md:text-6xl font-semibold mt-6">
            Contact StayEase
          </h1>

          <p className="max-w-2xl mx-auto mt-6 text-[#E8E3D8] text-base md:text-lg leading-8">
            Have a question or need assistance? We are here to help
            make your hotel discovery and booking experience easier.
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="max-w-7xl mx-auto px-5 md:px-10 py-16 md:py-20">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Contact Information */}
          <div className="lg:col-span-1">

            <span className="text-[#A78745] font-bold uppercase tracking-widest text-sm">
              Contact Information
            </span>

            <h2 className="text-3xl font-semibold text-[#173F35] mt-4">
              Let's Start a Conversation
            </h2>

            <p className="text-gray-600 leading-7 mt-5">
              Whether you have questions about hotels, rooms or
              bookings, feel free to get in touch with us.
            </p>

            <div className="mt-9 space-y-5">

              <div className="bg-white border border-[#E8E0D1] rounded-2xl p-5 flex items-start gap-4">
                <div className="w-12 h-12 bg-[#F5F0E6] rounded-xl flex items-center justify-center text-xl shrink-0">
                  📍
                </div>

                <div>
                  <h3 className="font-semibold text-[#173F35]">
                    Our Location
                  </h3>
                  <p className="text-gray-500 text-sm mt-2 leading-6">
                    Contact our team for location and support information.
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#E8E0D1] rounded-2xl p-5 flex items-start gap-4">
                <div className="w-12 h-12 bg-[#F5F0E6] rounded-xl flex items-center justify-center text-xl shrink-0">
                  ✉️
                </div>

                <div>
                  <h3 className="font-semibold text-[#173F35]">
                    Email Support
                  </h3>
                  <p className="text-gray-500 text-sm mt-2">
                    Reach out through our contact form.
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#E8E0D1] rounded-2xl p-5 flex items-start gap-4">
                <div className="w-12 h-12 bg-[#F5F0E6] rounded-xl flex items-center justify-center text-xl shrink-0">
                  📞
                </div>

                <div>
                  <h3 className="font-semibold text-[#173F35]">
                    Phone Support
                  </h3>
                  <p className="text-gray-500 text-sm mt-2">
                    Send us your query and we will get back to you.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2 bg-white border border-[#E8E0D1] rounded-3xl p-7 md:p-10 shadow-sm">

            <div className="mb-8">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#173F35]">
                Send Us a Message
              </h2>

              <p className="text-gray-500 mt-3 text-sm">
                Fill out the form below and share your query with us.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <div>
                  <label className="block text-sm font-semibold text-[#173F35] mb-2">
                    Your Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    className="w-full border border-[#E8E0D1] bg-[#FDFCF9] rounded-xl px-4 py-3.5 text-gray-800 outline-none focus:border-[#173F35] focus:ring-2 focus:ring-[#173F35]/10 transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#173F35] mb-2">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                    className="w-full border border-[#E8E0D1] bg-[#FDFCF9] rounded-xl px-4 py-3.5 text-gray-800 outline-none focus:border-[#173F35] focus:ring-2 focus:ring-[#173F35]/10 transition"
                  />
                </div>

              </div>

              <div>
                <label className="block text-sm font-semibold text-[#173F35] mb-2">
                  Subject
                </label>

                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="What is your query about?"
                  required
                  className="w-full border border-[#E8E0D1] bg-[#FDFCF9] rounded-xl px-4 py-3.5 text-gray-800 outline-none focus:border-[#173F35] focus:ring-2 focus:ring-[#173F35]/10 transition"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#173F35] mb-2">
                  Your Message
                </label>

                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Write your message here..."
                  rows={6}
                  required
                  className="w-full border border-[#E8E0D1] bg-[#FDFCF9] rounded-xl px-4 py-3.5 text-gray-800 outline-none focus:border-[#173F35] focus:ring-2 focus:ring-[#173F35]/10 transition resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full md:w-auto bg-[#173F35] hover:bg-[#24594B] text-white px-9 py-4 rounded-xl font-semibold transition shadow-md"
              >
                Send Message →
              </button>

              <p className="text-xs text-gray-400">
                This form is currently a UI demo. Message submission
                will be connected to the backend later.
              </p>

            </form>
          </div>

        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-5 md:px-10 pb-20">
        <div className="max-w-7xl mx-auto bg-[#173F35] rounded-[2rem] px-7 py-12 md:p-14 text-center text-white">
          <span className="text-[#D6B879] uppercase tracking-widest text-sm font-semibold">
            We're Here to Help
          </span>

          <h2 className="text-3xl md:text-4xl font-semibold mt-5">
            Your Next Stay Starts Here
          </h2>

          <p className="text-[#E8E3D8] mt-4 max-w-xl mx-auto leading-7">
            Explore our hotels and discover a comfortable place
            for your next journey.
          </p>
        </div>
      </section>

    </main>
  );
}
