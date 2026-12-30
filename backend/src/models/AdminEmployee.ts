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

export interface StoredAdminEmployee {
  id: string;
  name: string;
  loginId: string;
  position: string;
  passwordHash: string;
  permissions: AdminPermissionKey[];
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
