import mongoose, { Schema } from "mongoose";

export interface MediaAsset {
  filename: string;
  contentType: string;
  data: Buffer;
  size: number;
  originalSize: number;
  originalFormat: string;
  width: number;
  height: number;
  createdAt: Date;
}

const MediaAssetSchema = new Schema<MediaAsset>(
  {
    filename: { type: String, required: true, unique: true, index: true },
    contentType: { type: String, required: true, default: "image/webp" },
    data: { type: Buffer, required: true },
    size: { type: Number, required: true },
    originalSize: { type: Number, required: true },
    originalFormat: { type: String, default: "unknown" },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

export const MediaAssetModel =
  mongoose.models.MediaAsset ||
  mongoose.model<MediaAsset>("MediaAsset", MediaAssetSchema);
