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
import type {
  AdminActionKey,
  AdminEmployeeRecord,
  AdminModuleAccess,
  AdminPermissionKey,
  AdminPermissionsMap,
} from "@/types/catalog";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const ACTION_META: Array<{ key: AdminActionKey; label: string; short: string }> = [
  { key: "read", label: "Read", short: "R" },
  { key: "write", label: "Write", short: "W" },
  { key: "edit", label: "Edit", short: "E" },
  { key: "delete", label: "Delete", short: "D" },
];

export const ADMIN_PERMISSION_OPTIONS: Array<{
  key: AdminPermissionKey;
  label: string;
  description: string;
  supportedActions: AdminActionKey[];
}> = [
  {
    key: "overview",
    label: "Overview & Settings",
    description: "Dashboard KPIs, member discount % & hero highlights",
    supportedActions: ["read", "edit"],
  },
  {
    key: "banners",
    label: "Hero Banners",
    description: "Desktop / tablet / mobile hero banners",
    supportedActions: ["read", "write", "edit", "delete"],
  },
  {
    key: "videos",
    label: "Video Reels",
    description: "Showcase reels & uploaded videos",
    supportedActions: ["read", "write", "edit", "delete"],
  },
  {
    key: "announcements",
    label: "Announcement Bar",
    description: "Top scrolling ticker messages",
    supportedActions: ["read", "write", "edit", "delete"],
  },
  {
    key: "products",
    label: "Products & Uploads",
    description: "Catalog products, images & display order",
    supportedActions: ["read", "write", "edit", "delete"],
  },
  {
    key: "inventory",
    label: "Inventory (SKU)",
    description: "Stock counts, prices, MOQ & bulk stock update",
    supportedActions: ["read", "write", "edit"],
  },
  {
    key: "bulk-import",
    label: "Bulk CSV / JSON",
    description: "Batch import products via CSV or JSON",
    supportedActions: ["read", "write"],
  },
  {
    key: "categories",
    label: "Categories",
    description: "Main categories, sub-categories & order",
    supportedActions: ["read", "write", "edit", "delete"],
  },
  {
    key: "combos",
    label: "Build a Combo",
    description: "Combo builder sets & elements",
    supportedActions: ["read", "write", "edit", "delete"],
  },
  {
    key: "testimonials",
    label: "Testimonials",
    description: "Customer reviews & ratings",
    supportedActions: ["read", "write", "edit", "delete"],
  },
  {
    key: "customers",
    label: "Customers & Orders",
    description: "Customer carts, orders & order status updates",
    supportedActions: ["read", "edit"],
  },
  {
    key: "inquiries",
    label: "Bulk Inquiries",
    description: "Bulk quote requests & status updates",
    supportedActions: ["read", "edit"],
  },
  {
    key: "newsletter",
    label: "Subscribers",
    description: "View newsletter subscriber emails",
    supportedActions: ["read"],
  },
];

function emptyAccess(): AdminModuleAccess {
  return { read: false, write: false, edit: false, delete: false };
}

function getModuleAccess(
  map: AdminPermissionsMap,
  key: AdminPermissionKey
): AdminModuleAccess {
  return map[key] ?? emptyAccess();
}

function formatAccessSummary(
  opt: (typeof ADMIN_PERMISSION_OPTIONS)[number],
  access: AdminModuleAccess
): string {
  const letters = opt.supportedActions
    .filter((a) => access[a])
    .map((a) => a[0].toUpperCase());
  if (letters.length === opt.supportedActions.length) {
    return `${opt.label} (Full)`;
  }
  return `${opt.label} (${letters.join("·")})`;
}

function buildAllReadMap(): AdminPermissionsMap {
  const map: AdminPermissionsMap = {};
  for (const opt of ADMIN_PERMISSION_OPTIONS) {
    map[opt.key] = { read: true, write: false, edit: false, delete: false };
  }
  return map;
}

function buildFullAccessMap(): AdminPermissionsMap {
  const map: AdminPermissionsMap = {};
  for (const opt of ADMIN_PERMISSION_OPTIONS) {
    map[opt.key] = {
      read: opt.supportedActions.includes("read"),
      write: opt.supportedActions.includes("write"),
      edit: opt.supportedActions.includes("edit"),
      delete: opt.supportedActions.includes("delete"),
    };
  }
  return map;
}

