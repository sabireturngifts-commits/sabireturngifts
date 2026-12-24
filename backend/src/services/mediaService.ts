import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { getDatabaseStatus } from "../config/database.js";
import { MediaAssetModel } from "../models/MediaAsset.js";
import { ensureUploadsDir, uploadsDir } from "./adminService.js";

const MAX_DIMENSION_PX = 1920;
const WEBP_QUALITY = 82;

export interface SavedWebpMediaResult {
  filename: string;
  imageUrl: string;
  size: number;
  originalSize: number;
  format: "webp";
  width: number;
  height: number;
  savedPercent: number;
  storedIn: "mongodb" | "disk";
}

function buildWebpFilename(originalName: string): string {
  const ext = path.extname(originalName);
  const base = path
    .basename(originalName, ext)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);

  return `${base || "gift"}-${crypto.randomBytes(4).toString("hex")}.webp`;
}

export async function convertImageBufferToWebp(inputBuffer: Buffer) {
  const metadata = await sharp(inputBuffer, {
    animated: true,
    failOn: "none",
  }).metadata();

  const pipeline = sharp(inputBuffer, {
    animated: true,
    failOn: "none",
  })
    .rotate()
    .resize({
      width: MAX_DIMENSION_PX,
      height: MAX_DIMENSION_PX,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({
      quality: WEBP_QUALITY,
      effort: 4,
    });

  const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });

  return {
    webpBuffer: data,
    width: info.width ?? metadata.width ?? 0,
    height: info.height ?? metadata.height ?? 0,
    originalFormat: metadata.format ?? "unknown",
  };
}

export async function saveUploadedImageAsWebp(
  inputBuffer: Buffer,
  originalName: string
): Promise<SavedWebpMediaResult> {
  const { webpBuffer, width, height, originalFormat } =
    await convertImageBufferToWebp(inputBuffer);

  const filename = buildWebpFilename(originalName);
  ensureUploadsDir();
  fs.writeFileSync(path.join(uploadsDir, filename), webpBuffer);

  let storedIn: "mongodb" | "disk" = "disk";
  if (getDatabaseStatus().connected) {
    await MediaAssetModel.create({
      filename,
      contentType: "image/webp",
      data: webpBuffer,
      size: webpBuffer.length,
      originalSize: inputBuffer.length,
      originalFormat,
      width,
      height,
    });
    storedIn = "mongodb";
  }

  const savedPercent =
    inputBuffer.length > 0
      ? Math.max(0, Math.round((1 - webpBuffer.length / inputBuffer.length) * 100))
      : 0;

  return {
    filename,
    imageUrl: `/uploads/${filename}`,
    size: webpBuffer.length,
    originalSize: inputBuffer.length,
    format: "webp",
    width,
    height,
    savedPercent,
    storedIn,
  };
}

export async function findStoredMediaAsset(
  rawFilename: string
): Promise<{ data: Buffer; contentType: string } | null> {
  const safeName = path.basename(rawFilename);
  if (!safeName || safeName !== rawFilename || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
    return null;
  }

  const diskPath = path.join(uploadsDir, safeName);
  if (fs.existsSync(diskPath)) {
    return {
      data: fs.readFileSync(diskPath),
      contentType: safeName.endsWith(".webp") ? "image/webp" : "application/octet-stream",
    };
  }

  if (!getDatabaseStatus().connected) {
    return null;
  }

  const doc = await MediaAssetModel.findOne({ filename: safeName }).lean<{
    data: Buffer | { buffer: Buffer };
    contentType?: string;
  } | null>();

  if (!doc || !doc.data) {
    return null;
  }

  const buffer = Buffer.isBuffer(doc.data)
    ? doc.data
    : Buffer.from((doc.data as { buffer: Uint8Array }).buffer ?? doc.data);

  // Warm disk cache so subsequent requests serve directly from disk
  try {
    ensureUploadsDir();
    fs.writeFileSync(diskPath, buffer);
  } catch {
    // Non-fatal if filesystem is read-only
  }

  return {
    data: buffer,
    contentType: doc.contentType || "image/webp",
  };
}
