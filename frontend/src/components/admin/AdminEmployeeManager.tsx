import { useState } from "react";
import {
  CheckSquare,
  KeyRound,
  Pencil,
  Plus,
  ShieldCheck,
  Square,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from "lucide-react";
import type { AdminEmployeeRecord, AdminPermissionKey } from "@/types/catalog";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const ADMIN_PERMISSION_OPTIONS: Array<{
  key: AdminPermissionKey;
  label: string;
  description: string;
}> = [
  {
    key: "overview",
    label: "Overview & Settings",
    description: "Dashboard KPIs, member discount % & hero highlights",
  },
  {
    key: "banners",
    label: "Hero Banners",
    description: "Upload & manage desktop/tablet/mobile banners",
  },
  {
    key: "videos",
    label: "Video Reels",
    description: "Upload & manage showcase reels",
  },
  {
    key: "announcements",
    label: "Announcement Bar",
    description: "Edit top scrolling ticker messages",
  },
  {
    key: "products",
    label: "Products & Uploads",
    description: "Create, edit, delete & reorder products",
  },
  {
    key: "inventory",
    label: "Inventory (SKU)",
    description: "Update stock levels, prices & MOQ",
  },
  {
    key: "bulk-import",
    label: "Bulk CSV / JSON",
    description: "Batch import products via file",
  },
  {
    key: "categories",
    label: "Categories",
    description: "Manage main & sub-categories",
  },
  {
    key: "combos",
    label: "Build a Combo",
    description: "Create & edit combo builder sets",
  },
  {
    key: "testimonials",
    label: "Testimonials",
    description: "Add & moderate customer reviews",
  },
  {
    key: "customers",
    label: "Customers & Orders",
    description: "View customer carts, orders & update status",
  },
  {
    key: "inquiries",
    label: "Bulk Inquiries",
    description: "Review & update quote inquiry statuses",
  },
  {
    key: "newsletter",
    label: "Subscribers",
    description: "View newsletter subscriber emails",
  },
];

const POSITION_PRESETS: Array<{
  label: string;
  permissions: AdminPermissionKey[];
}> = [
  {
    label: "Product Executive",
    permissions: ["products", "inventory", "categories", "combos", "bulk-import"],
  },
  {
    label: "Order Manager",
    permissions: ["overview", "customers", "inquiries", "inventory"],
  },
  {
    label: "Media Manager",
    permissions: ["banners", "videos", "announcements", "testimonials"],
  },
  {
    label: "Customer Support",
    permissions: ["customers", "inquiries", "newsletter", "testimonials"],
  },
];

interface AdminEmployeeManagerProps {
  employees: AdminEmployeeRecord[];
  masterAdminName: string;
  onRefresh: () => Promise<void>;
}

export function AdminEmployeeManager({
  employees,
  masterAdminName,
  onRefresh,
}: AdminEmployeeManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminEmployeeRecord | null>(null);

  const [name, setName] = useState("");
  const [loginId, setLoginId] = useState("");
  const [position, setPosition] = useState("");
  const [password, setPassword] = useState("");
  const [permissions, setPermissions] = useState<AdminPermissionKey[]>([
    "products",
    "inventory",
  ]);
  const [isActive, setIsActive] = useState(true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rowBusyId, setRowBusyId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditing(null);
    setName("");
    setLoginId("");
    setPosition("Product Executive");
    setPassword("");
    setPermissions(["products", "inventory", "categories"]);
    setIsActive(true);
    setError(null);
    setModalOpen(true);
  };

  const openEditModal = (emp: AdminEmployeeRecord) => {
    setEditing(emp);
    setName(emp.name);
    setLoginId(emp.loginId);
    setPosition(emp.position);
    setPassword("");
    setPermissions([...emp.permissions]);
    setIsActive(emp.isActive);
    setError(null);
    setModalOpen(true);
  };

  const togglePermission = (key: AdminPermissionKey) => {
    setPermissions((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const applyPreset = (presetLabel: string, presetPermissions: AdminPermissionKey[]) => {
    setPosition(presetLabel);
    setPermissions([...presetPermissions]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);

    if (permissions.length === 0) {
      setError("Please select at least one dashboard module for this employee.");
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await api.updateAdminEmployee(editing.id, {
          name: name.trim(),
          loginId: loginId.trim(),
          position: position.trim(),
          permissions,
          isActive,
          ...(password ? { password } : {}),
        });
        setStatusMsg(`Updated access for ${name.trim()}.`);
      } else {
        await api.createAdminEmployee({
          name: name.trim(),
          loginId: loginId.trim(),
          position: position.trim(),
          password,
          permissions,
          isActive,
        });
        setStatusMsg(`Created employee admin account for ${name.trim()}.`);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save employee account.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (emp: AdminEmployeeRecord) => {
    setRowBusyId(emp.id);
    setStatusMsg(null);
    try {
      await api.updateAdminEmployee(emp.id, { isActive: !emp.isActive });
      setStatusMsg(
        emp.isActive
          ? `Disabled login access for ${emp.name}.`
          : `Re-activated login access for ${emp.name}.`
      );
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update employee status.");
    } finally {
      setRowBusyId(null);
    }
  };

  const handleDelete = async (emp: AdminEmployeeRecord) => {
    if (
      !window.confirm(
        `Remove employee admin "${emp.name}" (${emp.loginId})? They will immediately lose dashboard access.`
      )
    ) {
      return;
    }
    setRowBusyId(emp.id);
    setStatusMsg(null);
    try {
      await api.deleteAdminEmployee(emp.id);
      setStatusMsg(`Removed ${emp.name}.`);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete employee.");
    } finally {
      setRowBusyId(null);
    }
  };

  const activeCount = employees.filter((e) => e.isActive).length;
  const inactiveCount = employees.length - activeCount;

  const permLabelMap = new Map(
    ADMIN_PERMISSION_OPTIONS.map((opt) => [opt.key, opt.label])
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-lg border border-[#593C3B]/30 bg-white p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#593C3B] text-[#FFF5F2]">
            <ShieldCheck className="size-5" />
          </div>
          <div>
            <h2 className="font-heading text-base font-bold text-[#332725]">
              Staff &amp; Sub-Admin Authorization Panel
            </h2>
            <p className="mt-0.5 text-xs text-[#6F5A56]">
              Signed in as Master Admin (<strong>{masterAdminName}</strong>). Create
              employee logins, assign their position, and choose the exact dashboard
              sections they are allowed to access. Changes take effect immediately.
            </p>
          </div>
        </div>
        <Button onClick={openCreateModal} className="shrink-0">
          <UserPlus className="size-4" />
          Create Employee Admin
        </Button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[#EBDCD7] bg-white p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[#6F5A56]">
            Total Employee Admins
          </div>
          <div className="mt-1 font-heading text-2xl font-bold text-[#332725]">
            {employees.length}
          </div>
        </div>
        <div className="rounded-lg border border-[#EBDCD7] bg-white p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[#6F5A56]">
            Active Access
          </div>
          <div className="mt-1 font-heading text-2xl font-bold text-[#2F6846]">
            {activeCount}
          </div>
        </div>
        <div className="rounded-lg border border-[#EBDCD7] bg-white p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[#6F5A56]">
            Suspended / Inactive
          </div>
          <div className="mt-1 font-heading text-2xl font-bold text-[#9B2C2C]">
            {inactiveCount}
          </div>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-md border border-[#D9A69C] bg-[#F9ECE8] px-4 py-2.5 text-xs font-semibold text-[#332725]">
          {statusMsg}
        </div>
      )}

      {error && !modalOpen && (
        <div className="rounded-md border border-[#F3CACA] bg-[#FDF2F2] px-4 py-2.5 text-xs text-[#9B2C2C]">
          {error}
        </div>
      )}

      {/* Employees Table */}
      <div className="overflow-x-auto rounded-lg border border-[#EBDCD7] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EBDCD7] bg-[#F9ECE8] text-[#332725]">
            <tr>
              <th className="px-4 py-3 font-semibold">Employee &amp; Login ID</th>
              <th className="px-4 py-3 font-semibold">Position</th>
              <th className="px-4 py-3 font-semibold">Authorized Dashboard Sections</th>
              <th className="px-4 py-3 font-semibold">Status &amp; Last Login</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBDCD7]">
            {employees.map((emp) => (
              <tr key={emp.id} className="hover:bg-[#FFF5F2]">
                <td className="px-4 py-3">
                  <div className="font-heading font-bold text-[#332725]">{emp.name}</div>
                  <div className="mt-0.5 font-mono text-[11px] text-[#6F5A56]">
                    {emp.loginId}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge variant="pink">{emp.position}</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex max-w-md flex-wrap gap-1">
                    {emp.permissions.map((perm) => (
                      <span
                        key={perm}
                        className="rounded-sm border border-[#EBDCD7] bg-[#FFF5F2] px-1.5 py-0.5 text-[10px] font-medium text-[#332725]"
                      >
                        {permLabelMap.get(perm) ?? perm}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1">
                    <Badge variant={emp.isActive ? "default" : "outline"} className="w-fit">
                      {emp.isActive ? "Active" : "Suspended"}
                    </Badge>
                    <span className="text-[10px] text-[#6F5A56]">
                      {emp.lastLoginAt
                        ? `Last login: ${new Date(emp.lastLoginAt).toLocaleString("en-IN")}`
                        : "Never logged in"}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="icon-sm"
                      disabled={rowBusyId === emp.id}
                      title={emp.isActive ? "Suspend Login" : "Re-activate Login"}
                      aria-label={emp.isActive ? `Suspend ${emp.name}` : `Activate ${emp.name}`}
                      onClick={() => void handleToggleActive(emp)}
                    >
                      {emp.isActive ? (
                        <UserX className="size-3.5 text-[#9B2C2C]" />
                      ) : (
                        <UserCheck className="size-3.5 text-[#2F6846]" />
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      disabled={rowBusyId === emp.id}
                      title="Edit Employee & Permissions"
                      aria-label={`Edit ${emp.name}`}
                      onClick={() => openEditModal(emp)}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      disabled={rowBusyId === emp.id}
                      title="Delete Employee Account"
                      aria-label={`Delete ${emp.name}`}
                      onClick={() => void handleDelete(emp)}
                      className="text-[#B42318] hover:border-red-500/50 hover:bg-[#FDF2F2]"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {employees.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center">
                  <p className="font-heading text-sm font-semibold text-[#332725]">
                    No employee sub-admins created yet
                  </p>
                  <p className="mt-1 text-xs text-[#6F5A56]">
                    Click &ldquo;Create Employee Admin&rdquo; to give a team member their own
                    login ID, position, and selected dashboard access.
                  </p>
                  <Button size="sm" className="mt-4" onClick={openCreateModal}>
                    <Plus className="size-3.5" />
                    Add First Employee
                  </Button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#332725]/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="employee-modal-title"
        >
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-[#EBDCD7] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#EBDCD7] bg-[#FFF5F2] px-6 py-4">
              <div>
                <h3
                  id="employee-modal-title"
                  className="font-heading text-lg font-bold text-[#332725]"
                >
                  {editing ? `Edit Employee: ${editing.name}` : "Create Employee Sub-Admin"}
                </h3>
                <p className="text-xs text-[#6F5A56]">
                  Assign their login credentials, role position, and allowed dashboard sections.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-sm p-1 text-[#6F5A56] hover:bg-[#F9ECE8] hover:text-[#332725]"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#332725]">
                    Employee Full Name *
                  </label>
                  <Input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Priya Sharma"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#332725]">
                    Login ID / Username / Email *
                  </label>
                  <Input
                    required
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    placeholder="e.g. priya or priya@sabi.com"
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#332725]">
                    Position / Designation *
                  </label>
                  <Input
                    required
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    placeholder="e.g. Order Manager"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#332725]">
                    <span className="inline-flex items-center gap-1">
                      <KeyRound className="size-3 text-[#593C3B]" />
                      {editing ? "Reset Password (optional)" : "Login Password *"}
                    </span>
                  </label>
                  <Input
                    type="password"
                    required={!editing}
                    minLength={editing && !password ? undefined : 4}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      editing ? "Leave blank to keep current password" : "Min 4 characters"
                    }
                    className="mt-1"
                  />
                </div>
              </div>

              {/* Quick Position Presets */}
              <div className="rounded-md border border-[#EBDCD7] bg-[#FFF5F2] p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-[#6F5A56]">
                  Quick Role Presets (Click to auto-select permissions)
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {POSITION_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => applyPreset(preset.label, preset.permissions)}
                      className="cursor-pointer rounded-sm border border-[#D9A69C] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#593C3B] transition-colors hover:bg-[#593C3B] hover:text-white"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dashboard Permission Checkboxes */}
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-[#332725]">
                    Dashboard Authorization ({permissions.length} /{" "}
                    {ADMIN_PERMISSION_OPTIONS.length} selected) *
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPermissions(ADMIN_PERMISSION_OPTIONS.map((opt) => opt.key))
                      }
                      className="cursor-pointer text-[11px] font-semibold text-[#593C3B] hover:underline"
                    >
                      Select All
                    </button>
                    <span className="text-[#DEC9C2]">|</span>
                    <button
                      type="button"
                      onClick={() => setPermissions([])}
                      className="cursor-pointer text-[11px] font-semibold text-[#6F5A56] hover:underline"
                    >
                      Clear All
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {ADMIN_PERMISSION_OPTIONS.map((opt) => {
                    const checked = permissions.includes(opt.key);
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => togglePermission(opt.key)}
                        className={cn(
                          "flex cursor-pointer items-start gap-2.5 rounded-md border p-2.5 text-left transition-colors",
                          checked
                            ? "border-[#593C3B] bg-[#F9ECE8]"
                            : "border-[#EBDCD7] bg-white hover:bg-[#FFF5F2]"
                        )}
                      >
                        {checked ? (
                          <CheckSquare className="mt-0.5 size-4 shrink-0 text-[#593C3B]" />
                        ) : (
                          <Square className="mt-0.5 size-4 shrink-0 text-[#B8A39E]" />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#332725]">
                            {opt.label}
                          </div>
                          <div className="text-[10px] leading-snug text-[#6F5A56]">
                            {opt.description}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 rounded-md border border-[#EBDCD7] bg-[#FFF5F2] px-3 py-2 text-xs font-semibold text-[#332725]">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="size-4 accent-[#593C3B]"
                />
                Account Active (allow this employee to sign in)
              </label>

              {error && (
                <div className="rounded-md border border-[#F3CACA] bg-[#FDF2F2] px-3 py-2 text-xs text-[#9B2C2C]">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-[#EBDCD7] pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editing
                      ? "Save Changes"
                      : "Create Employee Account"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
