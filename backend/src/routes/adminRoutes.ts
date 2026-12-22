import crypto from "node:crypto";
import path from "node:path";
import { Router } from "express";
import multer from "multer";
import { issueAdminToken, requireAdminAuth } from "../middleware/adminAuth.js";
import {
  createComboPreset,
  deleteComboPreset,
  getAllCombosAdmin,
  updateComboPreset,
} from "../services/comboService.js";
import {
  getAllCustomersAdmin,
  updateCustomerOrderStatusAdmin,
} from "../services/customerActivityService.js";
import { saveUploadedImageAsWebp } from "../services/mediaService.js";
import {
  createPhotocoverCategory,
  createPhotocoverProduct,
  deletePhotocoverCategory,
  deletePhotocoverProduct,
  getAllPhotocoverAdmin,
  reorderPhotocoverCategories,
  reorderPhotocoverProducts,
  updatePhotocoverCategory,
  updatePhotocoverProduct,
} from "../services/photocoverService.js";
import {
  getStoreSettings,
  updateStoreSettings,
} from "../services/storeSettingsService.js";
import {
  addSubcategoryToCategory,
  bulkImportProducts,
  bulkUpdateInventoryBySku,
  createAnnouncement,
  createBanner,
  createMainCategory,
  createProduct,
  createTestimonial,
  createVideoReel,
  deleteAnnouncement,
  deleteBanner,
  deleteMainCategory,
  deleteProduct,
  deleteSubcategoryFromCategory,
  deleteTestimonial,
  deleteVideoReel,
  ensureUploadsDir,
  getAdminOverview,
  getAllAnnouncementsAdmin,
  getAllBannersAdmin,
  getAllInquiries,
  getAllNewsletterSubscribers,
  getAllTestimonialsAdmin,
  getAllVideosAdmin,
  reorderCategories,
  reorderProducts,
  updateAnnouncement,
  updateBanner,
  updateCategoryDetails,
  updateInquiryStatus,
  updateInventoryBySku,
  updateProduct,
  updateSubcategoryInCategory,
  updateTestimonial,
  updateVideoReel,
  uploadsDir,
} from "../services/adminService.js";

ensureUploadsDir();

const videoStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureUploadsDir();
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || ".mp4";
    const base = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 32);
    cb(null, `${base || "gift"}-${crypto.randomBytes(4).toString("hex")}${ext}`);
  },
});

const SUPPORTED_IMAGE_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".bmp",
  ".tif",
  ".tiff",
  ".avif",
  ".svg",
  ".heic",
  ".heif",
  ".jfif",
  ".ico",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isImageMime = file.mimetype.toLowerCase().startsWith("image/");
    if (!isImageMime && !SUPPORTED_IMAGE_EXTENSIONS.has(ext)) {
      cb(new Error("Please upload a valid image file (automatically converted to WebP)."));
      return;
    }
    cb(null, true);
  },
});

const uploadVideo = multer({
  storage: videoStorage,
  limits: { fileSize: 30 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [".mp4", ".webm", ".mov"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) {
      cb(new Error("Only MP4, WEBM, and MOV videos are supported."));
      return;
    }
    cb(null, true);
  },
});

export const adminRoutes = Router();

adminRoutes.post("/admin/login", (req, res) => {
  const email = String(req.body?.email ?? "");
  const password = String(req.body?.password ?? "");
  const token = issueAdminToken(email, password);
  if (!token) {
    res.status(401).json({ error: "Invalid administrator email or password." });
    return;
  }
  res.json({ token, email });
});

adminRoutes.use("/admin", requireAdminAuth);

adminRoutes.get("/admin/overview", async (_req, res) => {
  const overview = await getAdminOverview();
  res.json(overview);
});

