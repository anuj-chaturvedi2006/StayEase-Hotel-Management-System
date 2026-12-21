
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface SidebarProps {
  mobileMenu: boolean;
  setMobileMenu: (value: boolean) => void;
}

const menuItems = [
  { name: "Dashboard", icon: "▦", path: "/super-admin/dashboard" },
  { name: "Hotels", icon: "⌂", path: "/super-admin/hotels" },
  { name: "Rooms", icon: "▤", path: "/super-admin/rooms" },
  { name: "Bookings", icon: "▣", path: "/super-admin/bookings" },
  { name: "Users", icon: "♙", path: "/super-admin/users" },
  { name: "Activity", icon: "▥", path: "/super-admin/activity" },
  { name: "Roles & Permissions", icon: "♧", path: "/super-admin/roles" },
  { name: "Reports", icon: "▥", path: "/super-admin/reports" },
  { name: "Settings", icon: "⚙", path: "/super-admin/settings" },
];

export default function Sidebar({
  mobileMenu,
  setMobileMenu,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[255px] flex-col bg-[#171f3b] text-white transition-transform duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-24 items-center gap-3 border-b border-white/10 px-7">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-amber-300 text-2xl text-amber-300">
            ♜
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-wide">
              Stay<span className="text-amber-300">Ease</span>
            </h1>
            <p className="text-[10px] tracking-[3px] text-gray-400">
              HOTEL MANAGEMENT
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div className="px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[2px] text-gray-500">
            Main Menu
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const isActive =
                pathname === item.path ||
                pathname.startsWith(item.path + "/");

              return (
                <Link
                  key={item.name}
                  href={item.path}
                  onClick={() => setMobileMenu(false)}
                  className={`flex w-full items-center gap-4 rounded-xl px-4 py-3 text-left text-sm transition ${
                    isActive
                      ? "bg-[#5145cd] font-semibold text-white shadow-lg shadow-indigo-950/30"
                      : "text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="w-5 text-center text-lg">
                    {item.icon}
                  </span>
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Promo */}
        <div className="mt-auto p-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="mb-3 flex h-20 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-700 text-4xl">
              🏨
            </div>

            <h3 className="text-sm font-semibold">
              Manage Your Hotels
            </h3>

            <p className="mt-2 text-xs leading-5 text-gray-400">
              Manage your properties, rooms and users from one place.
            </p>

            <Link
              href="/super-admin/hotels"
              onClick={() => setMobileMenu(false)}
              className="mt-4 block w-full rounded-lg bg-[#5145cd] py-2 text-center text-xs font-semibold hover:bg-indigo-600"
            >
              Manage Hotels
            </Link>
          </div>

          <div className="mt-5 border-t border-white/10 pt-4">
            <p className="text-xs text-gray-400">Logged in as</p>
            <p className="mt-1 font-semibold">Super Admin</p>
          </div>
        </div>
      </aside>
    </>
  );
}
