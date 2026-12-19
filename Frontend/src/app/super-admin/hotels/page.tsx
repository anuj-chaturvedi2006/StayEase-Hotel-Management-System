
"use client";

import { useEffect, useMemo, useState } from "react";
import api from "../../../lib/api";

interface Hotel {
  _id: string;
  hotelName: string;
  hotelCode: string;
  imageUrl?: string;
  imagePublicId?: string;
  gallery?: {
  _id: string;
  imageUrl: string;
  imagePublicId: string;
}[];
  description?: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: {
    street: string;
    city: string;
    state: string;
    country?: string;
    pincode: string;
  };
  facilities: string[];
  totalFloors: number;
  checkInTime?: string;
  checkOutTime?: string;
  status: "active" | "inactive" | "maintenance";
  createdAt?: string;
}

interface HotelForm {
  hotelName: string;
  hotelCode: string;
  description: string;
  contactPerson: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  facilities: string;
  totalFloors: string;
  checkInTime: string;
  checkOutTime: string;
  status: "active" | "inactive" | "maintenance";
}

const initialForm: HotelForm = {
  hotelName: "",
  hotelCode: "",
  description: "",
  contactPerson: "",
  email: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  country: "India",
  pincode: "",
  facilities: "",
  totalFloors: "1",
  checkInTime: "12:00",
  checkOutTime: "11:00",
  status: "active",
};

export default function HotelsPage() {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);

  const [form, setForm] = useState<HotelForm>(initialForm);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [galleryImages, setGalleryImages] = useState<File[]>([]);
