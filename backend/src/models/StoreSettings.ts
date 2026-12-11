import mongoose, { Schema } from "mongoose";

export interface StoreSettingsDoc {
  id: string;
  memberDiscountPercent: number;
  updatedAt: string;
}

const StoreSettingsSchema = new Schema<StoreSettingsDoc>(
  {
    id: { type: String, required: true, unique: true, default: "default" },
    memberDiscountPercent: { type: Number, required: true, default: 5 },
    updatedAt: { type: String, required: true },
  },
  { timestamps: true }
);

export const StoreSettingsModel =
  mongoose.models.StoreSettings ||
  mongoose.model<StoreSettingsDoc>("StoreSettings", StoreSettingsSchema);
