import mongoose, { Schema } from "mongoose";
import type { BulkInquiryRecord } from "../types/catalog.js";

const InquirySchema = new Schema<BulkInquiryRecord>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String },
    occasion: { type: String, required: true },
    categoryInterest: { type: String, required: true },
    estimatedQuantity: { type: Number, required: true },
    eventDate: { type: String },
    budgetPerGift: { type: String },
    notes: { type: String },
    status: {
      type: String,
      enum: ["received", "quoted", "confirmed", "completed"],
      default: "received",
    },
    createdAt: { type: String, required: true },
  },
  { timestamps: true }
);

export const InquiryModel =
  mongoose.models.Inquiry || mongoose.model<BulkInquiryRecord>("Inquiry", InquirySchema);

const NewsletterSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    subscribedAt: { type: String, required: true },
  },
  { timestamps: true }
);

export const NewsletterModel =
  mongoose.models.Newsletter || mongoose.model("Newsletter", NewsletterSchema);