adminRoutes.post("/admin/upload", (req, res) => {
  upload.single("image")(req, res, async (multerErr) => {
    if (multerErr) {
      res.status(400).json({
        error: multerErr instanceof Error ? multerErr.message : "Image upload failed.",
      });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: "No image file provided." });
      return;
    }
    try {
      const saved = await saveUploadedImageAsWebp(
        req.file.buffer,
        req.file.originalname
      );
      res.status(201).json(saved);
    } catch (err) {
      res.status(400).json({
        error:
          err instanceof Error
            ? `Could not convert image to WebP: ${err.message}`
            : "Could not convert image to WebP.",
      });
    }
  });
});

adminRoutes.post("/admin/upload-video", uploadVideo.single("video"), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "No video file provided." });
    return;
  }
  res.status(201).json({
    videoUrl: `/uploads/${req.file.filename}`,
    filename: req.file.filename,
    size: req.file.size,
  });
});

adminRoutes.post("/admin/products", async (req, res) => {
  try {
    const product = await createProduct(req.body ?? {});
    res.status(201).json({ product });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Failed to create product" });
  }
});

adminRoutes.patch("/admin/products/:id", async (req, res) => {
  try {
    const product = await updateProduct(req.params.id, req.body ?? {});
    res.json({ product });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Failed to update product" });
  }
});

adminRoutes.delete("/admin/products/:id", async (req, res) => {
  try {
    await deleteProduct(req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Product not found" });
  }
});

adminRoutes.post("/admin/products/bulk", async (req, res) => {
  try {
    const items = req.body?.products;
    const result = await bulkImportProducts(items);
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Bulk import failed" });
  }
});

adminRoutes.post("/admin/categories", async (req, res) => {
  try {
    const category = await createMainCategory(req.body ?? {});
    res.status(201).json({ category });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Could not create category" });
  }
});

adminRoutes.delete("/admin/categories/:slug", async (req, res) => {
  try {
    await deleteMainCategory(req.params.slug);
    res.json({ deleted: true });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Category not found" });
  }
});

adminRoutes.post("/admin/categories/:slug/subcategories", async (req, res) => {
  try {
    const category = await addSubcategoryToCategory(
      req.params.slug,
      String(req.body?.name ?? ""),
      req.body?.parentSubSlug ? String(req.body.parentSubSlug) : undefined
    );
    res.status(201).json({ category });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Could not add sub-category" });
  }
});

adminRoutes.patch("/admin/categories/:slug/subcategories/:subSlug", async (req, res) => {
  try {
    const category = await updateSubcategoryInCategory(
      req.params.slug,
      req.params.subSlug,
      String(req.body?.name ?? "")
    );
    res.json({ category });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Could not update sub-category" });
  }
});

adminRoutes.delete("/admin/categories/:slug/subcategories/:subSlug", async (req, res) => {
  try {
    const category = await deleteSubcategoryFromCategory(req.params.slug, req.params.subSlug);
    res.json({ category });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Sub-category not found" });
  }
});

adminRoutes.get("/admin/inquiries", async (_req, res) => {
  const inquiries = await getAllInquiries();
  res.json({ inquiries });
});

adminRoutes.patch("/admin/inquiries/:id", async (req, res) => {
  try {
    const status = req.body?.status;
    if (!["received", "quoted", "confirmed", "completed"].includes(status)) {
      res.status(400).json({ error: "Invalid inquiry status." });
      return;
    }
    const inquiry = await updateInquiryStatus(req.params.id, status);
    res.json({ inquiry });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Inquiry not found" });
  }
});

adminRoutes.get("/admin/newsletter", async (_req, res) => {
  const subscribers = await getAllNewsletterSubscribers();
  res.json({ subscribers });
});

adminRoutes.get("/admin/banners", async (_req, res) => {
  const banners = await getAllBannersAdmin();
  res.json({ banners });
});

adminRoutes.post("/admin/banners", async (req, res) => {
  try {
    const banner = await createBanner(req.body ?? {});
    res.status(201).json({ banner });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Failed to create banner" });
  }
});

adminRoutes.patch("/admin/banners/:id", async (req, res) => {
  try {
    const banner = await updateBanner(req.params.id, req.body ?? {});
    res.json({ banner });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Banner not found" });
  }
});

adminRoutes.delete("/admin/banners/:id", async (req, res) => {
  try {
    await deleteBanner(req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Banner not found" });
  }
});

adminRoutes.get("/admin/announcements", async (_req, res) => {
  const announcements = await getAllAnnouncementsAdmin();
  res.json({ announcements });
});

adminRoutes.post("/admin/announcements", async (req, res) => {
  try {
    const announcement = await createAnnouncement(req.body ?? {});
    res.status(201).json({ announcement });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to create announcement",
    });
  }
});

