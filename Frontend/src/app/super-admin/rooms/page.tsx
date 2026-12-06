
"use client";

import { useEffect, useState } from "react";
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

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const getToken = () => localStorage.getItem("token");

  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/rooms", {
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      setRooms(response.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to fetch rooms");
    } finally {
      setLoading(false);
    }
  };

  const fetchHotels = async () => {
    try {
      const response = await api.get("/hotels", {
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      setHotels(response.data.data || []);
    } catch (err: any) {
      alert(err.response?.data?.message || "Unable to fetch hotels");
    }
  };

  useEffect(() => {
    fetchRooms();
    fetchHotels();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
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

    const config = {
      headers: { Authorization: `Bearer ${getToken()}` },
    };

    let response;

    if (editingRoomId) {
      response = await api.put(`/rooms/${editingRoomId}`, payload, config);
    } else {
      response = await api.post("/rooms", payload, config);
    }

    alert(response.data.message || "Room saved successfully");

    setForm(initialForm);
    setEditingRoomId(null);
    setShowForm(false);
    await fetchRooms();
  } catch (err: any) {
    alert(err.response?.data?.message || "Unable to save room");
  } finally {
    setSaving(false);
  }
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
    description: (room as any).description || "",
    amenities: (room as any).amenities?.join(", ") || "",
  });

  setShowForm(true);
};

const handleDelete = async (roomId: string) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this room?"
  );

  if (!confirmed) return;

  try {
    const response = await api.delete(`/rooms/${roomId}`, {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });

    alert(response.data.message || "Room deleted successfully");
    await fetchRooms();
  } catch (err: any) {
    alert(err.response?.data?.message || "Unable to delete room");
  }
};

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "available":
        return "bg-green-100 text-green-700";
      case "occupied":
        return "bg-red-100 text-red-700";
      case "maintenance":
        return "bg-yellow-100 text-yellow-700";
      case "cleaning":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="flex flex-wrap items-center justify-between gap-4 bg-white px-6 py-5 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Room Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage all hotel rooms
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
        >
          {showForm ? "Close Form" : "+ Add New Room"}
        </button>
      </header>

      <main className="p-6">
        {showForm && (
          <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-gray-800">
  {editingRoomId ? "Edit Room" : "Add New Room"}
</h2>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-medium">Select Hotel *</label>
                  <select
                    name="hotel"
                    value={form.hotel}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border p-3"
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
                  <label className="mb-2 block text-sm font-medium">Room Number *</label>
                  <input
                    name="roomNumber"
                    value={form.roomNumber}
                    onChange={handleChange}
                    placeholder="101"
                    required
                    className="w-full rounded-lg border p-3"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">Floor *</label>
                  <input
                    type="number"
                    name="floor"
                    value={form.floor}
                    onChange={handleChange}
                    min="0"
                    required
                    className="w-full rounded-lg border p-3"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">Room Type *</label>
                  <select
                    name="roomType"
                    value={form.roomType}
                    onChange={handleChange}
                    className="w-full rounded-lg border p-3"
                  >
                    <option value="single">Single</option>
                    <option value="double">Double</option>
                    <option value="deluxe">Deluxe</option>
                    <option value="suite">Suite</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">Price Per Night (₹) *</label>
                  <input
                    type="number"
                    name="pricePerNight"
                    value={form.pricePerNight}
                    onChange={handleChange}
                    min="0"
                    required
                    className="w-full rounded-lg border p-3"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">Capacity *</label>
                  <input
                    type="number"
                    name="capacity"
                    value={form.capacity}
                    onChange={handleChange}
                    min="1"
                    required
                    className="w-full rounded-lg border p-3"
                  />
                </div>

                <div className="md:col-span-2 lg:col-span-3">
                  <label className="mb-2 block text-sm font-medium">Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Room description..."
                    className="w-full rounded-lg border p-3"
                  />
                </div>

                <div className="md:col-span-2 lg:col-span-3">
                  <label className="mb-2 block text-sm font-medium">
                    Amenities (comma separated)
                  </label>
                  <input
                    name="amenities"
                    value={form.amenities}
                    onChange={handleChange}
                    placeholder="AC, WiFi, TV, Balcony"
                    className="w-full rounded-lg border p-3"
                  />
                </div>
              </div>

              <div className="mt-6 flex gap-3">
               <button
  type="submit"
  disabled={saving}
  className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
>
  {saving
    ? "Saving..."
    : editingRoomId
    ? "Update Room"
    : "Save Room"}
</button>

                <button
                  type="button"
                 onClick={() => {
  setShowForm(false);
  setForm(initialForm);
  setEditingRoomId(null);
}}
                  className="rounded-lg bg-gray-200 px-6 py-3 font-semibold text-gray-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="mb-6 rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Rooms</p>
          <h2 className="mt-2 text-3xl font-bold text-gray-800">
            {rooms.length}
          </h2>
        </div>

        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-slate-900 text-white">
              <tr>
                <th className="px-5 py-4">Room No.</th>
                <th className="px-5 py-4">Hotel</th>
                <th className="px-5 py-4">Floor</th>
                <th className="px-5 py-4">Room Type</th>
                <th className="px-5 py-4">Price / Night</th>
                <th className="px-5 py-4">Capacity</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-gray-500">
                    Loading rooms...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-red-500">
                    {error}
                  </td>
                </tr>
              ) : rooms.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-gray-500">
                    No rooms found. Add your first room.
                  </td>
                </tr>
              ) : (
                rooms.map((room) => (
                  <tr key={room._id} className="border-b hover:bg-gray-50">
                    <td className="px-5 py-4 font-semibold text-gray-800">
                      {room.roomNumber}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {room.hotel?.hotelName || "N/A"}
                    </td>
                    <td className="px-5 py-4 text-gray-600">{room.floor}</td>
                    <td className="px-5 py-4 capitalize text-gray-600">{room.roomType}</td>
                    <td className="px-5 py-4 text-gray-600">₹{room.pricePerNight}</td>
                    <td className="px-5 py-4 text-gray-600">{room.capacity}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(room.status)}`}>
                        {room.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
  <div className="flex gap-2">
    <button
      onClick={() => handleEdit(room)}
      className="rounded-lg bg-blue-100 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-200"
    >
      Edit
    </button>

    <button
      onClick={() => handleDelete(room._id)}
      className="rounded-lg bg-red-100 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-200"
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
      </main>
    </div>
  );
}
