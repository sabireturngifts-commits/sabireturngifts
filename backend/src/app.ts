import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import { getDatabaseStatus } from "./config/database.js";
import { env } from "./config/env.js";
import { adminRoutes } from "./routes/adminRoutes.js";
import { authRoutes } from "./routes/authRoutes.js";
import { cartRoutes } from "./routes/cartRoutes.js";
import { categoryRoutes } from "./routes/categoryRoutes.js";
import { homeRoutes } from "./routes/homeRoutes.js";
import { inquiryRoutes } from "./routes/inquiryRoutes.js";
import { productRoutes } from "./routes/productRoutes.js";
import { ensureUploadsDir, uploadsDir } from "./services/adminService.js";
import { findStoredMediaAsset } from "./services/mediaService.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDistDir = path.resolve(__dirname, "../../frontend/dist");
const frontendPublicDir = path.resolve(__dirname, "../../frontend/public");
const frontendIndexHtml = path.join(frontendDistDir, "index.html");

export function createApp() {
  const app = express();

  const allowedOrigins = env.corsOrigin
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const isOriginAllowed = (origin: string): boolean => {
    if (env.corsOrigin.trim() === "*") return true;
    if (origin === "http://localhost:5173" || origin.startsWith("http://localhost:")) return true;
    // Allow official custom storefront domains, Cloudflare (*.pages.dev / *.workers.dev), and Render
    if (/^https:\/\/(www\.)?sabireturngifts\.com$/i.test(origin)) return true;
    if (/^https:\/\/[a-z0-9.-]+\.(pages|workers)\.dev$/i.test(origin)) return true;
    if (/^https:\/\/[a-z0-9.-]+\.onrender\.com$/i.test(origin)) return true;

    return allowedOrigins.some((pattern) => {
      if (pattern === origin) return true;
      if (pattern.includes("*")) {
        const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\\\*/g, ".*");
        return new RegExp(`^${escaped}$`, "i").test(origin);
      }
      return false;
    });
  };

  app.use((req, res, next) => {
    const requestHost = req.get("host");
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        try {
          if (requestHost && new URL(origin).host === requestHost) {
            callback(null, true);
            return;
          }
        } catch {
          // Ignore malformed Origin header
        }
        if (isOriginAllowed(origin)) {
          callback(null, true);
          return;
        }
        // Decline without throwing Error so static assets never return HTTP 500
        callback(null, false);
      },
      credentials: true,
    })(req, res, next);
  });
  app.use(express.json({ limit: "10mb" }));
  ensureUploadsDir();
  app.use(
    "/uploads",
    express.static(uploadsDir, {
      maxAge: "365d",
      immutable: true,
    })
  );
  app.get("/uploads/:filename", async (req, res) => {
    const asset = await findStoredMediaAsset(req.params.filename);
    if (!asset) {
      res.status(404).json({ error: "Media file not found" });
      return;
    }
    res.setHeader("Content-Type", asset.contentType);
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.send(asset.data);
  });

  const statusPayload = () => ({
    status: "ok",
    service: "Sabi Return Gifts API",
    environment: env.nodeEnv,
    database: getDatabaseStatus(),
    endpoints: {
      health: `${env.apiPrefix}/health`,
      home: `${env.apiPrefix}/home`,
      categories: `${env.apiPrefix}/categories`,
      products: `${env.apiPrefix}/products`,
      banners: `${env.apiPrefix}/banners`,
      videos: `${env.apiPrefix}/videos`,
    },
    timestamp: new Date().toISOString(),
  });

  app.use(env.apiPrefix, (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    next();
  });

  app.get(env.apiPrefix, (_req, res) => {
    res.json(statusPayload());
  });

  app.get(`${env.apiPrefix}/health`, (_req, res) => {
    res.json({
      status: "ok",
      service: "sabi-return-gifts-backend",
      environment: env.nodeEnv,
      database: getDatabaseStatus(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use(env.apiPrefix, homeRoutes);
  app.use(env.apiPrefix, authRoutes);
  app.use(env.apiPrefix, categoryRoutes);
  app.use(env.apiPrefix, productRoutes);
  app.use(env.apiPrefix, cartRoutes);
  app.use(env.apiPrefix, inquiryRoutes);
  app.use(env.apiPrefix, adminRoutes);

  app.get(["/favicon.ico", "/favicon.png"], (_req, res) => {
    const iconCandidates = [
      path.join(frontendDistDir, "favicon.png"),
      path.join(frontendPublicDir, "favicon.png"),
    ];
    const iconPath = iconCandidates.find((p) => fs.existsSync(p));
    if (iconPath) {
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.type("image/png").sendFile(iconPath);
      return;
    }
    res.status(204).end();
  });

  // Serve built React Storefront & Admin Dashboard (/admin) when frontend/dist exists
  if (fs.existsSync(frontendIndexHtml)) {
    app.use(express.static(frontendDistDir));
    app.get(/^\/(?!api|uploads).*/, (_req, res) => {
      res.sendFile(frontendIndexHtml);
    });
  } else {
    app.get("/", (_req, res) => {
      res.json(statusPayload());
    });
  }

  return app;
}
