import mongoose, { Schema } from "mongoose";
import type { VideoReel } from "../types/catalog.js";

const VideoReelSchema = new Schema<VideoReel>(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    thumbnailUrl: { type: String },
    videoUrl: { type: String },
    instagramUrl: { type: String },
    linkedProductSlug: { type: String },
    linkedCategorySlug: { type: String },
    displayOrder: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true },
    createdAt: { type: String, required: true },
  },
  { timestamps: true }
);

export const VideoReelModel =
  mongoose.models.VideoReel || mongoose.model<VideoReel>("VideoReel", VideoReelSchema);
