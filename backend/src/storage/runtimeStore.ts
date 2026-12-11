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
import { productsData } from "../data/products.js";
import type { StoredCustomer } from "../models/Customer.js";
import type {
  AnnouncementItem,
  Banner,
  BulkInquiryRecord,
  Cart,
  ComboPreset,
  MainCategory,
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
  storeSettings?: { memberDiscountPercent: number; updatedAt: string };
  customers: StoredCustomer[];
  carts: Record<string, Cart>;
  inquiries: BulkInquiryRecord[];
  newsletterEmails: Array<{ email: string; subscribedAt: string }>;
}

const dbFilePath = path.join(runtimeDir, "store.json");

function ensureRuntimeFile(): void {
  if (!fs.existsSync(runtimeDir)) {
    fs.mkdirSync(runtimeDir, { recursive: true });
  }
  if (!fs.existsSync(dbFilePath)) {
    const initial: RuntimeDb = {
      categories: [...categoriesData],
      products: [...productsData],
      banners: [...defaultBannersData],
      announcements: [...defaultAnnouncementsData],
      videos: [...defaultVideoReelsData],
      testimonials: [...defaultTestimonialsData],
      combos: [...defaultCombosData],
      customers: [],
      carts: {},
      inquiries: [],
      newsletterEmails: [],
    };
    fs.writeFileSync(dbFilePath, JSON.stringify(initial, null, 2), "utf8");
  }
}

export function readRuntimeDb(): RuntimeDb {
  ensureRuntimeFile();
  try {
    const raw = fs.readFileSync(dbFilePath, "utf8");
    const parsed = JSON.parse(raw) as Partial<RuntimeDb>;
    return {
      categories:
        parsed.categories && parsed.categories.length > 0
          ? parsed.categories
          : [...categoriesData],
      products:
        parsed.products && parsed.products.length > 0
          ? parsed.products
          : [...productsData],
      banners:
        parsed.banners && parsed.banners.length > 0
          ? parsed.banners
          : [...defaultBannersData],
      announcements:
        parsed.announcements && parsed.announcements.length > 0
          ? parsed.announcements
          : [...defaultAnnouncementsData],
      videos:
        parsed.videos && parsed.videos.length > 0
          ? parsed.videos
          : [...defaultVideoReelsData],
      testimonials:
        parsed.testimonials && parsed.testimonials.length > 0
          ? parsed.testimonials
          : [...defaultTestimonialsData],
      combos:
        parsed.combos && parsed.combos.length > 0
          ? parsed.combos
          : [...defaultCombosData],
      storeSettings: parsed.storeSettings,
      customers: parsed.customers ?? [],
      carts: parsed.carts ?? {},
      inquiries: parsed.inquiries ?? [],
      newsletterEmails: parsed.newsletterEmails ?? [],
    };
  } catch {
    return {
      categories: [...categoriesData],
      products: [...productsData],
      banners: [...defaultBannersData],
      announcements: [...defaultAnnouncementsData],
      videos: [...defaultVideoReelsData],
      testimonials: [...defaultTestimonialsData],
      combos: [...defaultCombosData],
      customers: [],
      carts: {},
      inquiries: [],
      newsletterEmails: [],
    };
  }
}

export function writeRuntimeDb(db: RuntimeDb): void {
  ensureRuntimeFile();
  fs.writeFileSync(dbFilePath, JSON.stringify(db, null, 2), "utf8");
}