function normalizeForSubmit(map: AdminPermissionsMap): {
  permissions: AdminPermissionKey[];
  permissionAccess: AdminPermissionsMap;
} {
  const permissionAccess: AdminPermissionsMap = {};
  const permissions: AdminPermissionKey[] = [];

  for (const opt of ADMIN_PERMISSION_OPTIONS) {
    const raw = getModuleAccess(map, opt.key);
    const write = opt.supportedActions.includes("write") && raw.write;
    const edit = opt.supportedActions.includes("edit") && raw.edit;
    const del = opt.supportedActions.includes("delete") && raw.delete;
    const read =
      opt.supportedActions.includes("read") && (raw.read || write || edit || del);

    if (read || write || edit || del) {
      permissionAccess[opt.key] = { read, write, edit, delete: del };
      if (read) permissions.push(opt.key);
    }
  }

  return { permissions, permissionAccess };
}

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
  const [accessMap, setAccessMap] = useState<AdminPermissionsMap>({});
  const [isActive, setIsActive] = useState(true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rowBusyId, setRowBusyId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditing(null);
    setName("");
    setLoginId("");
    setPosition("");
    setPassword("");
    setAccessMap({});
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
    const hydrated: AdminPermissionsMap = {};
    for (const opt of ADMIN_PERMISSION_OPTIONS) {
      const existing = emp.permissionAccess?.[opt.key];
      if (existing) {
        hydrated[opt.key] = { ...existing };
      } else if (emp.permissions.includes(opt.key)) {
        hydrated[opt.key] = {
          read: true,
          write: opt.supportedActions.includes("write"),
          edit: opt.supportedActions.includes("edit"),
          delete: opt.supportedActions.includes("delete"),
        };
      }
    }
    setAccessMap(hydrated);
    setIsActive(emp.isActive);
    setError(null);
    setModalOpen(true);
  };

  const toggleAction = (key: AdminPermissionKey, action: AdminActionKey) => {
    setAccessMap((prev) => {
      const cur = { ...getModuleAccess(prev, key) };
      const nextVal = !cur[action];

      if (action === "read") {
        // Disabling read clears write, edit, and delete too
        cur.read = nextVal;
        if (!nextVal) {
          cur.write = false;
          cur.edit = false;
          cur.delete = false;
        }
      } else {
        cur[action] = nextVal;
        // Enabling write/edit/delete automatically grants read
        if (nextVal) cur.read = true;
      }

      const next = { ...prev };
      if (!cur.read && !cur.write && !cur.edit && !cur.delete) {
        delete next[key];
      } else {
        next[key] = cur;
      }
      return next;
    });
  };

  const toggleRowAll = (opt: (typeof ADMIN_PERMISSION_OPTIONS)[number]) => {
    setAccessMap((prev) => {
      const cur = getModuleAccess(prev, opt.key);
      const isRowFull = opt.supportedActions.every((a) => cur[a]);
      const next = { ...prev };
      if (isRowFull) {
        delete next[opt.key];
      } else {
        next[opt.key] = {
          read: opt.supportedActions.includes("read"),
          write: opt.supportedActions.includes("write"),
          edit: opt.supportedActions.includes("edit"),
          delete: opt.supportedActions.includes("delete"),
        };
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);

    const { permissions, permissionAccess } = normalizeForSubmit(accessMap);
    if (permissions.length === 0) {
      setError("Grant at least Read access on one dashboard section.");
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
          permissionAccess,
          isActive,
          ...(password ? { password } : {}),
        });
        setStatusMsg(`Updated access permissions for ${name.trim()}.`);
      } else {
        await api.createAdminEmployee({
          name: name.trim(),
          loginId: loginId.trim(),
          position: position.trim(),
          password,
          permissions,
          permissionAccess,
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
  const enabledSectionCount = ADMIN_PERMISSION_OPTIONS.filter(
    (opt) => getModuleAccess(accessMap, opt.key).read
  ).length;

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
              employee logins, set their position, and configure granular{" "}
              <strong>Read / Write / Edit / Delete</strong> access for each dashboard
              section. Changes apply immediately.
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
              <th className="px-4 py-3 font-semibold">
                Authorized Sections (R / W / E / D)
              </th>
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
                  <div className="flex max-w-lg flex-wrap gap-1">
                    {ADMIN_PERMISSION_OPTIONS.map((opt) => {
                      const access =
                        emp.permissionAccess?.[opt.key] ??
                        (emp.permissions.includes(opt.key)
                          ? {
                              read: true,
                              write: opt.supportedActions.includes("write"),
                              edit: opt.supportedActions.includes("edit"),
                              delete: opt.supportedActions.includes("delete"),
                            }
                          : null);
                      if (!access || !access.read) return null;
                      return (
                        <span
                          key={opt.key}
                          className="rounded-sm border border-[#EBDCD7] bg-[#FFF5F2] px-1.5 py-0.5 text-[10px] font-medium text-[#332725]"
                        >
                          {formatAccessSummary(opt, access)}
                        </span>
                      );
                    })}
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
                      aria-label={
                        emp.isActive ? `Suspend ${emp.name}` : `Activate ${emp.name}`
                      }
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
                    login ID, position, and Read / Write / Edit / Delete permissions.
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
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-[#EBDCD7] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#EBDCD7] bg-[#FFF5F2] px-6 py-4">
              <div>
                <h3
                  id="employee-modal-title"
                  className="font-heading text-lg font-bold text-[#332725]"
                >
                  {editing ? `Edit Employee: ${editing.name}` : "Create Employee Sub-Admin"}
                </h3>
                <p className="text-xs text-[#6F5A56]">
                  Assign login credentials, position, and granular Read / Write / Edit /
                  Delete authorization per dashboard section.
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
                    placeholder="e.g. Store Executive"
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

              {/* Granular Read / Write / Edit / Delete Permission Matrix */}
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="text-xs font-semibold text-[#332725]">
                      Dashboard Authorization ({enabledSectionCount} /{" "}
                      {ADMIN_PERMISSION_OPTIONS.length} sections enabled) *
                    </label>
                    <p className="text-[10px] text-[#6F5A56]">
                      Enabling Write, Edit, or Delete automatically grants Read. Turning off
                      Read disables all actions for that section.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setAccessMap(buildAllReadMap())}
                      className="cursor-pointer text-[#593C3B] hover:underline"
                    >
                      All Read
                    </button>
                    <span className="text-[#DEC9C2]">|</span>
                    <button
                      type="button"
                      onClick={() => setAccessMap(buildFullAccessMap())}
                      className="cursor-pointer text-[#593C3B] hover:underline"
                    >
                      Full Access
                    </button>
                    <span className="text-[#DEC9C2]">|</span>
                    <button
                      type="button"
                      onClick={() => setAccessMap({})}
                      className="cursor-pointer text-[#6F5A56] hover:underline"
                    >
                      Clear All
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-md border border-[#EBDCD7]">
                  <table className="w-full min-w-[560px] text-left text-xs">
                    <thead className="border-b border-[#EBDCD7] bg-[#F9ECE8] text-[11px] font-semibold text-[#332725]">
                      <tr>
                        <th className="px-3 py-2.5">Dashboard Section</th>
                        {ACTION_META.map((action) => (
                          <th key={action.key} className="w-16 px-2 py-2.5 text-center">
                            {action.label}
                          </th>
                        ))}
                        <th className="w-16 px-2 py-2.5 text-center">Row</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EBDCD7]">
                      {ADMIN_PERMISSION_OPTIONS.map((opt) => {
                        const access = getModuleAccess(accessMap, opt.key);
                        const hasAny = access.read;
                        const isRowFull = opt.supportedActions.every((a) => access[a]);
                        return (
                          <tr
                            key={opt.key}
                            className={cn(
                              "transition-colors",
                              hasAny ? "bg-[#FFF5F2]" : "bg-white hover:bg-[#FFF5F2]/50"
                            )}
                          >
                            <td className="px-3 py-2.5">
                              <div className="font-semibold text-[#332725]">{opt.label}</div>
                              <div className="text-[10px] leading-snug text-[#6F5A56]">
                                {opt.description}
                              </div>
                            </td>
                            {ACTION_META.map((action) => {
                              const supported = opt.supportedActions.includes(action.key);
                              if (!supported) {
                                return (
                                  <td
                                    key={action.key}
                                    className="px-2 py-2.5 text-center text-[#C8B8B3]"
                                  >
                                    &mdash;
                                  </td>
                                );
                              }
                              const checked = access[action.key];
                              return (
                                <td key={action.key} className="px-2 py-2.5 text-center">
                                  <button
                                    type="button"
                                    onClick={() => toggleAction(opt.key, action.key)}
                                    aria-label={`${opt.label} ${action.label}`}
                                    aria-pressed={checked}
                                    className="inline-flex cursor-pointer items-center justify-center rounded p-1 hover:bg-[#F9ECE8]"
                                  >
                                    {checked ? (
                                      <CheckSquare className="size-4 text-[#593C3B]" />
                                    ) : (
                                      <Square className="size-4 text-[#B8A39E]" />
                                    )}
                                  </button>
                                </td>
                              );
                            })}
                            <td className="px-2 py-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => toggleRowAll(opt)}
                                className={cn(
                                  "cursor-pointer rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold transition-colors",
                                  isRowFull
                                    ? "border-[#593C3B] bg-[#593C3B] text-[#FFF5F2]"
                                    : "border-[#DEC9C2] bg-white text-[#593C3B] hover:bg-[#F9ECE8]"
                                )}
                              >
                                {isRowFull ? "None" : "All"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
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
