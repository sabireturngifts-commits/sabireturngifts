import crypto from "node:crypto";
import path from "node:path";
import { Router } from "express";
import multer from "multer";
import {
  issueAdminSession,
  requireAdminAuth,
  requireAdminPermission,
  requireAnyAdminPermission,
  requireMasterAdmin,
} from "../middleware/adminAuth.js";
import {
  createAdminEmployee,
  deleteAdminEmployee,
  listAdminEmployees,
  updateAdminEmployee,
} from "../services/adminEmployeeService.js";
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
import {
  persistUploadedVideoToMongo,
  saveUploadedImageAsWebp,
} from "../services/mediaService.js";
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

const param = (value: string | string[]): string =>
  Array.isArray(value) ? (value[0] ?? "") : value;

adminRoutes.post("/admin/login", async (req, res) => {
  try {
    const loginId = String(req.body?.loginId ?? req.body?.email ?? "");
    const password = String(req.body?.password ?? "");
    const session = await issueAdminSession(loginId, password);
    if (!session) {
      res.status(401).json({ error: "Invalid Admin ID or password." });
      return;
    }
    res.json({
      token: session.token,
      email: session.admin.loginId,
      admin: session.admin,
    });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "Could not sign in.",
    });
  }
});

adminRoutes.use("/admin", requireAdminAuth);

adminRoutes.get("/admin/me", (req, res) => {
  res.json({ admin: req.admin });
});

// Master Admin Only — Employee / Sub-Admin Access Management
adminRoutes.get("/admin/employees", requireMasterAdmin, async (_req, res) => {
  try {
    const employees = await listAdminEmployees();
    res.json({ employees });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "Failed to load employees.",
    });
  }
});

adminRoutes.post("/admin/employees", requireMasterAdmin, async (req, res) => {
  try {
    const employee = await createAdminEmployee(
      req.body ?? {},
      req.admin?.loginId || "SUBASH G"
    );
    res.status(201).json({ employee });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to create employee.",
    });
  }
});

adminRoutes.patch("/admin/employees/:id", requireMasterAdmin, async (req, res) => {
  try {
    const employee = await updateAdminEmployee(param(req.params.id), req.body ?? {});
    res.json({ employee });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to update employee.",
    });
  }
});

adminRoutes.delete("/admin/employees/:id", requireMasterAdmin, async (req, res) => {
  try {
    await deleteAdminEmployee(param(req.params.id));
    res.json({ deleted: true });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "Employee not found.",
    });
  }
});

adminRoutes.get("/admin/overview", requireAdminPermission("overview", "read"), async (_req, res) => {
  const overview = await getAdminOverview();
  res.json(overview);
});

adminRoutes.post(
  "/admin/upload",
  requireAnyAdminPermission(
    ["banners", "videos", "products", "categories", "combos", "testimonials"],
    ["write", "edit"]
  ),
  (req, res) => {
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

adminRoutes.post("/admin/upload-video", requireAnyAdminPermission(["videos"], ["write", "edit"]), (req, res) => {
  uploadVideo.single("video")(req, res, async (multerErr) => {
    if (multerErr) {
      res.status(400).json({
        error: multerErr instanceof Error ? multerErr.message : "Video upload failed.",
      });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: "No video file provided." });
      return;
    }
    try {
      const storedIn = await persistUploadedVideoToMongo(
        req.file.path,
        req.file.filename
      );
      res.status(201).json({
        videoUrl: `/uploads/${req.file.filename}`,
        filename: req.file.filename,
        size: req.file.size,
        storedIn,
      });
    } catch (err) {
      res.status(500).json({
        error:
          err instanceof Error
            ? `Failed to store video permanently: ${err.message}`
            : "Failed to store video.",
      });
    }
  });
});

adminRoutes.post("/admin/products", requireAdminPermission("products", "write"), async (req, res) => {
  try {
    const product = await createProduct(req.body ?? {});
    res.status(201).json({ product });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Failed to create product" });
  }
});

adminRoutes.patch("/admin/products/:id", requireAdminPermission("products", "edit"), async (req, res) => {
  try {
    const product = await updateProduct(param(req.params.id), req.body ?? {});
    res.json({ product });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Failed to update product" });
  }
});

adminRoutes.delete("/admin/products/:id", requireAdminPermission("products", "delete"), async (req, res) => {
  try {
    await deleteProduct(param(req.params.id));
    res.json({ deleted: true });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Product not found" });
  }
});

adminRoutes.post("/admin/products/bulk", requireAdminPermission("bulk-import", "write"), async (req, res) => {
  try {
    const items = req.body?.products;
    const result = await bulkImportProducts(items);
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Bulk import failed" });
  }
});