const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);
const [galleryUploading, setGalleryUploading] = useState(false);
const [previewImageIndex, setPreviewImageIndex] = useState<number | null>(null);
const [draggedGalleryIndex, setDraggedGalleryIndex] = useState<number | null>(null);
const [galleryReordering, setGalleryReordering] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getToken = () => {
    if (typeof window === "undefined") return "";
    return localStorage.getItem("token") || "";
  };

  const headers = () => ({
    Authorization: `Bearer ${getToken()}`,
  });

  const fetchHotels = async () => {
    try {
      setLoading(true);

      const response = await api.get("/hotels", {
        headers: headers(),
      });

      const hotelData = response.data?.data;

      setHotels(Array.isArray(hotelData) ? hotelData : []);
    } catch (err: any) {
      console.error("Fetch hotels error:", err);
      setError(
        err.response?.data?.message || "Unable to fetch hotels."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotels();
  }, []);
  useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (previewImageIndex === null || !selectedHotel?.gallery?.length) {
      return;
    }

    const totalImages = selectedHotel.gallery.length;

    if (e.key === "ArrowRight") {
      setPreviewImageIndex((prev) =>
        prev === null ? null : (prev + 1) % totalImages
      );
    }

    if (e.key === "ArrowLeft") {
      setPreviewImageIndex((prev) =>
        prev === null
          ? null
          : (prev - 1 + totalImages) % totalImages
      );
    }

    if (e.key === "Escape") {
      setPreviewImageIndex(null);
    }
  };

  window.addEventListener("keydown", handleKeyDown);

  return () => {
    window.removeEventListener("keydown", handleKeyDown);
  };
}, [previewImageIndex, selectedHotel]);

  const filteredHotels = useMemo(() => {
    return hotels.filter((hotel) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        hotel.hotelName?.toLowerCase().includes(searchText) ||
        hotel.hotelCode?.toLowerCase().includes(searchText) ||
        hotel.address?.city?.toLowerCase().includes(searchText) ||
        hotel.address?.state?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" || hotel.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [hotels, search, statusFilter]);

  const totalHotels = hotels.length;
  const activeHotels = hotels.filter(
    (hotel) => hotel.status === "active"
  ).length;
  const inactiveHotels = hotels.filter(
    (hotel) => hotel.status === "inactive"
  ).length;
  const maintenanceHotels = hotels.filter(
    (hotel) => hotel.status === "maintenance"
  ).length;

  const openAddModal = () => {
    setEditingHotel(null);
    setForm(initialForm);
    setError("");
    setShowModal(true);
  };

  const openEditModal = (hotel: Hotel) => {
    setEditingHotel(hotel);

    setForm({
      hotelName: hotel.hotelName || "",
      hotelCode: hotel.hotelCode || "",
      description: hotel.description || "",
      contactPerson: hotel.contactPerson || "",
      email: hotel.email || "",
      phone: hotel.phone || "",
      street: hotel.address?.street || "",
      city: hotel.address?.city || "",
      state: hotel.address?.state || "",
      country: hotel.address?.country || "India",
      pincode: hotel.address?.pincode || "",
      facilities: hotel.facilities?.join(", ") || "",
      totalFloors: String(hotel.totalFloors || 1),
      checkInTime: hotel.checkInTime || "12:00",
      checkOutTime: hotel.checkOutTime || "11:00",
      status: hotel.status || "active",
    });

    setError("");
    setShowModal(true);
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    setError("");
  };

const handleGalleryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const files = Array.from(e.target.files || []);

  if (files.length === 0) return;

  if (galleryImages.length + files.length > 6) {
    setError("You can upload maximum 6 images.");
    e.target.value = "";
    return;
  }

  const validFiles = files.filter(
    (file) =>
      ["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(
        file.type
      ) && file.size <= 5 * 1024 * 1024
  );

  if (validFiles.length !== files.length) {
    setError("Only JPG, PNG, WEBP images up to 5MB are allowed.");
    e.target.value = "";
    return;
  }

  setError("");

  setGalleryImages((prev) => [...prev, ...validFiles]);

  setGalleryPreviews((prev) => [
    ...prev,
    ...validFiles.map((file) => URL.createObjectURL(file)),
  ]);

  e.target.value = "";
};
const handleGalleryUpload = async () => {
  if (!selectedHotel) return;

  if (galleryImages.length === 0) {
    setError("Please select gallery images first.");
    return;
  }

  try {
    setGalleryUploading(true);
    setError("");

    const formData = new FormData();

    galleryImages.forEach((image) => {
      formData.append("images", image);
    });

    await api.post(
      `/hotels/${selectedHotel._id}/gallery`,
      formData,
      {
        headers: {
          ...headers(),
          "Content-Type": "multipart/form-data",
        },
      }
    );

    setSuccess("Gallery images uploaded successfully!");

    setGalleryImages([]);
    galleryPreviews.forEach((url) => URL.revokeObjectURL(url));
    setGalleryPreviews([]);

    await fetchHotels();

    const response = await api.get(`/hotels/${selectedHotel._id}`, {
      headers: headers(),
    });

    setSelectedHotel(response.data.data);
} catch (error: any) {
  
  setError(
    error.response?.data?.message || "Gallery upload failed."
  );
} finally {
  setGalleryUploading(false);
}
};
const handleDeleteGalleryImage = async (imageId: string) => {
  if (!selectedHotel) return;

  const confirmed = window.confirm(
    "Are you sure you want to delete this gallery image?"
  );

  if (!confirmed) return;

  try {
    setError("");

    await api.delete(
      `/hotels/${selectedHotel._id}/gallery/${imageId}`,
      {
        headers: headers(),
      }
    );

    setSuccess("Gallery image deleted successfully!");

    await fetchHotels();

    const response = await api.get(
      `/hotels/${selectedHotel._id}`,
      {
        headers: headers(),
      }
    );

    setSelectedHotel(response.data.data);
  } catch (error: any) {
    setError(
      error.response?.data?.message ||
        "Failed to delete gallery image."
    );
  }
};
const handleGalleryDrop = async (targetIndex: number) => {
  if (
    draggedGalleryIndex === null ||
    draggedGalleryIndex === targetIndex ||
    !selectedHotel ||
    galleryReordering
  ) {
    setDraggedGalleryIndex(null);
    return;
  }

  const oldGallery = [...(selectedHotel.gallery || [])];
  const newGallery = [...oldGallery];

  const [movedImage] = newGallery.splice(draggedGalleryIndex, 1);
  newGallery.splice(targetIndex, 0, movedImage);

  // Update UI immediately
  setSelectedHotel({
    ...selectedHotel,
    gallery: newGallery,
  });

  setDraggedGalleryIndex(null);
  setGalleryReordering(true);
  setError("");

  try {
    await api.put(
      `/hotels/${selectedHotel._id}/gallery/reorder`,
      {
        imageIds: newGallery.map((image) => image._id),
      },
      {
        headers: headers(),
      }
    );

    setSuccess("Gallery order updated successfully!");
    await fetchHotels();
  } catch (error: any) {
    setSelectedHotel({
      ...selectedHotel,
      gallery: oldGallery,
    });

    setError(
      error.response?.data?.message ||
        "Failed to update gallery order."
    );
  } finally {
    setGalleryReordering(false);
  }
};

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.hotelName.trim() ||
      !form.hotelCode.trim() ||
      !form.contactPerson.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.street.trim() ||
      !form.city.trim() ||
      !form.state.trim() ||
      !form.pincode.trim() ||
      !form.totalFloors
    ) {
      setError("Please fill all required fields.");
      return;
    }

    const payload = {
      hotelName: form.hotelName.trim(),
      hotelCode: form.hotelCode.trim().toUpperCase(),
      description: form.description,
      contactPerson: form.contactPerson.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: {
        street: form.street.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        country: form.country.trim(),
        pincode: form.pincode.trim(),
      },
      facilities: form.facilities
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      totalFloors: Number(form.totalFloors),
      checkInTime: form.checkInTime,
      checkOutTime: form.checkOutTime,
      ...(editingHotel ? { status: form.status } : {}),
    };

    const formData = new FormData();

    Object.entries(payload).forEach(([key, value]) => {
      if (key === "address" || key === "facilities") {
        formData.append(key, JSON.stringify(value));
      } else {
        formData.append(key, String(value));
      }
    });

    if (selectedImage) {
      formData.append("image", selectedImage);
    }

    try {
      setSaving(true);

      if (editingHotel) {
        await api.put(
          `/hotels/${editingHotel._id}`,
          formData,
          {
            headers: {
              ...headers(),
              "Content-Type": "multipart/form-data",
            },
          }
        );

        setSuccess("Hotel updated successfully!");
      } else {
        await api.post("/hotels", formData, {
          headers: {
            ...headers(),
            "Content-Type": "multipart/form-data",
          },
        });

        setSuccess("Hotel created successfully!");
      }

      setShowModal(false);
      setEditingHotel(null);
      setForm(initialForm);
      setSelectedImage(null);
      setImagePreview("");

      await fetchHotels();
    }
    catch (err: any) {
      console.error("Save hotel error:", err);

      setError(
        err.response?.data?.message || "Unable to save hotel."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (hotel: Hotel) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${hotel.hotelName}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/hotels/${hotel._id}`, {
        headers: headers(),
      });

      setSuccess("Hotel deleted successfully!");

      if (selectedHotel?._id === hotel._id) {
        setSelectedHotel(null);
      }

      await fetchHotels();
    } catch (err: any) {
      console.error("Delete hotel error:", err);

      setError(
        err.response?.data?.message || "Unable to delete hotel."
      );
    }
  };

  const statusStyle = (status: string) => {
    switch (status) {
      case "active":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "inactive":
        return "bg-gray-100 text-gray-600 border-gray-200";
      case "maintenance":
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-gray-100 text-gray-600 border-gray-200";
    }
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingHotel(null);
    setError("");
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">

      {/* Page Actions */}
      <div className="mb-8 flex justify-end">
        <button
          onClick={openAddModal}
          className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
        >
          + Add New Hotel
        </button>
      </div>

      {/* Messages */}
      {error && !showModal && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
          <button
            onClick={() => setSuccess("")}
            className="font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Hotels",
            value: totalHotels,
            icon: "🏨",
            color: "bg-indigo-50 text-indigo-600",
          },
          {
            label: "Active Hotels",
            value: activeHotels,
            icon: "✓",
            color: "bg-emerald-50 text-emerald-600",
          },
          {
            label: "Inactive Hotels",
            value: inactiveHotels,
            icon: "⏸",
            color: "bg-gray-100 text-gray-600",
          },
          {
            label: "Under Maintenance",
            value: maintenanceHotels,
            icon: "🔧",
            color: "bg-amber-50 text-amber-600",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  {item.label}
                </p>

                <h2 className="mt-3 text-3xl font-bold text-slate-900">
                  {loading ? "—" : item.value}
                </h2>
              </div>

              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl ${item.color}`}
              >
                {item.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Hotels Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              All Hotels
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View and manage all registered hotels.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <span className="absolute left-3 top-3 text-slate-400">
                🔍
              </span>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search hotels..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs uppercase tracking-wider text-slate-500">
                <th className="px-6 py-4 font-semibold">Hotel</th>
                <th className="px-6 py-4 font-semibold">Hotel Code</th>
                <th className="px-6 py-4 font-semibold">Location</th>
                <th className="px-6 py-4 font-semibold">Contact</th>
                <th className="px-6 py-4 font-semibold">Floors</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-16 text-center text-slate-500"
                  >
                    <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
                    Loading hotels...
                  </td>
                </tr>
              ) : filteredHotels.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-16 text-center"
                  >
                    <div className="text-4xl">🏨</div>
                    <p className="mt-3 font-semibold text-slate-800">
                      No hotels found
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Try changing your search or add a new hotel.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredHotels.map((hotel) => (
                  <tr
                    key={hotel._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-indigo-50">
                          {hotel.imageUrl ? (
                            <img
                              src={hotel.imageUrl}
                              alt={hotel.hotelName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xl">
                              🏨
                            </div>
                          )}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {hotel.hotelName}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {hotel.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                        {hotel.hotelCode}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-slate-700">
                        {hotel.address?.city || "—"}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {hotel.address?.state || ""}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-700">
                        {hotel.contactPerson}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {hotel.phone}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-700">
                      {hotel.totalFloors}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyle(
                          hotel.status
                        )}`}
                      >
                        {hotel.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          title="View Details"
                          onClick={() => setSelectedHotel(hotel)}
                          className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-100"
                        >
                          View
                        </button>

                        <button
                          title="Edit Hotel"
                          onClick={() => openEditModal(hotel)}
                          className="rounded-lg border border-indigo-200 px-3 py-2 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50"
                        >
                          Edit
                        </button>

                        <button
                          title="Delete Hotel"
                          onClick={() => handleDelete(hotel)}
                          className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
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

        <div className="border-t border-slate-100 px-6 py-4 text-sm text-slate-500">
          Showing {filteredHotels.length} of {totalHotels} hotels
        </div>
      </div>

      {/* Add / Edit Hotel Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-6">
          <div className="flex max-h-[95vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingHotel ? "Edit Hotel" : "Add New Hotel"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Enter the hotel information below.
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-lg px-3 py-2 text-xl text-slate-400 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="overflow-y-auto p-6"
            >
              {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <FormField
                  label="Hotel Name *"
                  name="hotelName"
                  value={form.hotelName}
                  onChange={handleInputChange}
                  placeholder="Enter hotel name"
                />

                <FormField
                  label="Hotel Code *"
                  name="hotelCode"
                  value={form.hotelCode}
                  onChange={handleInputChange}
                  placeholder="e.g. STY002"
                  disabled={!!editingHotel}
                />

                <FormField
                  label="Contact Person *"
                  name="contactPerson"
                  value={form.contactPerson}
                  onChange={handleInputChange}
                  placeholder="Enter contact person"
                />

                <FormField
                  label="Email Address *"
                  name="email"
                  value={form.email}
                  onChange={handleInputChange}
                  placeholder="hotel@example.com"
                  type="email"
                />

                <FormField
                  label="Phone Number *"
                  name="phone"
                  value={form.phone}
                  onChange={handleInputChange}
                  placeholder="Enter phone number"
                />

                <FormField
                  label="Total Floors *"
                  name="totalFloors"
                  value={form.totalFloors}
                  onChange={handleInputChange}
                  type="number"
                />

                <div className="sm:col-span-2">
                  <FormField
                    label="Street Address *"
                    name="street"
                    value={form.street}
                    onChange={handleInputChange}
                    placeholder="Enter street address"
                  />
                </div>

                <FormField
                  label="City *"
                  name="city"
                  value={form.city}
                  onChange={handleInputChange}
                  placeholder="Jaipur"
                />

                <FormField
                  label="State *"
                  name="state"
                  value={form.state}
                  onChange={handleInputChange}
                  placeholder="Rajasthan"
                />

                <FormField
                  label="Country"
                  name="country"
                  value={form.country}
                  onChange={handleInputChange}
                />

                <FormField
                  label="Pincode *"
                  name="pincode"
                  value={form.pincode}
                  onChange={handleInputChange}
                  placeholder="302001"
                />

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Describe your hotel..."
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <FormField
                    label="Facilities"
                    name="facilities"
                    value={form.facilities}
                    onChange={handleInputChange}
                    placeholder="Wi-Fi, Parking, Restaurant, Swimming Pool"
                  />

                  <p className="mt-1 text-xs text-slate-400">
                    Separate facilities using commas.
                  </p>
                </div>

                <FormField
                  label="Check-in Time"
                  name="checkInTime"
                  value={form.checkInTime}
                  onChange={handleInputChange}
                  type="time"
                />

                <FormField
                  label="Check-out Time"
                  name="checkOutTime"
                  value={form.checkOutTime}
                  onChange={handleInputChange}
                  type="time"
                />

                {editingHotel && (
                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Hotel Status
                    </label>

                    <select
                      name="status"
                      value={form.status}
                      onChange={handleInputChange}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="maintenance">Maintenance</option>
                    </select>
                  </div>
                )}
              </div>
              {/* Hotel Image Upload */}
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Hotel Image
                </label>

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  onChange={handleImageChange}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                />

                <p className="mt-1 text-xs text-slate-400">
                  JPG, PNG or WEBP. Maximum size: 5 MB.
                </p>

                {(imagePreview || editingHotel?.imageUrl) && (
                  <div className="mt-4">
                    <p className="mb-2 text-sm font-medium text-slate-600">
                      {imagePreview ? "New Image Preview" : "Current Hotel Image"}
                    </p>

                    <img
                      src={imagePreview || editingHotel?.imageUrl}
                      alt="Hotel Preview"
                      className="h-48 w-full rounded-xl border border-slate-200 object-cover sm:w-80"
                    />
                    {imagePreview && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedImage(null);
                          setImagePreview("");
                        }}
                        className="mt-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
                      >
                        Remove Selected Image
                      </button>
                    )}
                  </div>
                )}

              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingHotel
                      ? "Update Hotel"
                      : "Create Hotel"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

   
{/* Hotel Details Modal */}
{selectedHotel && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-6">

    {/* Modal Container */}
    <div className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

      {/* Fixed Header */}
      <div className="flex shrink-0 items-center justify-between bg-indigo-600 px-6 py-5 text-white">
        <div>
          <p className="text-sm text-indigo-100">
            HOTEL DETAILS
          </p>
          <h2 className="mt-1 text-xl font-bold">
            {selectedHotel.hotelName}
          </h2>
        </div>

        <button
          onClick={() => setSelectedHotel(null)}
          className="rounded-lg px-3 py-2 text-xl hover:bg-indigo-500"
        >
          ✕
        </button>
      </div>

      {/* Scrollable Main Content */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">

        {/* Main Hotel Image */}
        <div className="px-6 pt-6">
          {selectedHotel.imageUrl ? (
            <img
              src={selectedHotel.imageUrl}
              alt={selectedHotel.hotelName}
              className="h-64 w-full rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-48 w-full items-center justify-center rounded-xl bg-indigo-50 text-5xl">
              🏨
            </div>
          )}
        </div>

        {/* Hotel Gallery */}
        {galleryReordering && (
          <p className="px-6 pt-3 text-xs font-medium text-indigo-600">
            Saving gallery order...
          </p>
        )}

        {selectedHotel.gallery && selectedHotel.gallery.length > 0 && (
          <div className="px-6 pt-5">
            <h3 className="mb-3 text-sm font-bold text-slate-800">
              Hotel Gallery ({selectedHotel.gallery.length})
            </h3>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {selectedHotel.gallery.map((image, index) => (
                <div
                  key={image._id}
                  draggable={!galleryReordering}
                  onDragStart={() => setDraggedGalleryIndex(index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleGalleryDrop(index)}
                  onDragEnd={() => setDraggedGalleryIndex(null)}
                  className={`group relative cursor-grab rounded-xl transition ${
                    draggedGalleryIndex === index
                      ? "scale-95 opacity-40"
                      : "opacity-100"
                  }`}
                >
                  <div className="absolute left-2 top-2 z-10 rounded-lg bg-black/60 px-2 py-1 text-xs text-white">
                    ⠿ Drag
                  </div>

                  <img
                    src={image.imageUrl}
                    alt={`${selectedHotel.hotelName} Gallery ${index + 1}`}
                    onClick={() => setPreviewImageIndex(index)}
                    className="h-28 w-full cursor-pointer rounded-xl border border-slate-200 object-cover transition hover:scale-[1.02]"
                  />

                  <button
                    type="button"
                    onClick={() => handleDeleteGalleryImage(image._id)}
                    className="absolute right-2 top-2 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upload Hotel Gallery */}
        <div className="border-t border-slate-200 px-6 py-5">
          <h3 className="mb-3 text-sm font-bold text-slate-800">
            Upload Gallery Images
          </h3>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleGalleryChange}
            className="w-full rounded-xl border border-slate-300 p-3 text-sm"
          />

          {galleryPreviews.length > 0 && (
            <div className="mt-4">
              <p className="mb-3 text-sm font-medium text-slate-600">
                Selected Images ({galleryPreviews.length})
              </p>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {galleryPreviews.map((preview, index) => (
                  <img
                    key={index}
                    src={preview}
                    alt={`Gallery Preview ${index + 1}`}
                    className="h-28 w-full rounded-xl border border-slate-200 object-cover"
                  />
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleGalleryUpload}
            disabled={galleryUploading || galleryImages.length === 0}
            className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {galleryUploading
              ? "Uploading..."
              : "Upload Gallery Images"}
          </button>
        </div>

        {/* Hotel Information */}
        <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
          <DetailItem
            label="Hotel Code"
            value={selectedHotel.hotelCode}
          />

          <DetailItem
            label="Contact Person"
            value={selectedHotel.contactPerson}
          />

          <DetailItem
            label="Email"
            value={selectedHotel.email}
          />

          <DetailItem
            label="Phone"
            value={selectedHotel.phone}
          />

          <DetailItem
            label="City"
            value={selectedHotel.address?.city}
          />

          <DetailItem
            label="State"
            value={selectedHotel.address?.state}
          />

          <DetailItem
            label="Address"
            value={`${selectedHotel.address?.street || ""}, ${selectedHotel.address?.pincode || ""}`}
          />

          <DetailItem
            label="Total Floors"
            value={String(selectedHotel.totalFloors)}
          />

          <DetailItem
            label="Check-in"
            value={selectedHotel.checkInTime}
          />

          <DetailItem
            label="Check-out"
            value={selectedHotel.checkOutTime}
          />

          {/* Status */}
          <div className="sm:col-span-2">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Status
            </p>

            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyle(
                selectedHotel.status
              )}`}
            >
              {selectedHotel.status}
            </span>
          </div>

          {/* Facilities */}
          <div className="sm:col-span-2">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Facilities
            </p>

            <div className="flex flex-wrap gap-2">
              {selectedHotel.facilities?.length ? (
                selectedHotel.facilities.map((facility) => (
                  <span
                    key={facility}
                    className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-700"
                  >
                    {facility}
                  </span>
                ))
              ) : (
                <span className="text-sm text-slate-400">
                  No facilities added.
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="sm:col-span-2">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Description
            </p>

            <p className="text-sm leading-6 text-slate-600">
              {selectedHotel.description || "No description available."}
            </p>
          </div>
        </div>
      </div>

      {/* Fixed Footer */}
      <div className="flex shrink-0 justify-end border-t border-slate-100 bg-white p-5">
        <button
          onClick={() => setSelectedHotel(null)}
          className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Close
        </button>
      </div>

    </div>
  </div>
)}


{/* Gallery Image Lightbox */}
{previewImageIndex !== null &&
  selectedHotel?.gallery &&
  selectedHotel.gallery.length > 0 && (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
      onClick={() => setPreviewImageIndex(null)}
    >
      {/* Close Button */}
      <button
        type="button"
        onClick={() => setPreviewImageIndex(null)}
        className="absolute right-5 top-5 z-10 rounded-full bg-white/20 px-4 py-2 text-2xl text-white hover:bg-white/30"
      >
        ×
      </button>

      {/* Previous Button */}
      {selectedHotel.gallery.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPreviewImageIndex((prev) =>
              prev === 0
                ? selectedHotel.gallery!.length - 1
                : prev! - 1
            );
          }}
          className="absolute left-4 z-10 rounded-full bg-white/20 px-4 py-3 text-2xl text-white hover:bg-white/40"
        >
          ❮
        </button>
      )}

      {/* Preview Image */}
      <img
        src={selectedHotel.gallery[previewImageIndex].imageUrl}
        alt="Full Gallery Preview"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] max-w-full rounded-xl object-contain shadow-2xl"
      />

      {/* Next Button */}
      {selectedHotel.gallery.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPreviewImageIndex((prev) =>
              prev === selectedHotel.gallery!.length - 1
                ? 0
                : prev! + 1
            );
          }}
          className="absolute right-4 z-10 rounded-full bg-white/20 px-4 py-3 text-2xl text-white hover:bg-white/40"
        >
          ❯
        </button>
      )}

      {/* Image Counter */}
      <div className="absolute bottom-5 rounded-full bg-white/20 px-4 py-2 text-sm font-semibold text-white">
        {previewImageIndex + 1} / {selectedHotel.gallery.length}
      </div>
    </div>
  )}
{previewImageIndex !== null &&
  selectedHotel?.gallery &&
  selectedHotel.gallery.length > 0 && (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
      onClick={() => setPreviewImageIndex(null)}
    >
      {/* Close Button */}
      <button
        type="button"
        onClick={() => setPreviewImageIndex(null)}
        className="absolute right-5 top-5 z-10 rounded-full bg-white/20 px-4 py-2 text-2xl text-white hover:bg-white/30"
      >
        ×
      </button>

      {/* Previous Button */}
      {selectedHotel.gallery.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPreviewImageIndex((prev) =>
              prev === 0
                ? selectedHotel.gallery!.length - 1
                : prev! - 1
            );
          }}
          className="absolute left-4 z-10 rounded-full bg-white/20 px-4 py-3 text-2xl text-white hover:bg-white/40"
        >
          ❮
        </button>
      )}

      {/* Preview Image */}
      <img
        src={selectedHotel.gallery[previewImageIndex].imageUrl}
        alt="Full Gallery Preview"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] max-w-full rounded-xl object-contain shadow-2xl"
      />

      {/* Next Button */}
      {selectedHotel.gallery.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPreviewImageIndex((prev) =>
              prev === selectedHotel.gallery!.length - 1
                ? 0
                : prev! + 1
            );
          }}
          className="absolute right-4 z-10 rounded-full bg-white/20 px-4 py-3 text-2xl text-white hover:bg-white/40"
        >
          ❯
        </button>
      )}

      {/* Image Counter */}
      <div className="absolute bottom-5 rounded-full bg-white/20 px-4 py-2 text-sm font-semibold text-white">
        {previewImageIndex + 1} / {selectedHotel.gallery.length}
      </div>
    </div>
  )}


    </div>
  );
}

function FormField({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  disabled = false,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement>
  ) => void;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        min={type === "number" ? 1 : undefined}
        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100 disabled:text-slate-400"
      />
    </div>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value?: string;
}) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="break-words text-sm font-medium text-slate-800">
        {value || "—"}
      </p>
    </div>
  );
}
