import mongoose, { Schema } from "mongoose";
import type { PhotocoverCategory, PhotocoverProduct } from "../types/catalog.js";

const PhotocoverCategorySchema = new Schema<PhotocoverCategory>(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    tagline: { type: String, default: "" },
    description: { type: String, default: "" },
    imageUrl: { type: String },
    displayOrder: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true },
    createdAt: { type: String, required: true },
  },
  { timestamps: true }
);

const PhotocoverProductSchema = new Schema<PhotocoverProduct>(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    sku: { type: String, required: true },
    subcategorySlug: { type: String, required: true, index: true },
    shortDescription: { type: String, default: "" },
    description: { type: String, default: "" },
    price: { type: Number, required: true },
    compareAtPrice: { type: Number },
    unitLabel: { type: String, default: "per piece" },
    minOrderQty: { type: Number, default: 25 },
    badgeText: { type: String },
    imageUrl: { type: String },
    secondaryImageUrl: { type: String },
    images: { type: [String], default: [] },
    stockQty: { type: Number, default: 250 },
    inStock: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true },
    createdAt: { type: String, required: true },
  },
  { timestamps: true }
);

export const PhotocoverCategoryModel =
  mongoose.models.PhotocoverCategory ||
  mongoose.model<PhotocoverCategory>("PhotocoverCategory", PhotocoverCategorySchema);

export const PhotocoverProductModel =
  mongoose.models.PhotocoverProduct ||
  mongoose.model<PhotocoverProduct>("PhotocoverProduct", PhotocoverProductSchema);
