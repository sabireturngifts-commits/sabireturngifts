import mongoose, { Schema } from "mongoose";
import type { Testimonial } from "../types/catalog.js";

const TestimonialSchema = new Schema<Testimonial>(
  {
    id: { type: String, required: true, unique: true },
    author: { type: String, required: true },
    city: { type: String, required: true },
    occasion: { type: String, required: true },
    quote: { type: String, required: true },
    rating: { type: Number, default: 5 },
    avatarUrl: { type: String },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export const TestimonialModel =
  mongoose.models.Testimonial ||
  mongoose.model<Testimonial>("Testimonial", TestimonialSchema);
