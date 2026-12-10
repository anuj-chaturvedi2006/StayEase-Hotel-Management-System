"use client";

import { useEffect, useMemo, useState } from "react";
import api from "../../../lib/api";

interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: {
    _id: string;
    roleName: string;
  } | null;
  status: "active" | "inactive" | "blocked";
  isEmailVerified: boolean;
  lastLogin?: string | null;
  createdAt: string;
}

interface Role {
  _id: string;
  roleName: string;
  description: string;
  isActive: boolean;
  isSystemRole: boolean;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [error, setError] = useState("");

  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [assigningRole, setAssigningRole] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await api.get("/users/all", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setUsers(response.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to fetch users");
    } finally {
      setLoading(false);
    }
  };
  const fetchRoles = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.get("/roles", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setRoles(response.data.data || []);
    } catch (err: any) {
      alert(err.response?.data?.message || "Unable to fetch roles");
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.name?.toLowerCase().includes(search.toLowerCase()) ||
        user.email?.toLowerCase().includes(search.toLowerCase()) ||
        user.phone?.includes(search);

      const matchesRole =
        roleFilter === "all" || user.role?.roleName === roleFilter;

      const matchesStatus =
        statusFilter === "all" || user.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const handleStatusChange = async (
    userId: string,
    status: "active" | "inactive" | "blocked",
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to change this user's status to ${status}?`,
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem("token");

      const response = await api.patch(
        `/users/${userId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert(response.data.message || "User status updated successfully");

      setSelectedUser(null);
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.message || "Unable to update user status");
    }
  };
  const handleAssignRole = async () => {
    if (!selectedUser || !selectedRoleId) {
      alert("Please select a role");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to assign this role to ${selectedUser.name}?`,
    );

    if (!confirmed) return;

    try {
      setAssigningRole(true);

      const token = localStorage.getItem("token");

      const response = await api.put(
        `/roles/assign/${selectedUser._id}`,
        { roleId: selectedRoleId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert(response.data.message || "Role assigned successfully");

      await fetchUsers();

      const assignedRole = roles.find((role) => role._id === selectedRoleId);

      if (assignedRole) {
        setSelectedUser({
          ...selectedUser,
          role: {
            _id: assignedRole._id,
            roleName: assignedRole.roleName,
          },
        });
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Unable to assign role");
    } finally {
      setAssigningRole(false);
    }
  };

  const totalActive = users.filter((user) => user.status === "active").length;

  const totalInactive = users.filter(
    (user) => user.status === "inactive",
  ).length;

  const totalBlocked = users.filter((user) => user.status === "blocked").length;

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-700";
      case "inactive":
        return "bg-yellow-100 text-yellow-700";
      case "blocked":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getRoleStyle = (role: string) => {
    switch (role) {
      case "super_admin":
        return "bg-purple-100 text-purple-700";
      case "manager":
        return "bg-blue-100 text-blue-700";
      case "receptionist":
        return "bg-indigo-100 text-indigo-700";
      case "housekeeping":
        return "bg-orange-100 text-orange-700";
      case "customer":
        return "bg-teal-100 text-teal-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const formatRole = (role: string) => {
    return role
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <div className="space-y-7">
      {/* Refresh Button */}
      <div className="flex justify-end">
        <button
          onClick={fetchUsers}
          disabled={loading}
          className="px-5 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-700 disabled:opacity-50 transition"
        >
          {loading ? "Refreshing..." : "↻ Refresh Users"}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Total Users"
          value={users.length}
          icon="👥"
          color="blue"
        />

        <StatCard
          title="Active Users"
          value={totalActive}
          icon="✓"
          color="green"
        />

        <StatCard
          title="Inactive Users"
          value={totalInactive}
          icon="◷"
          color="yellow"
        />

        <StatCard
          title="Blocked Users"
          value={totalBlocked}
          icon="⊘"
          color="red"
        />
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">All Users</h2>
              <p className="text-sm text-slate-500 mt-1">
                Showing {filteredUsers.length} of {users.length} users
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Search users..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Roles</option>
                <option value="super_admin">Super Admin</option>
                <option value="manager">Manager</option>
                <option value="receptionist">Receptionist</option>
                <option value="housekeeping">Housekeeping</option>
                <option value="customer">Customer</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="blocked">Blocked</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center text-slate-500">
            Loading users...
          </div>
        ) : error ? (
          <div className="py-16 text-center">
            <p className="text-red-600 font-medium">{error}</p>
            <button
              onClick={fetchUsers}
              className="mt-4 px-5 py-2 bg-slate-900 text-white rounded-lg"
            >
              Try Again
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[850px]">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Email Verification</th>
                  <th className="px-6 py-4">Joined</th>
                  <th className="px-6 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((user) => (
                  <tr key={user._id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                          {user.name?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800 text-sm">
                            {user.name}
                          </p>
                          <p className="text-xs text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {user.phone}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold ${getRoleStyle(user.role?.roleName || "")}`}
                      >
                        {formatRole(user.role?.roleName || "unknown")}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize ${getStatusStyle(user.status)}`}
                      >
                        {user.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      {user.isEmailVerified ? (
                        <span className="text-green-600 text-xs font-semibold">
                          ✓ Verified
                        </span>
                      ) : (
                        <span className="text-orange-600 text-xs font-semibold">
                          ! Not Verified
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      {new Date(user.createdAt).toLocaleDateString("en-IN")}
                    </td>

                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => setSelectedUser(user)}
                        className="px-4 py-2 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredUsers.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="text-center py-16 text-slate-500"
                    >
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold">User Details</h2>
                <p className="text-sm text-slate-300 mt-1">
                  Complete user information
                </p>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                className="text-2xl hover:text-red-300"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-2xl font-bold">
                  {selectedUser.name?.charAt(0).toUpperCase()}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    {selectedUser.name}
                  </h3>
                  <p className="text-sm text-slate-500">{selectedUser.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Detail label="Phone" value={selectedUser.phone} />

                <Detail
                  label="Role"
                  value={formatRole(selectedUser.role?.roleName || "unknown")}
                />

                <Detail label="Status" value={selectedUser.status} />

                <Detail
                  label="Email Verified"
                  value={selectedUser.isEmailVerified ? "Yes" : "No"}
                />

                <Detail
                  label="Joined Date"
                  value={new Date(selectedUser.createdAt).toLocaleDateString(
                    "en-IN",
                  )}
                />

                <Detail
                  label="Last Login"
                  value={
                    selectedUser.lastLogin
                      ? new Date(selectedUser.lastLogin).toLocaleString("en-IN")
                      : "Never logged in"
                  }
                />
              </div>

              {/* Assign Role */}
              <div className="border-t border-slate-200 pt-5">
                <h3 className="font-bold text-slate-800 mb-3">
                  Assign User Role
                </h3>

                <div className="flex flex-col sm:flex-row gap-3">
                  <select
                    value={selectedRoleId}
                    onChange={(e) => setSelectedRoleId(e.target.value)}
                    className="flex-1 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Role</option>

                    {roles
                      .filter((role) => role.isActive)
                      .map((role) => (
                        <option key={role._id} value={role._id}>
                          {formatRole(role.roleName)}
                        </option>
                      ))}
                  </select>

                  <button
                    onClick={handleAssignRole}
                    disabled={!selectedRoleId || assigningRole}
                    className="px-5 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
                  >
                    {assigningRole ? "Assigning..." : "Assign Role"}
                  </button>
                </div>

                <p className="text-xs text-slate-500 mt-2">
                  Current Role:{" "}
                  {formatRole(selectedUser.role?.roleName || "unknown")}
                </p>
              </div>

              <div className="border-t border-slate-200 pt-5">
                <h3 className="font-bold text-slate-800 mb-3">
                  Manage User Status
                </h3>

                <div className="flex flex-wrap gap-2">
                  {selectedUser.status !== "active" && (
                    <button
                      onClick={() =>
                        handleStatusChange(selectedUser._id, "active")
                      }
                      className="px-4 py-2 rounded-lg bg-green-100 text-green-700 text-sm font-semibold hover:bg-green-200"
                    >
                      Activate
                    </button>
                  )}

                  {selectedUser.status !== "inactive" && (
                    <button
                      onClick={() =>
                        handleStatusChange(selectedUser._id, "inactive")
                      }
                      className="px-4 py-2 rounded-lg bg-yellow-100 text-yellow-700 text-sm font-semibold hover:bg-yellow-200"
                    >
                      Deactivate
                    </button>
                  )}

                  {selectedUser.status !== "blocked" && (
                    <button
                      onClick={() =>
                        handleStatusChange(selectedUser._id, "blocked")
                      }
                      className="px-4 py-2 rounded-lg bg-red-100 text-red-700 text-sm font-semibold hover:bg-red-200"
                    >
                      Block User
                    </button>
                  )}
                </div>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                className="w-full bg-slate-900 text-white py-3 rounded-xl font-semibold hover:bg-slate-700 transition"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: string;
  color: string;
}) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    yellow: "bg-yellow-50 text-yellow-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-slate-500 font-medium">{title}</p>
          <h3 className="text-3xl font-bold text-slate-800 mt-2">{value}</h3>
        </div>

        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold ${colors[color]}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-50 rounded-xl p-4">
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className="text-sm font-semibold text-slate-800 capitalize break-words">
        {value}
      </p>
    </div>
  );
}
