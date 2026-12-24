import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import { getDatabaseStatus } from "./config/database.js";
import { env } from "./config/env.js";
import {
  createRateLimiter,
  sanitizeRequestBody,
  securityHeaders,
} from "./middleware/security.js";
import { adminRoutes } from "./routes/adminRoutes.js";
import { authRoutes } from "./routes/authRoutes.js";
import { cartRoutes } from "./routes/cartRoutes.js";
import { categoryRoutes } from "./routes/categoryRoutes.js";
import { homeRoutes } from "./routes/homeRoutes.js";
import { inquiryRoutes } from "./routes/inquiryRoutes.js";
import { productRoutes } from "./routes/productRoutes.js";
import { ensureUploadsDir, uploadsDir } from "./services/adminService.js";
import { getAllCategories, queryProducts } from "./services/catalogService.js";
import { findStoredMediaAsset } from "./services/mediaService.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDistDir = path.resolve(__dirname, "../../frontend/dist");
const frontendPublicDir = path.resolve(__dirname, "../../frontend/public");
const frontendIndexHtml = path.join(frontendDistDir, "index.html");

export function createApp() {
  const app = express();
  const isProd = env.nodeEnv === "production";

  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(securityHeaders(isProd));

  const authRateLimit = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 25,
    message: "Too many sign-in attempts. Please wait a few minutes and try again.",
  });
  const inquiryRateLimit = createRateLimiter({
    windowMs: 10 * 60 * 1000,
    max: 30,
    message: "Too many submissions in a short time. Please try again shortly.",
  });
  const apiRateLimit = createRateLimiter({
    windowMs: 60 * 1000,
    max: 240,
    message: "Too many requests. Please slow down briefly.",
  });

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
  app.use(express.json({ limit: "2mb" }));
  app.use(sanitizeRequestBody);
  ensureUploadsDir();
  app.use(
    "/uploads",
    express.static(uploadsDir, {
      maxAge: "365d",
      immutable: true,
      dotfiles: "deny",
      setHeaders: (res) => {
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Content-Security-Policy", "default-src 'none'; img-src 'self'");
        res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      },
    })
  );
  app.get("/uploads/:filename", async (req, res) => {
    const asset = await findStoredMediaAsset(req.params.filename);
    if (!asset) {
      res.status(404).json({ error: "Media file not found" });
      return;
    }
    res.setHeader("Content-Type", asset.contentType);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Security-Policy", "default-src 'none'; img-src 'self'");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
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

  app.use(env.apiPrefix, apiRateLimit);
  app.use(
    [
      `${env.apiPrefix}/admin/login`,
      `${env.apiPrefix}/auth/login`,
      `${env.apiPrefix}/auth/register`,
      `${env.apiPrefix}/auth/google`,
    ],
    authRateLimit
  );
  app.use(
    [
      `${env.apiPrefix}/inquiries`,
      `${env.apiPrefix}/orders/checkout`,
      `${env.apiPrefix}/orders/combo`,
      `${env.apiPrefix}/orders/whatsapp`,
      `${env.apiPrefix}/newsletter`,
    ],
    inquiryRateLimit
  );

  app.use(env.apiPrefix, homeRoutes);
  app.use(env.apiPrefix, authRoutes);
  app.use(env.apiPrefix, categoryRoutes);
  app.use(env.apiPrefix, productRoutes);
  app.use(env.apiPrefix, cartRoutes);
  app.use(env.apiPrefix, inquiryRoutes);
  app.use(env.apiPrefix, adminRoutes);

  // Dynamic XML sitemap for SEO discovery of live categories and products
  app.get("/sitemap.xml", async (_req, res) => {
    try {
      const siteUrl = "https://sabireturngifts.com";
      const [categories, products] = await Promise.all([
        getAllCategories(),
        queryProducts({}),
      ]);
      const staticPaths = [
        { loc: "/", changefreq: "daily", priority: "1.0" },
        { loc: "/category/all", changefreq: "daily", priority: "0.9" },
        { loc: "/build-a-combo", changefreq: "weekly", priority: "0.8" },
        { loc: "/about", changefreq: "monthly", priority: "0.6" },
        { loc: "/support", changefreq: "monthly", priority: "0.6" },
      ];
      const escapeXml = (s: string) =>
        s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
      const urls = [
        ...staticPaths.map(
          (u) =>
            `<url><loc>${siteUrl}${u.loc}</loc><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`
        ),
        ...categories.map(
          (c) =>
            `<url><loc>${siteUrl}/category/${escapeXml(encodeURIComponent(c.slug))}</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>`
        ),
        ...products.map(
          (p) =>
            `<url><loc>${siteUrl}/products/${escapeXml(encodeURIComponent(p.slug))}</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>`
        ),
      ].join("");
      res.setHeader("Content-Type", "application/xml; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=3600");
      res.send(
        `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`
      );
    } catch {
      res.status(500).end();
    }
  });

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

  // Global error handler — never expose internal stack traces to clients
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      if (isProd) {
        console.error("[API Error]", err instanceof Error ? err.message : "Unknown error");
      } else {
        console.error("[API Error]", err);
      }
      if (res.headersSent) return;
      res.status(500).json({ error: "An unexpected server error occurred." });
    }
  );

  return app;
}