adminRoutes.patch("/admin/announcements/:id", async (req, res) => {
  try {
    const announcement = await updateAnnouncement(req.params.id, req.body ?? {});
    res.json({ announcement });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "Announcement not found",
    });
  }
});

adminRoutes.delete("/admin/announcements/:id", async (req, res) => {
  try {
    await deleteAnnouncement(req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "Announcement not found",
    });
  }
});

adminRoutes.patch("/admin/categories/:slug", async (req, res) => {
  try {
    const category = await updateCategoryDetails(req.params.slug, req.body ?? {});
    res.json({ category });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Category not found" });
  }
});

adminRoutes.get("/admin/videos", async (_req, res) => {
  const videos = await getAllVideosAdmin();
  res.json({ videos });
});

adminRoutes.post("/admin/videos", async (req, res) => {
  try {
    const video = await createVideoReel(req.body ?? {});
    res.status(201).json({ video });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Failed to create video reel" });
  }
});

adminRoutes.patch("/admin/videos/:id", async (req, res) => {
  try {
    const video = await updateVideoReel(req.params.id, req.body ?? {});
    res.json({ video });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Video reel not found" });
  }
});

adminRoutes.delete("/admin/videos/:id", async (req, res) => {
  try {
    await deleteVideoReel(req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Video reel not found" });
  }
});

adminRoutes.get("/admin/testimonials", async (_req, res) => {
  const testimonials = await getAllTestimonialsAdmin();
  res.json({ testimonials });
});

adminRoutes.post("/admin/testimonials", async (req, res) => {
  try {
    const testimonial = await createTestimonial(req.body ?? {});
    res.status(201).json({ testimonial });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to create testimonial",
    });
  }
});

adminRoutes.patch("/admin/testimonials/:id", async (req, res) => {
  try {
    const testimonial = await updateTestimonial(req.params.id, req.body ?? {});
    res.json({ testimonial });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "Testimonial not found",
    });
  }
});

adminRoutes.delete("/admin/testimonials/:id", async (req, res) => {
  try {
    await deleteTestimonial(req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "Testimonial not found",
    });
  }
});

adminRoutes.patch("/admin/inventory/:sku", async (req, res) => {
  try {
    const product = await updateInventoryBySku(req.params.sku, req.body ?? {});
    res.json({ product });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "SKU not found",
    });
  }
});

adminRoutes.post("/admin/inventory/bulk", async (req, res) => {
  try {
    const rows = Array.isArray(req.body?.items) ? req.body.items : [];
    const result = await bulkUpdateInventoryBySku(rows);
    res.json(result);
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Bulk inventory update failed",
    });
  }
});

adminRoutes.post("/admin/categories/reorder", async (req, res) => {
  try {
    const orderedSlugs = Array.isArray(req.body?.orderedSlugs)
      ? req.body.orderedSlugs.map(String)
      : [];
    const categories = await reorderCategories(orderedSlugs);
    res.json({ categories });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to reorder categories",
    });
  }
});

adminRoutes.post("/admin/products/reorder", async (req, res) => {
  try {
    const orderedIds = Array.isArray(req.body?.orderedIds)
      ? req.body.orderedIds.map(String)
      : [];
    const products = await reorderProducts(orderedIds);
    res.json({ products });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to reorder products",
    });
  }
});

