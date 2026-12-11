
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../../../lib/api";

interface Role {
  _id: string;
  roleName: string;
  description: string;
  permissions: string[];
  isSystemRole: boolean;
  isActive: boolean;
  createdAt: string;
}


const permissionGroups = [
  {
    title: "Dashboard",
    permissions: [{ label: "View Dashboard", value: "dashboard.view" }],
  },
  {
    title: "Hotel Management",
    permissions: [
      { label: "View Hotels", value: "hotel.view" },
      { label: "Create Hotels", value: "hotel.create" },
      { label: "Update Hotels", value: "hotel.update" },
      { label: "Delete Hotels", value: "hotel.delete" },
    ],
  },
  {
    title: "Booking Management",
    permissions: [
      { label: "View Bookings", value: "booking.view" },
      { label: "Create Bookings", value: "booking.create" },
      { label: "Update Bookings", value: "booking.update" },
      { label: "Manage Bookings", value: "booking.manage" },
      { label: "Cancel Bookings", value: "booking.cancel" },
    ],
  },
 {
  title: "Room Management",
  permissions: [
    { label: "View Rooms", value: "room.view" },
    { label: "Create Rooms", value: "room.create" },
    { label: "Update Rooms", value: "room.update" },
    { label: "Delete Rooms", value: "room.delete" },
    { label: "Manage Rooms", value: "room.manage" },
    { label: "Update Room Status", value: "room.update_status" },
  ],
},
  {
    title: "Staff Management",
    permissions: [{ label: "View Staff", value: "staff.view" }],
  },
  {
    title: "Customer Management",
    permissions: [{ label: "View Customers", value: "customer.view" }],
  },
  {
    title: "Profile Management",
    permissions: [
      { label: "View Profile", value: "profile.view" },
      { label: "Update Profile", value: "profile.update" },
    ],
  },
  { 
  title: "User Management",
  permissions: [
    { label: "View All Users", value: "user.view" },
    { label: "View Customers", value: "user.view_customers" },
    { label: "Update User Status", value: "user.update_status" },
  ],
},
{
  title: "Activity Management",
  permissions: [
    { label: "View Recent Activities", value: "activity.view" },
  ],
},
{
  title: "Reports Management",
  permissions: [
    { label: "View Reports", value: "report.view" },
  ],
},
{
  title: "Settings Management",
  permissions: [
    { label: "View Settings", value: "settings.view" },
    { label: "Update Settings", value: "settings.update" },
  ],
},
];

