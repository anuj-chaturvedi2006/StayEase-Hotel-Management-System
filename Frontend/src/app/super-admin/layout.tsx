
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

  const pageTitles: Record<string, string> = {
    "/super-admin/dashboard": "Dashboard",
    "/super-admin/bookings": "Booking Management",
    "/super-admin/hotels": "Hotel Management",
    "/super-admin/rooms": "Room Management",
    "/super-admin/users": "User Management",
    "/super-admin/roles": "Roles & Permissions",
    "/super-admin/reports": "Reports",
    "/super-admin/activity": "Activity",
    "/super-admin/settings": "Settings",
  };

  const title = pageTitles[pathname] || "Super Admin";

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
