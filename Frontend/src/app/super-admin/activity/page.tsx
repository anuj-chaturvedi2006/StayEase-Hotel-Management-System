
"use client";

import { useCallback, useEffect, useState } from "react";
import api from "../../../lib/api";

interface Activity {
  _id: string;
  action: string;
  description: string;
  performedBy: {
    name: string;
    email: string;
  } | null;
  entityType: "hotel" | "room" | "user" | "booking" | "other";
  entityId?: string | null;
  createdAt: string;
}

export default function ActivityPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [search, setSearch] = useState("");
  const [entityType, setEntityType] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedActivity, setSelectedActivity] =
    useState<Activity | null>(null);

  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await api.get("/activity/recent", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setActivities(
        Array.isArray(response.data?.data)
          ? response.data.data
          : []
      );
    } catch (err: any) {
      console.error("Fetch activities error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to fetch activities."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatText = (value: string) => {
    return value.replaceAll("_", " ");
  };

  const getEntityClass = (type: string) => {
    switch (type) {
      case "hotel":
        return "bg-blue-100 text-blue-700";
      case "room":
        return "bg-purple-100 text-purple-700";
      case "user":
        return "bg-green-100 text-green-700";
      case "booking":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const filteredActivities = activities.filter((activity) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      activity.action.toLowerCase().includes(searchText) ||
      activity.description.toLowerCase().includes(searchText) ||
      (activity.performedBy?.name || "")
        .toLowerCase()
        .includes(searchText) ||
      (activity.performedBy?.email || "")
        .toLowerCase()
        .includes(searchText);

    const matchesEntity =
      !entityType || activity.entityType === entityType;

    return matchesSearch && matchesEntity;
  });

  const totalActivities = activities.length;

  const hotelActivities = activities.filter(
    (a) => a.entityType === "hotel"
  ).length;

  const bookingActivities = activities.filter(
    (a) => a.entityType === "booking"
  ).length;

  const userActivities = activities.filter(
    (a) => a.entityType === "user"
  ).length;

  return (
    <div className="p-4 md:p-6 space-y-6">

      {/* Refresh Button */}
      <div className="flex justify-end">
        <button
          onClick={fetchActivities}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-lg text-sm font-medium"
        >
          {loading ? "Refreshing..." : "Refresh Activities"}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">
            Recent Activities
          </p>
          <h2 className="text-2xl font-bold mt-2 text-gray-800">
            {totalActivities}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">
            Hotel Activities
          </p>
          <h2 className="text-2xl font-bold mt-2 text-blue-600">
            {hotelActivities}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">
            Booking Activities
          </p>
          <h2 className="text-2xl font-bold mt-2 text-yellow-600">
            {bookingActivities}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">
            User Activities
          </p>
          <h2 className="text-2xl font-bold mt-2 text-green-600">
            {userActivities}
          </h2>
        </div>

      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <input
            type="text"
            placeholder="Search user, action or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-gray-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />

          <select
            value={entityType}
            onChange={(e) => setEntityType(e.target.value)}
            className="border border-gray-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Activity Types</option>
            <option value="hotel">Hotel</option>
            <option value="room">Room</option>
            <option value="user">User</option>
            <option value="booking">Booking</option>
            <option value="other">Other</option>
          </select>

        </div>
      </div>

      {/* Activity Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">

        <div className="p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">
            Recent Activity Logs
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Showing the latest 10 activities from the server.
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading activities...
          </div>
        ) : error ? (
          <div className="p-10 text-center text-red-600">
            {error}

            <button
              onClick={fetchActivities}
              className="block mx-auto mt-3 text-blue-600 underline"
            >
              Try Again
            </button>
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No activities found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">

              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Action</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">Entity Type</th>
                  <th className="p-4">Date & Time</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredActivities.map((activity) => (
                  <tr
                    key={activity._id}
                    className="border-t border-gray-100 hover:bg-gray-50"
                  >
                    <td className="p-4">
                      <p className="font-medium text-gray-800">
                        {activity.performedBy?.name || "Unknown User"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {activity.performedBy?.email || "N/A"}
                      </p>
                    </td>

                    <td className="p-4 font-medium text-gray-800 capitalize">
                      {formatText(activity.action)}
                    </td>

                    <td className="p-4 text-gray-600 max-w-xs">
                      <p className="line-clamp-2">
                        {activity.description}
                      </p>
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getEntityClass(
                          activity.entityType
                        )}`}
                      >
                        {activity.entityType}
                      </span>
                    </td>

                    <td className="p-4 whitespace-nowrap text-gray-600">
                      {formatDate(activity.createdAt)}
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() =>
                          setSelectedActivity(activity)
                        }
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

        {!loading && !error && filteredActivities.length > 0 && (
          <div className="p-4 border-t border-gray-100 text-sm text-gray-500">
            Showing {filteredActivities.length} of {activities.length} activities
          </div>
        )}

      </div>

      {/* Activity Details Modal */}
      {selectedActivity && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

          <div className="bg-white rounded-xl w-full max-w-lg max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden">

            <div className="p-5 border-b flex justify-between items-center shrink-0">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  Activity Details
                </h2>
                <p className="text-sm text-blue-600">
                  {formatText(selectedActivity.action)}
                </p>
              </div>

              <button
                onClick={() => setSelectedActivity(null)}
                className="text-gray-500 hover:text-gray-800 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm overflow-y-auto min-h-0">

              <div>
                <p className="text-gray-500">Performed By</p>
                <p className="font-semibold text-gray-800">
                  {selectedActivity.performedBy?.name || "Unknown User"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Email</p>
                <p className="font-semibold text-gray-800 break-all">
                  {selectedActivity.performedBy?.email || "N/A"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Action</p>
                <p className="font-semibold text-gray-800 capitalize">
                  {formatText(selectedActivity.action)}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Entity Type</p>
                <p className="font-semibold text-gray-800 capitalize">
                  {selectedActivity.entityType}
                </p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-gray-500">Description</p>
                <p className="font-semibold text-gray-800 mt-1">
                  {selectedActivity.description}
                </p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-gray-500">Entity ID</p>
                <p className="font-semibold text-gray-800 break-all">
                  {selectedActivity.entityId || "N/A"}
                </p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-gray-500">Date & Time</p>
                <p className="font-semibold text-gray-800">
                  {formatDate(selectedActivity.createdAt)}
                </p>
              </div>

            </div>

            <div className="p-5 border-t flex justify-end shrink-0">
              <button
                onClick={() => setSelectedActivity(null)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-5 py-2 rounded-lg"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
