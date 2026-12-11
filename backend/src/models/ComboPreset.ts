import mongoose, { Schema } from "mongoose";
import type { ComboElementItem, ComboPreset } from "../types/catalog.js";

const ComboElementSchema = new Schema<ComboElementItem>(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, default: 25 },
    imageUrl: { type: String },
    description: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const ComboPresetSchema = new Schema<ComboPreset>(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    subtitle: { type: String },
    badgeText: { type: String },
    minBoxQty: { type: Number, default: 25 },
    displayOrder: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true },
    elements: { type: [ComboElementSchema], default: [] },
    createdAt: { type: String, required: true },
  },
  { timestamps: true }
);

export const ComboPresetModel =
  mongoose.models.ComboPreset ||
  mongoose.model<ComboPreset>("ComboPreset", ComboPresetSchema);
