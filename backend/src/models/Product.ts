import mongoose, { Schema } from "mongoose";
import type { Product } from "../types/catalog.js";

const ProductSchema = new Schema<Product>(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    sku: { type: String, required: true, unique: true },
    categorySlug: { type: String, required: true, index: true },
    subcategorySlug: { type: String, required: true, index: true },
    occasionSlugs: { type: [String], default: [], index: true },
    shortDescription: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    compareAtPrice: { type: Number },
    unitLabel: { type: String, required: true },
    minOrderQty: { type: Number, required: true, default: 1 },
    customisable: { type: Boolean, default: true },
    customisationOptions: { type: [String], default: [] },
    bestseller: { type: Boolean, default: false },
    featured: { type: Boolean, default: true },
    rating: { type: Number, default: 4.8 },
    reviewCount: { type: Number, default: 0 },
    dispatchDays: { type: String, required: true },
    imageUrl: { type: String },
    secondaryImageUrl: { type: String },
    images: { type: [String], default: [] },
    visualType: { type: String, required: true },
    badgeText: { type: String },
    highlights: { type: [String], default: [] },
    wholesaleSlabs: { type: [Schema.Types.Mixed], default: [] },
    stockQty: { type: Number, default: 250 },
    displayOrder: { type: Number, default: 100 },
    inStock: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ProductModel =
  mongoose.models.Product || mongoose.model<Product>("Product", ProductSchema);
