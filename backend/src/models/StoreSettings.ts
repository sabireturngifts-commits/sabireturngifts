import mongoose, { Schema } from "mongoose";

export interface TrustHighlightItem {
  value: string;
  label: string;
}

export interface StoreSettingsDoc {
  id: string;
  memberDiscountPercent: number;
  trustHighlights?: TrustHighlightItem[];
  updatedAt: string;
}

const TrustHighlightSchema = new Schema<TrustHighlightItem>(
  {
    value: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const StoreSettingsSchema = new Schema<StoreSettingsDoc>(
  {
    id: { type: String, required: true, unique: true, default: "default" },
    memberDiscountPercent: { type: Number, required: true, default: 5 },
    trustHighlights: { type: [TrustHighlightSchema], default: undefined },
    updatedAt: { type: String, required: true },
  },
  { timestamps: true }
);

export const StoreSettingsModel =
  mongoose.models.StoreSettings ||
  mongoose.model<StoreSettingsDoc>("StoreSettings", StoreSettingsSchema);
