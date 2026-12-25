import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Request, Response } from "express";
import mongoose from "mongoose";
import sharp from "sharp";
import { getDatabaseStatus } from "../config/database.js";
import { MediaAssetModel } from "../models/MediaAsset.js";
import { ensureUploadsDir, uploadsDir } from "./adminService.js";

const VIDEO_BUCKET_NAME = "video_assets";

export function getMediaContentType(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  if (ext === ".mp4") return "video/mp4";
  if (ext === ".webm") return "video/webm";
  if (ext === ".mov") return "video/quicktime";
  if (ext === ".webp") return "image/webp";
  if (ext === ".png") return "image/png";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  return "application/octet-stream";
}

function isVideoFilename(filename: string): boolean {
  const ext = path.extname(filename).toLowerCase();
  return ext === ".mp4" || ext === ".webm" || ext === ".mov";
}

function getVideoBucket(): mongoose.mongo.GridFSBucket | null {
  const db = mongoose.connection.db;
  if (!getDatabaseStatus().connected || !db) return null;
  return new mongoose.mongo.GridFSBucket(db, { bucketName: VIDEO_BUCKET_NAME });
}

export async function persistUploadedVideoToMongo(
  diskPath: string,
  filename: string
): Promise<"mongodb" | "disk"> {
  const bucket = getVideoBucket();
  if (!bucket || !fs.existsSync(diskPath)) return "disk";

  const contentType = getMediaContentType(filename);
  await new Promise<void>((resolve, reject) => {
    const uploadStream = bucket.openUploadStream(filename, {
      metadata: { contentType, uploadedAt: new Date().toISOString() },
    });
    fs.createReadStream(diskPath)
      .on("error", reject)
      .pipe(uploadStream)
      .on("error", reject)
      .on("finish", () => resolve());
  });
  return "mongodb";
}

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

/**
 * Streams an image or video from disk or MongoDB (GridFS for videos) with full
 * HTTP `Range` (`206 Partial Content`) support so Safari, Chrome, Android, and
 * iOS play and seek uploaded MP4/WEBM reels smoothly even after server restarts.
 */
export async function serveStoredMediaAsset(
  rawFilename: string,
  req: Request,
  res: Response
): Promise<boolean> {
  const safeName = path.basename(rawFilename);
  if (!safeName || safeName !== rawFilename || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
    return false;
  }

  const setCommonHeaders = (contentType: string) => {
    res.setHeader("Content-Type", contentType);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Security-Policy", "default-src 'none'; img-src 'self'; media-src 'self'");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader("Accept-Ranges", "bytes");
  };

  if (isVideoFilename(safeName)) {
    const contentType = getMediaContentType(safeName);
    const diskPath = path.join(uploadsDir, safeName);

    // 1. Fast disk streaming with Range support
    if (fs.existsSync(diskPath)) {
      const stat = fs.statSync(diskPath);
      const total = stat.size;
      const range = req.headers.range;
      setCommonHeaders(contentType);

      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (!match) {
          res.status(416).setHeader("Content-Range", `bytes */${total}`).end();
          return true;
        }
        const start = match[1] ? Number(match[1]) : 0;
        const end = match[2] ? Math.min(total - 1, Number(match[2])) : total - 1;
        if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
          res.status(416).setHeader("Content-Range", `bytes */${total}`).end();
          return true;
        }
        res.status(206);
        res.setHeader("Content-Range", `bytes ${start}-${end}/${total}`);
        res.setHeader("Content-Length", String(end - start + 1));
        fs.createReadStream(diskPath, { start, end }).pipe(res);
      } else {
        res.status(200);
        res.setHeader("Content-Length", String(total));
        fs.createReadStream(diskPath).pipe(res);
      }
      return true;
    }

    // 2. Fallback to persistent MongoDB GridFS video bucket
    const bucket = getVideoBucket();
    if (!bucket) return false;
    const files = await bucket.find({ filename: safeName }).limit(1).toArray();
    const file = files[0];
    if (!file) return false;

    const total = file.length;
    const mime =
      ((file.metadata as { contentType?: string } | undefined)?.contentType) ||
      contentType;
    setCommonHeaders(mime);

    const range = req.headers.range;
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match) {
        res.status(416).setHeader("Content-Range", `bytes */${total}`).end();
        return true;
      }
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(total - 1, Number(match[2])) : total - 1;
      if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
        res.status(416).setHeader("Content-Range", `bytes */${total}`).end();
        return true;
      }
      res.status(206);
      res.setHeader("Content-Range", `bytes ${start}-${end}/${total}`);
      res.setHeader("Content-Length", String(end - start + 1));
      bucket
        .openDownloadStreamByName(safeName, { start, end: end + 1 })
        .on("error", () => {
          if (!res.headersSent) res.status(404).end();
          else res.end();
        })
        .pipe(res);
    } else {
      res.status(200);
      res.setHeader("Content-Length", String(total));
      bucket
        .openDownloadStreamByName(safeName)
        .on("error", () => {
          if (!res.headersSent) res.status(404).end();
          else res.end();
        })
        .pipe(res);
    }
    return true;
  }

  // Image asset path (WebP stored in MediaAssetModel / disk cache)
  const asset = await findStoredMediaAsset(safeName);
  if (!asset) return false;
  setCommonHeaders(asset.contentType);
  res.status(200).send(asset.data);
  return true;
}
