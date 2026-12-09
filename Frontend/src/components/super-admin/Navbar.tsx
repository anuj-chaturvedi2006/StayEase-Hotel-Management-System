
"use client";

interface NavbarProps {
  title: string;
  setMobileMenu: (value: boolean) => void;
  logout: () => void;
}

export default function Navbar({
  title,
  setMobileMenu,
  logout,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-100 bg-white px-4 shadow-sm sm:px-7">

      {/* Left Section */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileMenu(true)}
          className="rounded-lg border border-gray-200 p-2 text-xl md:hidden"
        >
          ☰
        </button>

        <div>
          <h2 className="text-lg font-bold sm:text-xl">
            {title}
          </h2>

          <p className="hidden text-xs text-gray-400 sm:block">
            Welcome back to your StayEase workspace
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3 sm:gap-5">

        {/* Search */}
        <div className="hidden w-56 items-center gap-2 rounded-xl bg-gray-50 px-3 py-2 md:flex">
          <span className="text-gray-400">⌕</span>
          <input
            placeholder="Search anything..."
            className="w-full bg-transparent text-xs outline-none"
          />
        </div>

        {/* Notifications */}
        <button className="relative text-xl text-gray-500">
          ♧
          <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-red-500" />
        </button>

        {/* Admin Profile */}
        <div className="flex items-center gap-2">
          <div className="hidden text-right sm:block">
            <p className="text-xs font-semibold">Admin</p>
            <p className="text-[10px] text-gray-400">
              Super Admin
            </p>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
            A
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
        >
          Logout
        </button>

      </div>
    </header>
  );
}
