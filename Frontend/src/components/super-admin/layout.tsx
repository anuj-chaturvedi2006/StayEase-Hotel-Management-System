
"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "../../components/super-admin/Sidebar";
import Navbar from "../../components/super-admin/Navbar";

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileMenu, setMobileMenu] = useState(false);
  const pathname = usePathname();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const pageTitles = [
    { path: "/super-admin/dashboard", title: "Dashboard" },
    { path: "/super-admin/bookings", title: "Booking Management" },
    { path: "/super-admin/hotels", title: "Hotel Management" },
    { path: "/super-admin/rooms", title: "Room Management" },
    { path: "/super-admin/users", title: "User Management" },
    { path: "/super-admin/roles", title: "Roles & Permissions" },
    { path: "/super-admin/reports", title: "Reports" },
    { path: "/super-admin/settings", title: "Settings" },
  ];

  const normalizedPath = pathname.replace(/\/$/, "");

  const matchedPage = pageTitles.find(
    (page) =>
      normalizedPath === page.path ||
      normalizedPath.startsWith(`${page.path}/`)
  );

  const title = matchedPage?.title || "Super Admin";

  return (
    <div className="min-h-screen bg-[#f5f6fa] text-[#172033]">
      <div className="flex min-h-screen">
        <Sidebar
          mobileMenu={mobileMenu}
          setMobileMenu={setMobileMenu}
        />

        <main className="min-w-0 flex-1">
          <Navbar
            title={title}
            setMobileMenu={setMobileMenu}
            logout={logout}
          />

          {children}
        </main>
      </div>
    </div>
  );
}