const allPermissions = permissionGroups.flatMap((group) =>
  group.permissions.map((permission) => permission.value)
);

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [roleName, setRoleName] = useState("");
  const [description, setDescription] = useState("");
  const [permissions, setPermissions] = useState<string[]>([]);
  const [fullAccess, setFullAccess] = useState(false);

  const fetchRoles = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await api.get("/roles", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setRoles(response.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to fetch roles");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const filteredRoles = useMemo(() => {
    return roles.filter((role) => {
      const matchesSearch =
        role.roleName.toLowerCase().includes(search.toLowerCase()) ||
        role.description?.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && role.isActive) ||
        (statusFilter === "inactive" && !role.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [roles, search, statusFilter]);

  const totalActive = roles.filter((role) => role.isActive).length;
  const totalInactive = roles.filter((role) => !role.isActive).length;
  const totalSystem = roles.filter((role) => role.isSystemRole).length;

  const resetForm = () => {
    setRoleName("");
    setDescription("");
    setPermissions([]);
    setFullAccess(false);
    setSelectedRole(null);
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (role: Role) => {
    setSelectedRole(role);
    setRoleName(role.roleName);
    setDescription(role.description || "");
    setFullAccess(role.permissions.includes("*"));
    setPermissions(role.permissions.filter((item) => item !== "*"));
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    resetForm();
  };

  const togglePermission = (permission: string) => {
    setPermissions((prev) =>
      prev.includes(permission)
        ? prev.filter((item) => item !== permission)
        : [...prev, permission]
    );
  };

  const handleSaveRole = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!roleName.trim()) {
      alert("Please enter a role name");
      return;
    }

    const finalPermissions = fullAccess ? ["*"] : permissions;

    if (!finalPermissions.length) {
      alert("Please select at least one permission");
      return;
    }

    try {
      setSaving(true);
      const token = localStorage.getItem("token");

      const payload = {
        roleName: roleName.trim(),
        description: description.trim(),
        permissions: finalPermissions,
      };

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const response = selectedRole
        ? await api.put(`/roles/${selectedRole._id}`, payload, config)
        : await api.post("/roles", payload, config);

      alert(response.data.message || "Role saved successfully");

      setShowModal(false);
      resetForm();
      await fetchRoles();
    } catch (err: any) {
      alert(err.response?.data?.message || "Unable to save role");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (role: Role) => {
    if (role.isSystemRole) {
      alert("System roles cannot be deactivated.");
      return;
    }

    const nextStatus = !role.isActive;

    if (
      !window.confirm(
        `Are you sure you want to ${nextStatus ? "activate" : "deactivate"} this role?`
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await api.put(
        `/roles/${role._id}`,
        { isActive: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(response.data.message || "Role status updated");
      await fetchRoles();
    } catch (err: any) {
      alert(err.response?.data?.message || "Unable to update role status");
    }
  };

  const handleDeleteRole = async (role: Role) => {
    if (role.isSystemRole) {
      alert("System roles cannot be deleted.");
      return;
    }

    if (
      !window.confirm(
        `Are you sure you want to delete the "${role.roleName}" role?`
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await api.delete(`/roles/${role._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      alert(response.data.message || "Role deleted successfully");
      await fetchRoles();
    } catch (err: any) {
      alert(err.response?.data?.message || "Unable to delete role");
    }
  };

  const formatRole = (value: string) =>
    value
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  return (
    <div className="space-y-7">
      {/* Refresh and Add Actions */}
      <div className="flex flex-col sm:flex-row justify-end gap-3">
        <button
          onClick={fetchRoles}
          disabled={loading}
          className="px-5 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-sm hover:bg-slate-50 disabled:opacity-50"
        >
          ↻ Refresh Roles
        </button>

        <button
          onClick={openCreateModal}
          className="px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700"
        >
          + Add New Role
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard title="Total Roles" value={roles.length} icon="👥" color="blue" />
        <StatCard title="Active Roles" value={totalActive} icon="✓" color="green" />
        <StatCard title="Inactive Roles" value={totalInactive} icon="◷" color="yellow" />
        <StatCard title="System Roles" value={totalSystem} icon="⚙" color="purple" />
      </div>

      {/* Roles Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">All Roles</h2>
              <p className="text-sm text-slate-500 mt-1">
                Showing {filteredRoles.length} of {roles.length} roles
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Search roles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center text-slate-500">Loading roles...</div>
        ) : error ? (
          <div className="py-16 text-center">
            <p className="text-red-600 font-medium">{error}</p>
            <button
              onClick={fetchRoles}
              className="mt-4 px-5 py-2 bg-slate-900 text-white rounded-lg"
            >
              Try Again
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4">Permissions</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredRoles.map((role) => (
                  <tr key={role._id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">
                        {formatRole(role.roleName)}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600 max-w-xs">
                      {role.description || "No description"}
                    </td>

                    <td className="px-6 py-4">
                      <span className="px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                        {role.permissions.includes("*")
                          ? "Full Access"
                          : `${role.permissions.length} Permissions`}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                          role.isSystemRole
                            ? "bg-purple-100 text-purple-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {role.isSystemRole ? "System" : "Custom"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize ${
                          role.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {role.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => openEditModal(role)}
                          className="px-3 py-2 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
                        >
                          Edit
                        </button>

                        {!role.isSystemRole && (
                          <>
                            <button
                              onClick={() => handleToggleStatus(role)}
                              className="px-3 py-2 rounded-lg bg-yellow-50 text-yellow-700 text-xs font-semibold hover:bg-yellow-100"
                            >
                              {role.isActive ? "Deactivate" : "Activate"}
                            </button>

                            <button
                              onClick={() => handleDeleteRole(role)}
                              className="px-3 py-2 rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredRoles.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-slate-500">
                      No roles found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Role Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {selectedRole ? "Edit Role" : "Create New Role"}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Configure role details and permissions.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="text-2xl text-slate-500 hover:text-red-500"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveRole} className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Role Name
                  </label>
                  <input
                    type="text"
                    value={roleName}
                    onChange={(e) => setRoleName(e.target.value)}
                    placeholder="e.g. supervisor"
                    disabled={!!selectedRole?.isSystemRole}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
                    required
                  />
                  {selectedRole?.isSystemRole && (
                    <p className="text-xs text-orange-600 mt-1">
                      System role name cannot be changed.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Description
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Enter role description"
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl p-4">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
                  <div>
                    <h3 className="font-bold text-slate-800">Permissions</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Select the permissions this role should have.
                    </p>
                  </div>

                  <label className="flex items-center gap-2 text-sm font-semibold text-purple-700">
                    <input
                      type="checkbox"
                      checked={fullAccess}
                      onChange={(e) => {
                        setFullAccess(e.target.checked);
                        if (e.target.checked) setPermissions([]);
                      }}
                      className="w-4 h-4"
                    />
                    Full System Access
                  </label>
                </div>

                {fullAccess ? (
                  <div className="p-4 rounded-xl bg-purple-50 text-purple-700 text-sm font-semibold">
                    This role will have all permissions (*).
                  </div>
                ) : (
                  <div className="space-y-4">
                    {permissionGroups.map((group) => (
                      <div
                        key={group.title}
                        className="border-b border-slate-100 last:border-0 pb-4 last:pb-0"
                      >
                        <h4 className="font-semibold text-sm text-slate-800 mb-3">
                          {group.title}
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {group.permissions.map((permission) => (
                            <label
                              key={permission.value}
                              className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={permissions.includes(permission.value)}
                                onChange={() => togglePermission(permission.value)}
                                className="w-4 h-4 accent-blue-600"
                              />
                              {permission.label}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-xs text-slate-500 mt-4">
                  {fullAccess
                    ? "Full access enabled"
                    : `${permissions.length} permissions selected`}
                </p>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="px-5 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : selectedRole
                      ? "Update Role"
                      : "Create Role"}
                </button>
              </div>
            </form>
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
    purple: "bg-purple-50 text-purple-600",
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
    