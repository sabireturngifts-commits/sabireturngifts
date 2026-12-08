import mongoose, { Schema } from "mongoose";
import type { Cart } from "../types/catalog.js";

const CartItemSchema = new Schema(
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

const CartSchema = new Schema<Cart>(
  {
    cartId: { type: String, required: true, unique: true, index: true },
    items: { type: [CartItemSchema], default: [] },
    subtotal: { type: Number, default: 0 },
    totalItems: { type: Number, default: 0 },
    updatedAt: { type: String, required: true },
  },
  { timestamps: true }
);

export const CartModel =
  mongoose.models.Cart || mongoose.model<Cart>("Cart", CartSchema);
