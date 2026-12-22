import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getDatabaseStatus } from "../config/database.js";
import { AnnouncementModel, BannerModel } from "../models/Banner.js";
import { CustomerModel } from "../models/Customer.js";
import { InquiryModel, NewsletterModel } from "../models/Inquiry.js";
import { MediaAssetModel } from "../models/MediaAsset.js";
import { CategoryModel } from "../models/Category.js";
import { ProductModel } from "../models/Product.js";
import { TestimonialModel } from "../models/Testimonial.js";
import { VideoReelModel } from "../models/VideoReel.js";
import { getAllCategories, queryProducts } from "./catalogService.js";
import { syncOrderStatusInCustomers } from "./customerActivityService.js";
import { getAllPhotocoverAdmin } from "./photocoverService.js";
import { readRuntimeDb, writeRuntimeDb } from "../storage/runtimeStore.js";
import type {
  AnnouncementItem,
  Banner,
  BulkInquiryRecord,
  MainCategory,
  Product,
  Testimonial,
  VideoReel,
} from "../types/catalog.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const uploadsDir = path.resolve(__dirname, "../../uploads");

export function ensureUploadsDir(): void {
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function getAdminOverview() {
  const [
    categories,
    products,
    inquiries,
    subscribers,
    banners,
    announcements,
    videos,
    photocoverData,
    customersCount,
    dbMediaCount,
  ] = await Promise.all([
    getAllCategories(),
    queryProducts({}),
    getAllInquiries(),
    getAllNewsletterSubscribers(),
    getAllBannersAdmin(),
    getAllAnnouncementsAdmin(),
    getAllVideosAdmin(),
    getAllPhotocoverAdmin(),
    getDatabaseStatus().connected
      ? CustomerModel.countDocuments()
      : Promise.resolve(readRuntimeDb().customers.length),
    getDatabaseStatus().connected
      ? MediaAssetModel.countDocuments()
      : Promise.resolve(0),
  ]);

  ensureUploadsDir();
  const uploadedFiles = fs.existsSync(uploadsDir) ? fs.readdirSync(uploadsDir) : [];

  const totalSubcategories = categories.reduce((sum, c) => sum + c.subcategoryCount, 0);
  const pendingInquiries = inquiries.filter((i) => i.status === "received").length;

  return {
    database: getDatabaseStatus(),
    metrics: {
      totalProducts: products.length,
      bestsellerCount: products.filter((p) => p.bestseller).length,
      totalCategories: categories.length,
      totalSubcategories,
      totalInquiries: inquiries.length,
      pendingInquiries,
      newsletterCount: subscribers.length,
      uploadedImagesCount: Math.max(uploadedFiles.length, dbMediaCount),
      activeBannersCount: banners.filter((b) => b.isActive).length,
      activeAnnouncementsCount: announcements.filter((a) => a.isActive).length,
      activeVideosCount: videos.filter((v) => v.isActive).length,
      photocoverCategoriesCount: photocoverData.categories.length,
      photocoverProductsCount: photocoverData.products.length,
      customersCount,
    },
    recentInquiries: inquiries.slice(0, 5),
  };
}

export type CreateProductInput = Partial<Product> & {
  name: string;
  categorySlug: string;
  price: number;
};

function normalizeProductInput(
  input: CreateProductInput,
  existing?: Product
): Product {
  const name = input.name.trim();
  const id = existing?.id ?? input.id ?? `prod-${crypto.randomBytes(4).toString("hex")}`;
  const slug = input.slug?.trim() ? slugify(input.slug) : existing?.slug ?? `${slugify(name)}-${id.slice(-4)}`;
  const sku = input.sku?.trim() || existing?.sku || `SRG-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

  return {
    id,
    slug,
    name,
    sku,
    categorySlug: input.categorySlug,
    subcategorySlug: input.subcategorySlug?.trim() || existing?.subcategorySlug || "general",
    occasionSlugs: Array.isArray(input.occasionSlugs)
      ? input.occasionSlugs
      : existing?.occasionSlugs ?? [],
    shortDescription:
      input.shortDescription?.trim() ||
      existing?.shortDescription ||
      "Customised return gift curated by Sabi Return Gifts.",
    description:
      input.description?.trim() ||
      input.shortDescription?.trim() ||
      existing?.description ||
      "Thoughtfully crafted return gift available with custom packaging and pan-India shipping.",
    price: Math.max(1, Number(input.price) || existing?.price || 50),
    compareAtPrice:
      input.compareAtPrice !== undefined && Number(input.compareAtPrice) > 0
        ? Number(input.compareAtPrice)
        : existing?.compareAtPrice,
    unitLabel: input.unitLabel?.trim() || existing?.unitLabel || "per piece",
    minOrderQty: Math.max(1, Number(input.minOrderQty) || existing?.minOrderQty || 10),
    customisable: input.customisable ?? existing?.customisable ?? true,
    customisationOptions: Array.isArray(input.customisationOptions)
      ? input.customisationOptions
      : existing?.customisationOptions ?? ["Custom Name & Date Tag"],
    bestseller: input.bestseller ?? existing?.bestseller ?? false,
    featured: input.featured ?? existing?.featured ?? true,
    rating: Number(input.rating) || existing?.rating || 4.8,
    reviewCount: Number(input.reviewCount) || existing?.reviewCount || 0,
    dispatchDays: input.dispatchDays?.trim() || existing?.dispatchDays || "2–4 business days",
    ...(() => {
      const rawGallery = Array.isArray(input.images)
        ? input.images.map((u) => String(u).trim()).filter(Boolean)
        : existing?.images ?? [];
      const primary =
        input.imageUrl !== undefined
          ? input.imageUrl.trim() || rawGallery[0] || undefined
          : rawGallery[0] || existing?.imageUrl || undefined;
      const orderedGallery = Array.from(
        new Set([primary, ...rawGallery].filter((u): u is string => Boolean(u)))
      );
      const secondary =
        input.secondaryImageUrl !== undefined
          ? input.secondaryImageUrl.trim() || undefined
          : existing?.secondaryImageUrl || orderedGallery[1] || undefined;

      return {
        imageUrl: orderedGallery[0] || primary,
        secondaryImageUrl: secondary,
        images: orderedGallery,
      };
    })(),
    visualType: input.visualType ?? existing?.visualType ?? "combo-set",
    badgeText: input.badgeText?.trim() || existing?.badgeText || undefined,
    highlights: Array.isArray(input.highlights)
      ? input.highlights
      : existing?.highlights ?? ["Pan-India protective dispatch", "Custom event branding"],
    wholesaleSlabs: Array.isArray(input.wholesaleSlabs)
      ? input.wholesaleSlabs
      : existing?.wholesaleSlabs,
    stockQty:
      input.stockQty !== undefined
        ? Math.max(0, Number(input.stockQty))
        : existing?.stockQty ?? 250,
    displayOrder:
      input.displayOrder !== undefined
        ? Number(input.displayOrder)
        : existing?.displayOrder ?? 100,
    inStock:
      input.stockQty !== undefined
        ? Number(input.stockQty) > 0
        : input.inStock ?? existing?.inStock ?? true,
  };
}

export async function createProduct(input: CreateProductInput): Promise<Product> {
  if (!input.name?.trim() || !input.categorySlug?.trim()) {
    throw new Error("Product name and category are required.");
  }

  const product = normalizeProductInput(input);

  if (getDatabaseStatus().connected) {
    await ProductModel.create(product);
    return product;
  }

  const db = readRuntimeDb();
  db.products.unshift(product);
  writeRuntimeDb(db);
  return product;
}

export async function updateProduct(
  productId: string,
  patch: Partial<Product>
): Promise<Product> {
  if (getDatabaseStatus().connected) {
    const existing = await ProductModel.findOne({
      $or: [{ id: productId }, { slug: productId }],
    }).lean<Product | null>();

    if (!existing) throw new Error("Product not found.");
    const merged = normalizeProductInput(
      { ...existing, ...patch, name: patch.name ?? existing.name, categorySlug: patch.categorySlug ?? existing.categorySlug, price: patch.price ?? existing.price },
      existing
    );
    await ProductModel.findOneAndUpdate({ id: existing.id }, { $set: merged }, { returnDocument: "after" });
    return merged;
  }

  const db = readRuntimeDb();
  const idx = db.products.findIndex((p) => p.id === productId || p.slug === productId);
  if (idx === -1) throw new Error("Product not found.");

  const existing = db.products[idx];
  const merged = normalizeProductInput(
    { ...existing, ...patch, name: patch.name ?? existing.name, categorySlug: patch.categorySlug ?? existing.categorySlug, price: patch.price ?? existing.price },
    existing
  );
  db.products[idx] = merged;
  writeRuntimeDb(db);
  return merged;
}

export async function deleteProduct(productId: string): Promise<void> {
  if (getDatabaseStatus().connected) {
    const res = await ProductModel.deleteOne({
      $or: [{ id: productId }, { slug: productId }],
    });
    if (res.deletedCount === 0) throw new Error("Product not found.");
    return;
  }

  const db = readRuntimeDb();
  const initialLen = db.products.length;
  db.products = db.products.filter((p) => p.id !== productId && p.slug !== productId);
  if (db.products.length === initialLen) throw new Error("Product not found.");
  writeRuntimeDb(db);
}

export async function bulkImportProducts(
  items: CreateProductInput[]
): Promise<{ imported: number; products: Product[] }> {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Provide at least one product entry to import.");
  }

  const created: Product[] = [];
  for (const item of items) {
    if (!item.name?.trim() || !item.categorySlug?.trim()) {
      continue;
    }
    const product = normalizeProductInput(item);
    if (getDatabaseStatus().connected) {
      await ProductModel.findOneAndUpdate(
        { sku: product.sku },
        { $set: product },
        { upsert: true, returnDocument: "after" }
      );
    } else {
      const db = readRuntimeDb();
      const idx = db.products.findIndex((p) => p.sku === product.sku);
      if (idx >= 0) {
        db.products[idx] = product;
      } else {
        db.products.unshift(product);
      }
      writeRuntimeDb(db);
    }
    created.push(product);
  }

  return { imported: created.length, products: created };
}

export async function addSubcategoryToCategory(
  categorySlug: string,
  subName: string,
  parentSubSlug?: string
): Promise<MainCategory> {
  if (!subName.trim()) {
    throw new Error("Sub-category name is required.");
  }
  const newNode = {
    slug: slugify(subName),
    name: subName.trim(),
  };

  if (getDatabaseStatus().connected) {
    const cat = await CategoryModel.findOne({ slug: categorySlug }).lean<MainCategory | null>();
    if (!cat) throw new Error("Category not found.");

    const updatedSubs = [...cat.subcategories];
    if (parentSubSlug) {
      const parent = updatedSubs.find((s) => s.slug === parentSubSlug);
      if (!parent) throw new Error("Parent sub-category not found.");
      parent.children = [...(parent.children ?? []), newNode];
    } else {
      updatedSubs.push(newNode);
    }

    const updated = await CategoryModel.findOneAndUpdate(
      { slug: categorySlug },
      { $set: { subcategories: updatedSubs } },
      { returnDocument: "after" }
    ).lean<MainCategory>();
    return updated!;
  }

  const db = readRuntimeDb();
  const cat = db.categories.find((c) => c.slug === categorySlug);
  if (!cat) throw new Error("Category not found.");

  if (parentSubSlug) {
    const parent = cat.subcategories.find((s) => s.slug === parentSubSlug);
    if (!parent) throw new Error("Parent sub-category not found.");
    parent.children = [...(parent.children ?? []), newNode];
  } else {
    cat.subcategories.push(newNode);
  }
  writeRuntimeDb(db);
  return cat;
}

export async function getAllInquiries(): Promise<BulkInquiryRecord[]> {
  if (getDatabaseStatus().connected) {
    return InquiryModel.find({}).sort({ createdAt: -1 }).lean<BulkInquiryRecord[]>();
  }
  return readRuntimeDb().inquiries;
}

export async function updateInquiryStatus(
  id: string,
  status: BulkInquiryRecord["status"]
): Promise<BulkInquiryRecord> {
  if (getDatabaseStatus().connected) {
    const updated = await InquiryModel.findOneAndUpdate(
      { id },
      { $set: { status } },
      { returnDocument: "after" }
    ).lean<BulkInquiryRecord | null>();
    if (!updated) throw new Error("Inquiry not found.");
    await syncOrderStatusInCustomers(id, status);
    return updated;
  }

  const db = readRuntimeDb();
  const item = db.inquiries.find((i) => i.id === id);
  if (!item) throw new Error("Inquiry not found.");
  item.status = status;
  writeRuntimeDb(db);
  await syncOrderStatusInCustomers(id, status);
  return item;
}

export async function getAllNewsletterSubscribers(): Promise<
  Array<{ email: string; subscribedAt: string }>
> {
  if (getDatabaseStatus().connected) {
    return NewsletterModel.find({})
      .sort({ subscribedAt: -1 })
      .lean<Array<{ email: string; subscribedAt: string }>>();
  }
  return readRuntimeDb().newsletterEmails;
}

// --- Banner Management ---

export async function getAllBannersAdmin(): Promise<Banner[]> {
  if (getDatabaseStatus().connected) {
    return BannerModel.find({}).sort({ displayOrder: 1 }).lean<Banner[]>();
  }
  return [...readRuntimeDb().banners].sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function createBanner(input: Partial<Banner>): Promise<Banner> {
  const banner: Banner = {
    id: `ban-${crypto.randomBytes(4).toString("hex")}`,
    title: input.title?.trim() || "Promotional Banner",
    subtitle: input.subtitle?.trim() || "",
    badgeText: input.badgeText?.trim() || undefined,
    ctaLabel: input.ctaLabel?.trim() || undefined,
    navigationTarget: input.navigationTarget?.trim() || "#catalog",
    desktopImageUrl: input.desktopImageUrl?.trim() || undefined,
    tabletImageUrl: input.tabletImageUrl?.trim() || undefined,
    mobileImageUrl: input.mobileImageUrl?.trim() || undefined,
    showTextOverlay: input.showTextOverlay ?? false,
    displayOrder: Number(input.displayOrder) || 1,
    isActive: input.isActive ?? true,
    createdAt: new Date().toISOString(),
  };

  if (getDatabaseStatus().connected) {
    await BannerModel.create(banner);
    return banner;
  }

  const db = readRuntimeDb();
  db.banners.push(banner);
  writeRuntimeDb(db);
  return banner;
}

export async function updateBanner(id: string, patch: Partial<Banner>): Promise<Banner> {
  if (getDatabaseStatus().connected) {
    const updated = await BannerModel.findOneAndUpdate(
      { id },
      { $set: patch },
      { returnDocument: "after" }
    ).lean<Banner | null>();
    if (!updated) throw new Error("Banner not found.");
    return updated;
  }

  const db = readRuntimeDb();
  const idx = db.banners.findIndex((b) => b.id === id);
  if (idx === -1) throw new Error("Banner not found.");
  db.banners[idx] = { ...db.banners[idx], ...patch };
  writeRuntimeDb(db);
  return db.banners[idx];
}

export async function deleteBanner(id: string): Promise<void> {
  if (getDatabaseStatus().connected) {
    const res = await BannerModel.deleteOne({ id });
    if (res.deletedCount === 0) throw new Error("Banner not found.");
    return;
  }

  const db = readRuntimeDb();
  const before = db.banners.length;
  db.banners = db.banners.filter((b) => b.id !== id);
  if (db.banners.length === before) throw new Error("Banner not found.");
  writeRuntimeDb(db);
}

// --- Announcement Runner Bar Management ---

export async function getAllAnnouncementsAdmin(): Promise<AnnouncementItem[]> {
  if (getDatabaseStatus().connected) {
    return AnnouncementModel.find({})
      .sort({ displayOrder: 1 })
      .lean<AnnouncementItem[]>();
  }
  return [...readRuntimeDb().announcements].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );
}

export async function createAnnouncement(
  input: Partial<AnnouncementItem>
): Promise<AnnouncementItem> {
  if (!input.text?.trim()) {
    throw new Error("Announcement text is required.");
  }

  const item: AnnouncementItem = {
    id: `ann-${crypto.randomBytes(4).toString("hex")}`,
    text: input.text.trim(),
    linkTarget: input.linkTarget?.trim() || undefined,
    displayOrder: Number(input.displayOrder) || 1,
    isActive: input.isActive ?? true,
  };

  if (getDatabaseStatus().connected) {
    await AnnouncementModel.create(item);
    return item;
  }

  const db = readRuntimeDb();
  db.announcements.push(item);
  writeRuntimeDb(db);
  return item;
}

export async function updateAnnouncement(
  id: string,
  patch: Partial<AnnouncementItem>
): Promise<AnnouncementItem> {
  if (getDatabaseStatus().connected) {
    const updated = await AnnouncementModel.findOneAndUpdate(
      { id },
      { $set: patch },
      { returnDocument: "after" }
    ).lean<AnnouncementItem | null>();
    if (!updated) throw new Error("Announcement not found.");
    return updated;
  }

  const db = readRuntimeDb();
  const idx = db.announcements.findIndex((a) => a.id === id);
  if (idx === -1) throw new Error("Announcement not found.");
  db.announcements[idx] = { ...db.announcements[idx], ...patch };
  writeRuntimeDb(db);
  return db.announcements[idx];
}

export async function deleteAnnouncement(id: string): Promise<void> {
  if (getDatabaseStatus().connected) {
    const res = await AnnouncementModel.deleteOne({ id });
    if (res.deletedCount === 0) throw new Error("Announcement not found.");
    return;
  }

  const db = readRuntimeDb();
  const before = db.announcements.length;
  db.announcements = db.announcements.filter((a) => a.id !== id);
  if (db.announcements.length === before) throw new Error("Announcement not found.");
  writeRuntimeDb(db);
}

// --- Main Category & Sub-Category CRUD ---

export async function createMainCategory(
  input: Partial<MainCategory>
): Promise<MainCategory> {
  const name = input.name?.trim();
  if (!name) throw new Error("Main category name is required.");

  const categories = await getAllCategories();
  const baseSlug = input.slug?.trim() ? slugify(input.slug) : slugify(name);
  if (!baseSlug) throw new Error("Valid category name/slug is required.");
  const slug = categories.some((c) => c.slug === baseSlug)
    ? `${baseSlug}-${crypto.randomBytes(2).toString("hex")}`
    : baseSlug;

  const newCategory: MainCategory = {
    slug,
    name,
    tagline: input.tagline?.trim() || "Curated return gift collection",
    description:
      input.description?.trim() ||
      `Explore customised ${name.toLowerCase()} with bulk pricing and pan-India delivery.`,
    imageUrl: input.imageUrl?.trim() || undefined,
    iconKey: input.iconKey?.trim() || "gift",
    featured: input.featured ?? true,
    displayOrder: Number(input.displayOrder) || categories.length + 1,
    subcategories: Array.isArray(input.subcategories) ? input.subcategories : [],
  };

  if (getDatabaseStatus().connected) {
    await CategoryModel.create(newCategory);
    return newCategory;
  }

  const db = readRuntimeDb();
  db.categories.push(newCategory);
  writeRuntimeDb(db);
  return newCategory;
}

export async function deleteMainCategory(slug: string): Promise<void> {
  if (getDatabaseStatus().connected) {
    const res = await CategoryModel.deleteOne({ slug });
    if (res.deletedCount === 0) throw new Error("Category not found.");
    return;
  }

  const db = readRuntimeDb();
  const before = db.categories.length;
  db.categories = db.categories.filter((c) => c.slug !== slug);
  if (db.categories.length === before) throw new Error("Category not found.");
  writeRuntimeDb(db);
}

export async function updateSubcategoryInCategory(
  categorySlug: string,
  subSlug: string,
  newName: string
): Promise<MainCategory> {
  const trimmed = newName.trim();
  if (!trimmed) throw new Error("Sub-category name is required.");
  const nextSlug = slugify(trimmed) || subSlug;

  const renameNode = (nodes: MainCategory["subcategories"]): { list: MainCategory["subcategories"]; found: boolean } => {
    let found = false;
    const list = nodes.map((node) => {
      if (node.slug === subSlug) {
        found = true;
        return { ...node, name: trimmed, slug: nextSlug };
      }
      if (node.children?.length) {
        const nested = renameNode(node.children);
        if (nested.found) {
          found = true;
          return { ...node, children: nested.list };
        }
      }
      return node;
    });
    return { list, found };
  };

  if (getDatabaseStatus().connected) {
    const cat = await CategoryModel.findOne({ slug: categorySlug }).lean<MainCategory | null>();
    if (!cat) throw new Error("Category not found.");
    const res = renameNode(cat.subcategories);
    if (!res.found) throw new Error("Sub-category not found.");
    const updated = await CategoryModel.findOneAndUpdate(
      { slug: categorySlug },
      { $set: { subcategories: res.list } },
      { returnDocument: "after" }
    ).lean<MainCategory>();
    return updated!;
  }

  const db = readRuntimeDb();
  const cat = db.categories.find((c) => c.slug === categorySlug);
  if (!cat) throw new Error("Category not found.");
  const res = renameNode(cat.subcategories);
  if (!res.found) throw new Error("Sub-category not found.");
  cat.subcategories = res.list;
  writeRuntimeDb(db);
  return cat;
}

export async function deleteSubcategoryFromCategory(
  categorySlug: string,
  subSlug: string
): Promise<MainCategory> {
  const removeNode = (nodes: MainCategory["subcategories"]): { list: MainCategory["subcategories"]; found: boolean } => {
    let found = false;
    const list: MainCategory["subcategories"] = [];
    for (const node of nodes) {
      if (node.slug === subSlug) {
        found = true;
        continue;
      }
      if (node.children?.length) {
        const nested = removeNode(node.children);
        if (nested.found) found = true;
        list.push({ ...node, children: nested.list });
      } else {
        list.push(node);
      }
    }
    return { list, found };
  };

  if (getDatabaseStatus().connected) {
    const cat = await CategoryModel.findOne({ slug: categorySlug }).lean<MainCategory | null>();
    if (!cat) throw new Error("Category not found.");
    const res = removeNode(cat.subcategories);
    if (!res.found) throw new Error("Sub-category not found.");
    const updated = await CategoryModel.findOneAndUpdate(
      { slug: categorySlug },
      { $set: { subcategories: res.list } },
      { returnDocument: "after" }
    ).lean<MainCategory>();
    return updated!;
  }

  const db = readRuntimeDb();
  const cat = db.categories.find((c) => c.slug === categorySlug);
  if (!cat) throw new Error("Category not found.");
  const res = removeNode(cat.subcategories);
  if (!res.found) throw new Error("Sub-category not found.");
  cat.subcategories = res.list;
  writeRuntimeDb(db);
  return cat;
}

// --- Category Thumbnail Image Management ---

export async function updateCategoryDetails(
  slug: string,
  patch: Partial<MainCategory>
): Promise<MainCategory> {
  if (getDatabaseStatus().connected) {
    const updated = await CategoryModel.findOneAndUpdate(
      { slug },
      { $set: patch },
      { returnDocument: "after" }
    ).lean<MainCategory | null>();
    if (!updated) throw new Error("Category not found.");
    return updated;
  }

  const db = readRuntimeDb();
  const idx = db.categories.findIndex((c) => c.slug === slug);
  if (idx === -1) throw new Error("Category not found.");
  db.categories[idx] = { ...db.categories[idx], ...patch };
  writeRuntimeDb(db);
  return db.categories[idx];
}

// --- Video Reels Management ---

export async function getAllVideosAdmin(): Promise<VideoReel[]> {
  if (getDatabaseStatus().connected) {
    return VideoReelModel.find({}).sort({ displayOrder: 1 }).lean<VideoReel[]>();
  }
  return [...readRuntimeDb().videos].sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function createVideoReel(input: Partial<VideoReel>): Promise<VideoReel> {
  if (!input.title?.trim()) {
    throw new Error("Video reel title is required.");
  }

  const reel: VideoReel = {
    id: `reel-${crypto.randomBytes(4).toString("hex")}`,
    title: input.title.trim(),
    subtitle: input.subtitle?.trim() || "Real celebration showcase from Sabi Return Gifts",
    thumbnailUrl: input.thumbnailUrl?.trim() || undefined,
    videoUrl: input.videoUrl?.trim() || undefined,
    instagramUrl: input.instagramUrl?.trim() || undefined,
    linkedProductSlug: input.linkedProductSlug?.trim() || undefined,
    linkedCategorySlug: input.linkedCategorySlug?.trim() || undefined,
    displayOrder: Number(input.displayOrder) || 1,
    isActive: input.isActive ?? true,
    createdAt: new Date().toISOString(),
  };

  if (getDatabaseStatus().connected) {
    await VideoReelModel.create(reel);
    return reel;
  }

  const db = readRuntimeDb();
  db.videos.push(reel);
  writeRuntimeDb(db);
  return reel;
}

export async function updateVideoReel(
  id: string,
  patch: Partial<VideoReel>
): Promise<VideoReel> {
  if (getDatabaseStatus().connected) {
    const updated = await VideoReelModel.findOneAndUpdate(
      { id },
      { $set: patch },
      { returnDocument: "after" }
    ).lean<VideoReel | null>();
    if (!updated) throw new Error("Video reel not found.");
    return updated;
  }

  const db = readRuntimeDb();
  const idx = db.videos.findIndex((v) => v.id === id);
  if (idx === -1) throw new Error("Video reel not found.");
  db.videos[idx] = { ...db.videos[idx], ...patch };
  writeRuntimeDb(db);
  return db.videos[idx];
}

export async function deleteVideoReel(id: string): Promise<void> {
  if (getDatabaseStatus().connected) {
    const res = await VideoReelModel.deleteOne({ id });
    if (res.deletedCount === 0) throw new Error("Video reel not found.");
    return;
  }

  const db = readRuntimeDb();
  const before = db.videos.length;
  db.videos = db.videos.filter((v) => v.id !== id);
  if (db.videos.length === before) throw new Error("Video reel not found.");
  writeRuntimeDb(db);
}

// --- Testimonials Management ---

export async function getAllTestimonialsAdmin(): Promise<Testimonial[]> {
  if (getDatabaseStatus().connected) {
    return TestimonialModel.find({})
      .sort({ displayOrder: 1 })
      .lean<Testimonial[]>();
  }
  return [...readRuntimeDb().testimonials].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );
}

export async function createTestimonial(
  input: Partial<Testimonial>
): Promise<Testimonial> {
  if (!input.author?.trim() || !input.quote?.trim()) {
    throw new Error("Customer name and review quote are required.");
  }

  const item: Testimonial = {
    id: `rev-${crypto.randomBytes(4).toString("hex")}`,
    author: input.author.trim(),
    city: input.city?.trim() || "India",
    occasion: input.occasion?.trim() || "Celebration Return Gifts",
    quote: input.quote.trim(),
    rating: Math.min(5, Math.max(1, Number(input.rating) || 5)),
    avatarUrl: input.avatarUrl?.trim() || undefined,
    isActive: input.isActive ?? true,
    displayOrder: Number(input.displayOrder) || 1,
  };

  if (getDatabaseStatus().connected) {
    await TestimonialModel.create(item);
    return item;
  }

  const db = readRuntimeDb();
  db.testimonials.push(item);
  writeRuntimeDb(db);
  return item;
}

export async function updateTestimonial(
  id: string,
  patch: Partial<Testimonial>
): Promise<Testimonial> {
  if (getDatabaseStatus().connected) {
    const updated = await TestimonialModel.findOneAndUpdate(
      { id },
      { $set: patch },
      { returnDocument: "after" }
    ).lean<Testimonial | null>();
    if (!updated) throw new Error("Testimonial not found.");
    return updated;
  }

  const db = readRuntimeDb();
  const idx = db.testimonials.findIndex((t) => t.id === id);
  if (idx === -1) throw new Error("Testimonial not found.");
  db.testimonials[idx] = { ...db.testimonials[idx], ...patch };
  writeRuntimeDb(db);
  return db.testimonials[idx];
}

export async function deleteTestimonial(id: string): Promise<void> {
  if (getDatabaseStatus().connected) {
    const res = await TestimonialModel.deleteOne({ id });
    if (res.deletedCount === 0) throw new Error("Testimonial not found.");
    return;
  }

  const db = readRuntimeDb();
  const before = db.testimonials.length;
  db.testimonials = db.testimonials.filter((t) => t.id !== id);
  if (db.testimonials.length === before) throw new Error("Testimonial not found.");
  writeRuntimeDb(db);
}

// --- Inventory Management by SKU ---

export async function updateInventoryBySku(
  sku: string,
  patch: { stockQty?: number; inStock?: boolean; price?: number; minOrderQty?: number }
): Promise<Product> {
  const normalizedSku = sku.trim().toUpperCase();
  if (!normalizedSku) throw new Error("SKU is required.");

  const nextQty =
    patch.stockQty !== undefined ? Math.max(0, Math.floor(Number(patch.stockQty))) : undefined;
  const nextInStock =
    patch.inStock !== undefined
      ? patch.inStock
      : nextQty !== undefined
        ? nextQty > 0
        : undefined;

  if (getDatabaseStatus().connected) {
    const existing = await ProductModel.findOne({
      sku: { $regex: new RegExp(`^${normalizedSku.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
    }).lean<Product | null>();
    if (!existing) throw new Error(`No product found with SKU "${sku}".`);

    const updateFields: Partial<Product> = {};
    if (nextQty !== undefined) updateFields.stockQty = nextQty;
    if (nextInStock !== undefined) updateFields.inStock = nextInStock;
    if (patch.price !== undefined && Number(patch.price) > 0) {
      updateFields.price = Number(patch.price);
    }
    if (patch.minOrderQty !== undefined && Number(patch.minOrderQty) >= 1) {
      updateFields.minOrderQty = Math.floor(Number(patch.minOrderQty));
    }

    const updated = await ProductModel.findOneAndUpdate(
      { id: existing.id },
      { $set: updateFields },
      { returnDocument: "after" }
    ).lean<Product | null>();
    return updated!;
  }

  const db = readRuntimeDb();
  const idx = db.products.findIndex((p) => p.sku.toUpperCase() === normalizedSku);
  if (idx === -1) throw new Error(`No product found with SKU "${sku}".`);

  const current = db.products[idx];
  const updated: Product = {
    ...current,
    stockQty: nextQty ?? current.stockQty ?? 250,
    inStock: nextInStock ?? current.inStock,
    price:
      patch.price !== undefined && Number(patch.price) > 0
        ? Number(patch.price)
        : current.price,
    minOrderQty:
      patch.minOrderQty !== undefined && Number(patch.minOrderQty) >= 1
        ? Math.floor(Number(patch.minOrderQty))
        : current.minOrderQty,
  };
  db.products[idx] = updated;
  writeRuntimeDb(db);
  return updated;
}