adminRoutes.get("/admin/customers", async (_req, res) => {
  try {
    const result = await getAllCustomersAdmin();
    res.json(result);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "Failed to load customers",
    });
  }
});

adminRoutes.patch("/admin/customers/:customerId/orders/:orderId", async (req, res) => {
  try {
    const status = String(req.body?.status ?? "received") as
      | "received"
      | "quoted"
      | "confirmed"
      | "completed";
    const customer = await updateCustomerOrderStatusAdmin(
      req.params.customerId,
      req.params.orderId,
      status
    );
    res.json({ customer });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to update order status",
    });
  }
});

adminRoutes.get("/admin/settings", async (_req, res) => {
  const settings = await getStoreSettings();
  res.json({ settings });
});

adminRoutes.patch("/admin/settings", async (req, res) => {
  try {
    const settings = await updateStoreSettings(req.body ?? {});
    res.json({ settings });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to update store settings",
    });
  }
});

adminRoutes.get("/admin/combos", async (_req, res) => {
  const combos = await getAllCombosAdmin();
  res.json({ combos });
});

adminRoutes.post("/admin/combos", async (req, res) => {
  try {
    const combo = await createComboPreset(req.body ?? {});
    res.status(201).json({ combo });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to create combo set",
    });
  }
});

adminRoutes.patch("/admin/combos/:id", async (req, res) => {
  try {
    const combo = await updateComboPreset(req.params.id, req.body ?? {});
    res.json({ combo });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "Combo set not found",
    });
  }
});

adminRoutes.delete("/admin/combos/:id", async (req, res) => {
  try {
    await deleteComboPreset(req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "Combo set not found",
    });
  }
});

// --- Choco Photocover Flagship CRUD Routes ---

adminRoutes.get("/admin/photocover", async (_req, res) => {
  const data = await getAllPhotocoverAdmin();
  res.json(data);
});

adminRoutes.post("/admin/photocover/categories", async (req, res) => {
  try {
    const category = await createPhotocoverCategory(req.body ?? {});
    res.status(201).json({ category });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to create photocover sub-category",
    });
  }
});

adminRoutes.patch("/admin/photocover/categories/:id", async (req, res) => {
  try {
    const category = await updatePhotocoverCategory(req.params.id, req.body ?? {});
    res.json({ category });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to update photocover sub-category",
    });
  }
});

adminRoutes.delete("/admin/photocover/categories/:id", async (req, res) => {
  try {
    await deletePhotocoverCategory(req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "Photocover sub-category not found",
    });
  }
});

adminRoutes.post("/admin/photocover/categories/reorder", async (req, res) => {
  try {
    const orderedIds = Array.isArray(req.body?.orderedIds)
      ? req.body.orderedIds.map(String)
      : [];
    const categories = await reorderPhotocoverCategories(orderedIds);
    res.json({ categories });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to reorder photocover sub-categories",
    });
  }
});

adminRoutes.post("/admin/photocover/products", async (req, res) => {
  try {
    const product = await createPhotocoverProduct(req.body ?? {});
    res.status(201).json({ product });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to create photocover product",
    });
  }
});

adminRoutes.patch("/admin/photocover/products/:id", async (req, res) => {
  try {
    const product = await updatePhotocoverProduct(req.params.id, req.body ?? {});
    res.json({ product });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to update photocover product",
    });
  }
});

adminRoutes.delete("/admin/photocover/products/:id", async (req, res) => {
  try {
    await deletePhotocoverProduct(req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "Photocover product not found",
    });
  }
});

adminRoutes.post("/admin/photocover/products/reorder", async (req, res) => {
  try {
    const orderedIds = Array.isArray(req.body?.orderedIds)
      ? req.body.orderedIds.map(String)
      : [];
    const products = await reorderPhotocoverProducts(orderedIds);
    res.json({ products });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to reorder photocover products",
    });
  }
});
