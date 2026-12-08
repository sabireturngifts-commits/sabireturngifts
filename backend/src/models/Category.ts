import mongoose, { Schema } from "mongoose";
import type { MainCategory } from "../types/catalog.js";

const SubCategorySchema = new Schema(
  {
    slug: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String },
    children: { type: [Schema.Types.Mixed], default: undefined },
  },
  { _id: false }
);

const CategorySchema = new Schema<MainCategory>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    tagline: { type: String, required: true },
    description: { type: String, required: true },
    iconKey: { type: String, required: true },
    imageUrl: { type: String },
    featured: { type: Boolean, default: false },
    displayOrder: { type: Number, required: true },
    subcategories: { type: [SubCategorySchema], default: [] },
  },
  { timestamps: true }
);

export const CategoryModel =
  mongoose.models.Category || mongoose.model<MainCategory>("Category", CategorySchema);
