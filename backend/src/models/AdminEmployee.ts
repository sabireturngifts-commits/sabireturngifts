import mongoose, { Schema } from "mongoose";

export const ADMIN_PERMISSION_KEYS = [
  "overview",
  "banners",
  "videos",
  "announcements",
  "products",
  "inventory",
  "bulk-import",
  "categories",
  "combos",
  "testimonials",
  "customers",
  "inquiries",
  "newsletter",
] as const;

export type AdminPermissionKey = (typeof ADMIN_PERMISSION_KEYS)[number];

export const ADMIN_ACTION_KEYS = ["read", "write", "edit", "delete"] as const;
export type AdminActionKey = (typeof ADMIN_ACTION_KEYS)[number];

export interface AdminModuleAccess {
  read: boolean;
  write: boolean;
  edit: boolean;
  delete: boolean;
}

export type AdminPermissionsMap = Partial<
  Record<AdminPermissionKey, AdminModuleAccess>
>;

export const FULL_MODULE_ACCESS: AdminModuleAccess = {
  read: true,
  write: true,
  edit: true,
  delete: true,
};

export const EMPTY_MODULE_ACCESS: AdminModuleAccess = {
  read: false,
  write: false,
  edit: false,
  delete: false,
};

export function buildFullPermissionsMap(): AdminPermissionsMap {
  const map: AdminPermissionsMap = {};
  for (const key of ADMIN_PERMISSION_KEYS) {
    map[key] = { ...FULL_MODULE_ACCESS };
  }
  return map;
}

export interface StoredAdminEmployee {
  id: string;
  name: string;
  loginId: string;
  position: string;
  passwordHash: string;
  permissions: AdminPermissionKey[];
  permissionAccess?: AdminPermissionsMap;
  isActive: boolean;
  createdBy: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicAdminEmployee {
  id: string;
  name: string;
  loginId: string;
  position: string;
  permissions: AdminPermissionKey[];
  permissionAccess: AdminPermissionsMap;
  isActive: boolean;
  createdBy: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

const AdminEmployeeSchema = new Schema<StoredAdminEmployee>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    loginId: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    position: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    permissions: {
      type: [String],
      default: [],
    },
    permissionAccess: {
      type: Schema.Types.Mixed,
      default: undefined,
    },
    isActive: { type: Boolean, default: true },
    createdBy: { type: String, required: true, default: "SUBASH G" },
    lastLoginAt: { type: String },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
  },
  { timestamps: true }
);

export const AdminEmployeeModel =
  mongoose.models.AdminEmployee ||
  mongoose.model<StoredAdminEmployee>("AdminEmployee", AdminEmployeeSchema);
