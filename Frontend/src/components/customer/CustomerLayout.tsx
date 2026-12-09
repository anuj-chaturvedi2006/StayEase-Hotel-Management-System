
"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

interface Customer {
  name: string;
  email: string;
  phone: string;
}

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.replace("/login");
          return;
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/users/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Profile fetch failed");
        }

        setCustomer(result.data);
      } catch (error) {
        console.error("Customer profile error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  // Close mobile menu whenever route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/login");
  };

  const menuItems = [
    {
      label: "Dashboard",
      path: "/customer/dashboard",
      icon: "📊",
    },
    {
      label: "Browse Hotels",
      path: "/hotels",
      icon: "🏨",
    },
    {
      label: "My Bookings",
      path: "/my-bookings",
      icon: "📅",
    },
    {
      label: "My Profile",
      path: "/my-profile",
      icon: "👤",
    },
    {
      label: "Change Password",
      path: "/change-password",
      icon: "🔒",
    },
  ];

  const renderMenuItems = () => (
    <>
      {menuItems.map((item) => {
        const isActive =
          pathname === item.path ||
          pathname.startsWith(item.path + "/");

        return (
          <button
            key={item.path}
            onClick={() => {
              router.push(item.path);
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-4 py-3 rounded-lg transition ${
              isActive
                ? "bg-blue-600 text-white font-medium"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <span className="mr-3">{item.icon}</span>
            {item.label}
          </button>
        );
      })}
    </>
  );

  const renderSidebarContent = () => (
    <>
      <div className="px-6 py-7 border-b border-slate-800 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">
            Stay<span className="text-blue-400">Ease</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Customer Portal
          </p>
        </div>

        {/* Mobile Close Button */}
        <button
          onClick={() => setMobileMenuOpen(false)}
          className="md:hidden text-slate-300 text-2xl"
          aria-label="Close menu"
        >
          ×
        </button>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {renderMenuItems()}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button
          onClick={logout}
          className="w-full text-left px-4 py-3 rounded-lg text-red-400 hover:bg-slate-800 transition"
        >
          🚪 Logout
        </button>
      </div>
    </>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-500 mt-3">Loading Customer Portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">

      {/* Desktop Sidebar */}
      <aside className="w-64 bg-slate-950 text-white hidden md:flex flex-col shrink-0">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-72 max-w-[85vw] bg-slate-950 text-white z-50 flex flex-col transform transition-transform duration-300 md:hidden ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {renderSidebarContent()}
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">

        {/* Navbar */}
        <header className="bg-white border-b border-gray-200 px-4 md:px-6 py-4 md:py-5 flex justify-between items-center">

          <div className="flex items-center gap-3">

            {/* Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg bg-slate-100 text-slate-800 text-2xl hover:bg-slate-200"
              aria-label="Open menu"
            >
              ☰
            </button>

            <div>
              <h2 className="text-lg md:text-xl font-bold text-gray-800">
                Customer Portal
              </h2>
              <p className="text-xs md:text-sm text-gray-500">
                Manage your hotel stays with StayEase
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3">

            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-gray-800">
                {customer?.name || "Customer"}
              </p>
              <p className="text-xs text-gray-500">
                {customer?.email || ""}
              </p>
            </div>

            <div className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg">
              {customer?.name
                ? customer.name.charAt(0).toUpperCase()
                : "C"}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 md:p-6 lg:p-8">
          {children}
        </div>

      </main>
    </div>
  );
}
