import mongoose, { Schema } from "mongoose";
import type { AnnouncementItem, Banner } from "../types/catalog.js";

const BannerSchema = new Schema<Banner>(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    badgeText: { type: String },
    ctaLabel: { type: String },
    navigationTarget: { type: String, required: true, default: "#catalog" },
    desktopImageUrl: { type: String },
    tabletImageUrl: { type: String },
    mobileImageUrl: { type: String },
    showTextOverlay: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true },
    createdAt: { type: String, required: true },
  },
  { timestamps: true }
);

export const BannerModel =
  mongoose.models.Banner || mongoose.model<Banner>("Banner", BannerSchema);

const AnnouncementSchema = new Schema<AnnouncementItem>(
  {
    id: { type: String, required: true, unique: true },
    text: { type: String, required: true },
    linkTarget: { type: String },
    displayOrder: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const AnnouncementModel =
  mongoose.models.Announcement ||
  mongoose.model<AnnouncementItem>("Announcement", AnnouncementSchema);