adminRoutes.post("/admin/categories", requireAdminPermission("categories", "write"), async (req, res) => {
  try {
    const category = await createMainCategory(req.body ?? {});
    res.status(201).json({ category });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Could not create category" });
  }
});

adminRoutes.delete("/admin/categories/:slug", requireAdminPermission("categories", "delete"), async (req, res) => {
  try {
    await deleteMainCategory(param(req.params.slug));
    res.json({ deleted: true });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Category not found" });
  }
});

adminRoutes.post("/admin/categories/:slug/subcategories", requireAdminPermission("categories", "write"), async (req, res) => {
  try {
    const category = await addSubcategoryToCategory(
      param(req.params.slug),
      String(req.body?.name ?? ""),
      req.body?.parentSubSlug ? String(req.body.parentSubSlug) : undefined
    );
    res.status(201).json({ category });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Could not add sub-category" });
  }
});

adminRoutes.patch("/admin/categories/:slug/subcategories/:subSlug", requireAdminPermission("categories", "edit"), async (req, res) => {
  try {
    const category = await updateSubcategoryInCategory(
      param(req.params.slug),
      param(req.params.subSlug),
      String(req.body?.name ?? "")
    );
    res.json({ category });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Could not update sub-category" });
  }
});

adminRoutes.delete("/admin/categories/:slug/subcategories/:subSlug", requireAdminPermission("categories", "delete"), async (req, res) => {
  try {
    const category = await deleteSubcategoryFromCategory(param(req.params.slug), param(req.params.subSlug));
    res.json({ category });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Sub-category not found" });
  }
});

adminRoutes.get("/admin/inquiries", requireAdminPermission("inquiries", "read"), async (_req, res) => {
  const inquiries = await getAllInquiries();
  res.json({ inquiries });
});

adminRoutes.patch("/admin/inquiries/:id", requireAdminPermission("inquiries", "edit"), async (req, res) => {
  try {
    const status = req.body?.status;
    if (!["received", "quoted", "confirmed", "completed"].includes(status)) {
      res.status(400).json({ error: "Invalid inquiry status." });
      return;
    }
    const inquiry = await updateInquiryStatus(param(req.params.id), status);
    res.json({ inquiry });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Inquiry not found" });
  }
});

adminRoutes.get("/admin/newsletter", requireAdminPermission("newsletter", "read"), async (_req, res) => {
  const subscribers = await getAllNewsletterSubscribers();
  res.json({ subscribers });
});

adminRoutes.get("/admin/banners", requireAdminPermission("banners", "read"), async (_req, res) => {
  const banners = await getAllBannersAdmin();
  res.json({ banners });
});

adminRoutes.post("/admin/banners", requireAdminPermission("banners", "write"), async (req, res) => {
  try {
    const banner = await createBanner(req.body ?? {});
    res.status(201).json({ banner });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Failed to create banner" });
  }
});

adminRoutes.patch("/admin/banners/:id", requireAdminPermission("banners", "edit"), async (req, res) => {
  try {
    const banner = await updateBanner(param(req.params.id), req.body ?? {});
    res.json({ banner });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Banner not found" });
  }
});

adminRoutes.delete("/admin/banners/:id", requireAdminPermission("banners", "delete"), async (req, res) => {
  try {
    await deleteBanner(param(req.params.id));
    res.json({ deleted: true });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Banner not found" });
  }
});

adminRoutes.get("/admin/announcements", requireAdminPermission("announcements", "read"), async (_req, res) => {
  const announcements = await getAllAnnouncementsAdmin();
  res.json({ announcements });
});

adminRoutes.post("/admin/announcements", requireAdminPermission("announcements", "write"), async (req, res) => {
  try {
    const announcement = await createAnnouncement(req.body ?? {});
    res.status(201).json({ announcement });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to create announcement",
    });
  }
});

adminRoutes.patch("/admin/announcements/:id", requireAdminPermission("announcements", "edit"), async (req, res) => {
  try {
    const announcement = await updateAnnouncement(param(req.params.id), req.body ?? {});
    res.json({ announcement });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "Announcement not found",
    });
  }
});

adminRoutes.delete("/admin/announcements/:id", requireAdminPermission("announcements", "delete"), async (req, res) => {
  try {
    await deleteAnnouncement(param(req.params.id));
    res.json({ deleted: true });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "Announcement not found",
    });
  }
});

adminRoutes.patch("/admin/categories/:slug", requireAdminPermission("categories", "edit"), async (req, res) => {
  try {
    const category = await updateCategoryDetails(param(req.params.slug), req.body ?? {});
    res.json({ category });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Category not found" });
  }
});

