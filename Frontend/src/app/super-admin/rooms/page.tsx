
"use client";

import { useEffect, useMemo, useState } from "react";
import api from "../../../lib/api";

interface Hotel {
  _id: string;
  hotelName: string;
  hotelCode: string;
}

interface Room {
  _id: string;
  roomNumber: string;
  floor: number;
  roomType: string;
  pricePerNight: number;
  capacity: number;
  status: string;
  description?: string;
  amenities?: string[];
  hotel?: Hotel;
}

const initialForm = {
  hotel: "",
  roomNumber: "",
  floor: "",
  roomType: "single",
  pricePerNight: "",
  capacity: "",
  description: "",
  amenities: "",
};

const statusOptions = [
  "available",
  "occupied",
  "maintenance",
  "cleaning",
];

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [hotelFilter, setHotelFilter] = useState("all");

  const getToken = () => localStorage.getItem("token");

  const config = {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  };

  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/rooms", config);
      setRooms(response.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to fetch rooms");
    } finally {
      setLoading(false);
    }
  };

  const fetchHotels = async () => {
    try {
      const response = await api.get("/hotels", config);
      setHotels(response.data.data || []);
    } catch (err: any) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRooms();
    fetchHotels();
  }, []);

  const stats = useMemo(() => ({
    total: rooms.length,
    available: rooms.filter((r) => r.status === "available").length,
    occupied: rooms.filter((r) => r.status === "occupied").length,
    maintenance: rooms.filter((r) => r.status === "maintenance").length,
    cleaning: rooms.filter((r) => r.status === "cleaning").length,
  }), [rooms]);

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        room.roomNumber.toLowerCase().includes(searchText) ||
        room.hotel?.hotelName?.toLowerCase().includes(searchText) ||
        room.roomType.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" || room.status === statusFilter;

      const matchesHotel =
        hotelFilter === "all" || room.hotel?._id === hotelFilter;

      return matchesSearch && matchesStatus && matchesHotel;
    });
  }, [rooms, search, statusFilter, hotelFilter]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const openAddForm = () => {
    setEditingRoomId(null);
    setForm(initialForm);
    setShowForm(true);
  };

  const handleEdit = (room: Room) => {
    setEditingRoomId(room._id);

    setForm({
      hotel: room.hotel?._id || "",
      roomNumber: room.roomNumber,
      floor: String(room.floor),
      roomType: room.roomType,
      pricePerNight: String(room.pricePerNight),
      capacity: String(room.capacity),
      description: room.description || "",
      amenities: room.amenities?.join(", ") || "",
    });

    setShowForm(true);
    setSelectedRoom(null);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingRoomId(null);
    setForm(initialForm);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSaving(true);

      const payload = {
        ...form,
        floor: Number(form.floor),
        pricePerNight: Number(form.pricePerNight),
        capacity: Number(form.capacity),
        amenities: form.amenities
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      let response;

      if (editingRoomId) {
        response = await api.put(
          `/rooms/${editingRoomId}`,
          payload,
          config
        );
      } else {
        response = await api.post("/rooms", payload, config);
      }

      alert(response.data.message || "Room saved successfully");

      closeForm();
      await fetchRooms();
    } catch (err: any) {
      alert(err.response?.data?.message || "Unable to save room");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (roomId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this room?"
    );

    if (!confirmed) return;

    try {
      const response = await api.delete(`/rooms/${roomId}`, config);

      alert(response.data.message || "Room deleted successfully");

      setSelectedRoom(null);
      await fetchRooms();
    } catch (err: any) {
      alert(err.response?.data?.message || "Unable to delete room");
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "available":
        return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
      case "occupied":
        return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
      case "maintenance":
        return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
      case "cleaning":
        return "bg-sky-50 text-sky-700 ring-1 ring-sky-200";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const statCards = [
    {
      title: "Total Rooms",
      value: stats.total,
      icon: "🏨",
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Available",
      value: stats.available,
      icon: "✓",
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Occupied",
      value: stats.occupied,
      icon: "👤",
      color: "bg-rose-50 text-rose-600",
    },
    {
      title: "Maintenance",
      value: stats.maintenance,
      icon: "🔧",
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Cleaning",
      value: stats.cleaning,
      icon: "🧹",
      color: "bg-sky-50 text-sky-600",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 bg-white px-5 py-6 sm:px-8 lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 text-sm font-medium text-indigo-600">
            Super Admin / Rooms
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Room Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage hotel rooms, availability and room information.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
        >
          + Add New Room
        </button>
      </div>

      <main className="space-y-6 p-5 sm:p-8">
        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {statCards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {card.title}
                  </p>
                  <h2 className="mt-3 text-3xl font-bold text-slate-900">
                    {card.value}
                  </h2>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl font-bold ${card.color}`}>
                  {card.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Room Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  All Rooms
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Showing {filteredRooms.length} of {rooms.length} rooms
                </p>
              </div>

              <button
                onClick={fetchRooms}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                ↻ Refresh
              </button>
            </div>

            {/* Filters */}
            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="relative">
                <span className="absolute left-3 top-3 text-slate-400">
                  ⌕
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search room, hotel or type..."
                  className="w-full rounded-xl border border-slate-200 py-3 pl-9 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <select
                value={hotelFilter}
                onChange={(e) => setHotelFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="all">All Hotels</option>
                {hotels.map((hotel) => (
                  <option key={hotel._id} value={hotel._id}>
                    {hotel.hotelName}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm capitalize outline-none focus:border-indigo-500"
              >
                <option value="all">All Statuses</option>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4 font-semibold">Room</th>
                  <th className="px-6 py-4 font-semibold">Hotel</th>
                  <th className="px-6 py-4 font-semibold">Floor</th>
                  <th className="px-6 py-4 font-semibold">Room Type</th>
                  <th className="px-6 py-4 font-semibold">Price / Night</th>
                  <th className="px-6 py-4 font-semibold">Capacity</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-16 text-center text-slate-500">
                      Loading rooms...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-16 text-center text-rose-600">
                      {error}
                      <button
                        onClick={fetchRooms}
                        className="ml-3 font-semibold underline"
                      >
                        Try again
                      </button>
                    </td>
                  </tr>
                ) : filteredRooms.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-16 text-center">
                      <div className="text-4xl">🏨</div>
                      <p className="mt-3 font-semibold text-slate-700">
                        No rooms found
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        Try changing your search or filters.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredRooms.map((room) => (
                    <tr
                      key={room._id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-900">
                          {room.roomNumber}
                        </div>
                        <div className="mt-1 text-xs text-slate-400">
                          Room ID: {room._id.slice(-6)}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-700">
                          {room.hotel?.hotelName || "N/A"}
                        </div>
                        <div className="mt-1 text-xs text-slate-400">
                          {room.hotel?.hotelCode || ""}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {room.floor}
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold capitalize text-indigo-700">
                          {room.roomType}
                        </span>
                      </td>

                      <td className="px-6 py-4 font-semibold text-slate-800">
                        ₹{room.pricePerNight.toLocaleString("en-IN")}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {room.capacity} Guests
                      </td>

                      <td className="px-6 py-4">
                        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(room.status)}`}>
                          {room.status}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setSelectedRoom(room)}
                            title="View details"
                            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                          >
                            View
                          </button>

                          <button
                            onClick={() => handleEdit(room)}
                            className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(room._id)}
                            className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingRoomId ? "Edit Room" : "Add New Room"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the room information below.
                </p>
              </div>

              <button
                onClick={closeForm}
                className="rounded-lg px-3 py-2 text-xl text-slate-400 hover:bg-slate-100"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Select Hotel *
                  </label>
                  <select
                    name="hotel"
                    value={form.hotel}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="">Choose Hotel</option>
                    {hotels.map((hotel) => (
                      <option key={hotel._id} value={hotel._id}>
                        {hotel.hotelName} ({hotel.hotelCode})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Room Number *
                  </label>
                  <input
                    name="roomNumber"
                    value={form.roomNumber}
                    onChange={handleChange}
                    placeholder="e.g. 101"
                    required
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Floor *
                  </label>
                  <input
                    type="number"
                    name="floor"
                    value={form.floor}
                    onChange={handleChange}
                    min="0"
                    required
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Room Type *
                  </label>
                  <select
                    name="roomType"
                    value={form.roomType}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="single">Single</option>
                    <option value="double">Double</option>
                    <option value="deluxe">Deluxe</option>
                    <option value="suite">Suite</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Price Per Night (₹) *
                  </label>
                  <input
                    type="number"
                    name="pricePerNight"
                    value={form.pricePerNight}
                    onChange={handleChange}
                    min="0"
                    required
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Capacity *
                  </label>
                  <input
                    type="number"
                    name="capacity"
                    value={form.capacity}
                    onChange={handleChange}
                    min="1"
                    required
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Enter room description..."
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Amenities
                  </label>
                  <input
                    name="amenities"
                    value={form.amenities}
                    onChange={handleChange}
                    placeholder="AC, WiFi, TV, Balcony"
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500"
                  />
                  <p className="mt-1 text-xs text-slate-400">
                    Separate amenities using commas.
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingRoomId
                    ? "Update Room"
                    : "Save Room"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Room Details Modal */}
      {selectedRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-slate-900 px-6 py-5 text-white">
              <div>
                <p className="text-xs text-slate-300">ROOM DETAILS</p>
                <h2 className="mt-1 text-2xl font-bold">
                  Room {selectedRoom.roomNumber}
                </h2>
              </div>
              <button
                onClick={() => setSelectedRoom(null)}
                className="text-2xl text-slate-300 hover:text-white"
              >
                ×
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Status</span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(selectedRoom.status)}`}>
                  {selectedRoom.status}
                </span>
              </div>

              {[
                ["Hotel", selectedRoom.hotel?.hotelName || "N/A"],
                ["Hotel Code", selectedRoom.hotel?.hotelCode || "N/A"],
                ["Room Type", selectedRoom.roomType],
                ["Floor", selectedRoom.floor],
                ["Capacity", `${selectedRoom.capacity} Guests`],
                ["Price / Night", `₹${selectedRoom.pricePerNight.toLocaleString("en-IN")}`],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-slate-100 pb-3 text-sm"
                >
                  <span className="text-slate-500">{label}</span>
                  <span className="font-semibold capitalize text-slate-800">
                    {value}
                  </span>
                </div>
              ))}

              <div>
                <p className="mb-2 text-sm font-semibold text-slate-700">
                  Description
                </p>
                <p className="text-sm text-slate-500">
                  {selectedRoom.description || "No description available."}
                </p>
              </div>

              <div>
                <p className="mb-2 text-sm font-semibold text-slate-700">
                  Amenities
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedRoom.amenities?.length ? (
                    selectedRoom.amenities.map((item) => (
                      <span
                        key={item}
                        className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700"
                      >
                        {item}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-slate-400">
                      No amenities listed.
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 p-5">
              <button
                onClick={() => setSelectedRoom(null)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600"
              >
                Close
              </button>
              <button
                onClick={() => handleEdit(selectedRoom)}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Edit Room
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