export async function bulkUpdateInventoryBySku(
  rows: Array<{ sku: string; stockQty: number; price?: number }>
): Promise<{ updatedCount: number; notFoundSkus: string[] }> {
  let updatedCount = 0;
  const notFoundSkus: string[] = [];

  for (const row of rows) {
    if (!row.sku?.trim()) continue;
    try {
      await updateInventoryBySku(row.sku, {
        stockQty: row.stockQty,
        price: row.price,
      });
      updatedCount += 1;
    } catch {
      notFoundSkus.push(row.sku.trim());
    }
  }

  return { updatedCount, notFoundSkus };
}

// --- Manual Ordering (Categories & Products) ---

export async function reorderCategories(orderedSlugs: string[]): Promise<MainCategory[]> {
  if (!Array.isArray(orderedSlugs) || orderedSlugs.length === 0) {
    throw new Error("orderedSlugs array is required.");
  }

  if (getDatabaseStatus().connected) {
    for (let i = 0; i < orderedSlugs.length; i++) {
      await CategoryModel.findOneAndUpdate(
        { slug: orderedSlugs[i] },
        { $set: { displayOrder: i + 1 } }
      );
    }
    return CategoryModel.find({}).sort({ displayOrder: 1 }).lean<MainCategory[]>();
  }

  const db = readRuntimeDb();
  const orderMap = new Map(orderedSlugs.map((slug, idx) => [slug, idx + 1]));
  db.categories = db.categories
    .map((cat) => ({
      ...cat,
      displayOrder: orderMap.get(cat.slug) ?? cat.displayOrder + orderedSlugs.length,
    }))
    .sort((a, b) => a.displayOrder - b.displayOrder);
  writeRuntimeDb(db);
  return db.categories;
}

export async function reorderProducts(orderedIds: string[]): Promise<Product[]> {
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    throw new Error("orderedIds array is required.");
  }

  if (getDatabaseStatus().connected) {
    for (let i = 0; i < orderedIds.length; i++) {
      await ProductModel.findOneAndUpdate(
        { id: orderedIds[i] },
        { $set: { displayOrder: i + 1 } }
      );
    }
    return ProductModel.find({}).sort({ displayOrder: 1 }).lean<Product[]>();
  }

  const db = readRuntimeDb();
  const orderMap = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
  db.products = db.products
    .map((prod) => ({
      ...prod,
      displayOrder: orderMap.get(prod.id) ?? (prod.displayOrder ?? 100) + orderedIds.length,
    }))
    .sort((a, b) => (a.displayOrder ?? 100) - (b.displayOrder ?? 100));
  writeRuntimeDb(db);
  return db.products;
}
