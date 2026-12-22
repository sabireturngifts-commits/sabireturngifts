import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  defaultAnnouncementsData,
  defaultBannersData,
  defaultTestimonialsData,
  defaultVideoReelsData,
} from "../data/banners.js";
import { categoriesData } from "../data/categories.js";
import { defaultCombosData } from "../data/combos.js";
import {
  defaultPhotocoverCategories,
  defaultPhotocoverProducts,
} from "../data/photocover.js";
import { productsData } from "../data/products.js";
import type { StoredCustomer } from "../models/Customer.js";
import type {
  AnnouncementItem,
  Banner,
  BulkInquiryRecord,
  Cart,
  ComboPreset,
  MainCategory,
  PhotocoverCategory,
  PhotocoverProduct,
  Product,
  Testimonial,
  VideoReel,
} from "../types/catalog.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const runtimeDir = path.resolve(__dirname, "../../data-runtime");

interface RuntimeDb {
  categories: MainCategory[];
  products: Product[];
  banners: Banner[];
  announcements: AnnouncementItem[];
  videos: VideoReel[];
  testimonials: Testimonial[];
  combos: ComboPreset[];
  photocoverCategories: PhotocoverCategory[];
  photocoverProducts: PhotocoverProduct[];
  storeSettings?: { memberDiscountPercent: number; updatedAt: string };
  customers: StoredCustomer[];
  carts: Record<string, Cart>;
  inquiries: BulkInquiryRecord[];
  newsletterEmails: Array<{ email: string; subscribedAt: string }>;
}

const dbFilePath = path.join(runtimeDir, "store.json");

function createInitialDb(): RuntimeDb {
  return {
    categories: [...categoriesData],
    products: [...productsData],
    banners: [...defaultBannersData],
    announcements: [...defaultAnnouncementsData],
    videos: [...defaultVideoReelsData],
    testimonials: [...defaultTestimonialsData],
    combos: [...defaultCombosData],
    photocoverCategories: [...defaultPhotocoverCategories],
    photocoverProducts: [...defaultPhotocoverProducts],
    customers: [],
    carts: {},
    inquiries: [],
    newsletterEmails: [],
  };
}

function ensureRuntimeFile(): void {
  if (!fs.existsSync(runtimeDir)) {
    fs.mkdirSync(runtimeDir, { recursive: true });
  }
  if (!fs.existsSync(dbFilePath)) {
    fs.writeFileSync(dbFilePath, JSON.stringify(createInitialDb(), null, 2), "utf8");
  }
}

export function readRuntimeDb(): RuntimeDb {
  ensureRuntimeFile();
  try {
    const raw = fs.readFileSync(dbFilePath, "utf8");
    const parsed = JSON.parse(raw) as Partial<RuntimeDb>;
    // Respect empty arrays so deleted items stay deleted instead of being re-seeded
    return {
      categories: Array.isArray(parsed.categories)
        ? parsed.categories
        : [...categoriesData],
      products: Array.isArray(parsed.products)
        ? parsed.products
        : [...productsData],
      banners: Array.isArray(parsed.banners)
        ? parsed.banners
        : [...defaultBannersData],
      announcements: Array.isArray(parsed.announcements)
        ? parsed.announcements
        : [...defaultAnnouncementsData],
      videos: Array.isArray(parsed.videos)
        ? parsed.videos
        : [...defaultVideoReelsData],
      testimonials: Array.isArray(parsed.testimonials)
        ? parsed.testimonials
        : [...defaultTestimonialsData],
      combos: Array.isArray(parsed.combos)
        ? parsed.combos
        : [...defaultCombosData],
      photocoverCategories: Array.isArray(parsed.photocoverCategories)
        ? parsed.photocoverCategories
        : [...defaultPhotocoverCategories],
      photocoverProducts: Array.isArray(parsed.photocoverProducts)
        ? parsed.photocoverProducts
        : [...defaultPhotocoverProducts],
      storeSettings: parsed.storeSettings,
      customers: Array.isArray(parsed.customers) ? parsed.customers : [],
      carts: parsed.carts ?? {},
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      newsletterEmails: Array.isArray(parsed.newsletterEmails)
        ? parsed.newsletterEmails
        : [],
    };
  } catch {
    return createInitialDb();
  }
}

export function writeRuntimeDb(db: RuntimeDb): void {
  ensureRuntimeFile();
  fs.writeFileSync(dbFilePath, JSON.stringify(db, null, 2), "utf8");
}
