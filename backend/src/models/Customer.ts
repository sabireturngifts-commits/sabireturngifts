import mongoose, { Schema } from "mongoose";
import type {
  CustomerActiveCartSnapshot,
  CustomerOrderRecord,
} from "../types/catalog.js";

export interface StoredCustomer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  authProvider?: "email" | "google" | "guest";
  googleId?: string;
  passwordHash?: string;
  cartSessionIds?: string[];
  activeCart?: CustomerActiveCartSnapshot;
  orders?: CustomerOrderRecord[];
  totalOrdersCount?: number;
  totalPurchasedValue?: number;
  lastActivityAt?: string;
  createdAt: string;
}

const CustomerCartItemSchema = new Schema(
  {
    id: { type: String, required: true },
    productId: { type: String, required: true },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    unitPrice: { type: Number, required: true },
    quantity: { type: Number, required: true },
    customisationNote: { type: String },
    visualType: { type: String, required: true },
    unitLabel: { type: String, required: true },
  },
  { _id: false }
);

const CustomerOrderItemSchema = new Schema(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
    lineTotal: { type: Number, required: true },
    customisationNote: { type: String },
  },
  { _id: false }
);

const CustomerOrderSchema = new Schema<CustomerOrderRecord>(
  {
    orderId: { type: String, required: true },
    source: {
      type: String,
      enum: ["whatsapp-checkout", "whatsapp-inquiry", "bulk-inquiry", "combo-builder"],
      required: true,
    },
    items: { type: [CustomerOrderItemSchema], default: [] },
    subtotal: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    estimatedQuantity: { type: Number, default: 0 },
    occasion: { type: String },
    eventDate: { type: String },
    notes: { type: String },
    status: {
      type: String,
      enum: ["received", "quoted", "confirmed", "completed"],
      default: "received",
    },
    createdAt: { type: String, required: true },
  },
  { _id: false }
);

const CustomerSchema = new Schema<StoredCustomer>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String },
    avatarUrl: { type: String },
    authProvider: {
      type: String,
      enum: ["email", "google", "guest"],
      default: "email",
    },
    googleId: { type: String },
    passwordHash: { type: String },
    cartSessionIds: { type: [String], default: [], index: true },
    activeCart: {
      items: { type: [CustomerCartItemSchema], default: [] },
      totalItems: { type: Number, default: 0 },
      subtotal: { type: Number, default: 0 },
      updatedAt: { type: String, default: () => new Date().toISOString() },
    },
    orders: { type: [CustomerOrderSchema], default: [] },
    totalOrdersCount: { type: Number, default: 0 },
    totalPurchasedValue: { type: Number, default: 0 },
    lastActivityAt: { type: String, default: () => new Date().toISOString() },
    createdAt: { type: String, required: true },
  },
  { timestamps: true }
);

export const CustomerModel =
  mongoose.models.Customer || mongoose.model<StoredCustomer>("Customer", CustomerSchema);
