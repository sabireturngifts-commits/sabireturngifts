import mongoose, { Schema } from "mongoose";

export interface StoredCustomer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  authProvider?: "email" | "google";
  googleId?: string;
  passwordHash?: string;
  createdAt: string;
}

const CustomerSchema = new Schema<StoredCustomer>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String },
    avatarUrl: { type: String },
    authProvider: { type: String, enum: ["email", "google"], default: "email" },
    googleId: { type: String },
    passwordHash: { type: String },
    createdAt: { type: String, required: true },
  },
  { timestamps: true }
);

export const CustomerModel =
  mongoose.models.Customer || mongoose.model<StoredCustomer>("Customer", CustomerSchema);