adminRoutes.get("/admin/videos", requireAdminPermission("videos", "read"), async (_req, res) => {
  const videos = await getAllVideosAdmin();
  res.json({ videos });
});

adminRoutes.post("/admin/videos", requireAdminPermission("videos", "write"), async (req, res) => {
  try {
    const video = await createVideoReel(req.body ?? {});
    res.status(201).json({ video });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Failed to create video reel" });
  }
});

adminRoutes.patch("/admin/videos/:id", requireAdminPermission("videos", "edit"), async (req, res) => {
  try {
    const video = await updateVideoReel(param(req.params.id), req.body ?? {});
    res.json({ video });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Video reel not found" });
  }
});

adminRoutes.delete("/admin/videos/:id", requireAdminPermission("videos", "delete"), async (req, res) => {
  try {
    await deleteVideoReel(param(req.params.id));
    res.json({ deleted: true });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : "Video reel not found" });
  }
});

adminRoutes.get("/admin/testimonials", requireAdminPermission("testimonials", "read"), async (_req, res) => {
  const testimonials = await getAllTestimonialsAdmin();
  res.json({ testimonials });
});

adminRoutes.post("/admin/testimonials", requireAdminPermission("testimonials", "write"), async (req, res) => {
  try {
    const testimonial = await createTestimonial(req.body ?? {});
    res.status(201).json({ testimonial });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to create testimonial",
    });
  }
});

adminRoutes.patch("/admin/testimonials/:id", requireAdminPermission("testimonials", "edit"), async (req, res) => {
  try {
    const testimonial = await updateTestimonial(param(req.params.id), req.body ?? {});
    res.json({ testimonial });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "Testimonial not found",
    });
  }
});

adminRoutes.delete("/admin/testimonials/:id", requireAdminPermission("testimonials", "delete"), async (req, res) => {
  try {
    await deleteTestimonial(param(req.params.id));
    res.json({ deleted: true });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "Testimonial not found",
    });
  }
});

adminRoutes.patch("/admin/inventory/:sku", requireAdminPermission("inventory", "edit"), async (req, res) => {
  try {
    const product = await updateInventoryBySku(param(req.params.sku), req.body ?? {});
    res.json({ product });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "SKU not found",
    });
  }
});

adminRoutes.post("/admin/inventory/bulk", requireAdminPermission("inventory", "write"), async (req, res) => {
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

adminRoutes.post("/admin/categories/reorder", requireAdminPermission("categories", "edit"), async (req, res) => {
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

adminRoutes.post("/admin/products/reorder", requireAdminPermission("products", "edit"), async (req, res) => {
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

adminRoutes.get("/admin/customers", requireAdminPermission("customers", "read"), async (_req, res) => {
  try {
    const result = await getAllCustomersAdmin();
    res.json(result);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "Failed to load customers",
    });
  }
});

adminRoutes.patch("/admin/customers/:customerId/orders/:orderId", requireAdminPermission("customers", "edit"), async (req, res) => {
  try {
    const status = String(req.body?.status ?? "received") as
      | "received"
      | "quoted"
      | "confirmed"
      | "completed";
    const customer = await updateCustomerOrderStatusAdmin(
      param(req.params.customerId),
      param(req.params.orderId),
      status
    );
    res.json({ customer });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to update order status",
    });
  }
});

adminRoutes.get("/admin/settings", requireAdminPermission("overview", "read"), async (_req, res) => {
  const settings = await getStoreSettings();
  res.json({ settings });
});

adminRoutes.patch("/admin/settings", requireAdminPermission("overview", "edit"), async (req, res) => {
  try {
    const settings = await updateStoreSettings(req.body ?? {});
    res.json({ settings });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to update store settings",
    });
  }
});

adminRoutes.get("/admin/combos", requireAdminPermission("combos", "read"), async (_req, res) => {
  const combos = await getAllCombosAdmin();
  res.json({ combos });
});

adminRoutes.post("/admin/combos", requireAdminPermission("combos", "write"), async (req, res) => {
  try {
    const combo = await createComboPreset(req.body ?? {});
    res.status(201).json({ combo });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Failed to create combo set",
    });
  }
});

adminRoutes.patch("/admin/combos/:id", requireAdminPermission("combos", "edit"), async (req, res) => {
  try {
    const combo = await updateComboPreset(param(req.params.id), req.body ?? {});
    res.json({ combo });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "Combo set not found",
    });
  }
});

adminRoutes.delete("/admin/combos/:id", requireAdminPermission("combos", "delete"), async (req, res) => {
  try {
    await deleteComboPreset(param(req.params.id));
    res.json({ deleted: true });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "Combo set not found",
    });
  }
});
