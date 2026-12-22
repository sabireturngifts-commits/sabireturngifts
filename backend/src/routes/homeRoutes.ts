import { Router } from "express";
import { storeInfo } from "../data/storeInfo.js";
import {
  getActiveAnnouncements,
  getActiveBanners,
  getActiveVideos,
  getHomePayload,
} from "../services/catalogService.js";
import { getPhotocoverPublicPayload } from "../services/photocoverService.js";

export const homeRoutes = Router();

homeRoutes.get("/home", async (_req, res) => {
  try {
    const payload = await getHomePayload();
    res.json(payload);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : "Failed to load home data" });
  }
});

homeRoutes.get("/store/info", (_req, res) => {
  res.json(storeInfo);
});

homeRoutes.get("/banners", async (_req, res) => {
  res.json({ banners: await getActiveBanners() });
});

homeRoutes.get("/announcements", async (_req, res) => {
  res.json({ announcements: await getActiveAnnouncements() });
});

homeRoutes.get("/videos", async (_req, res) => {
  res.json({ videos: await getActiveVideos() });
});

homeRoutes.get("/photocover", async (_req, res) => {
  res.json(await getPhotocoverPublicPayload());
});
