import { getDatabaseStatus } from "../config/database.js";
import { env } from "../config/env.js";
import { productsData } from "../data/products.js";
import { storeInfo } from "../data/storeInfo.js";
import { AnnouncementModel, BannerModel } from "../models/Banner.js";
import { CategoryModel } from "../models/Category.js";
import { ProductModel } from "../models/Product.js";
import { TestimonialModel } from "../models/Testimonial.js";
import { VideoReelModel } from "../models/VideoReel.js";
import { readRuntimeDb } from "../storage/runtimeStore.js";
import { getActiveCombos } from "./comboService.js";
import { getPhotocoverPublicPayload } from "./photocoverService.js";
import { getStoreSettings } from "./storeSettingsService.js";
import type {
  AnnouncementItem,
  Banner,
  MainCategory,
  Product,
  SubCategoryNode,
  Testimonial,
  VideoReel,
} from "../types/catalog.js";

function countSubNodes(nodes: SubCategoryNode[]): number {
  let count = 0;
  for (const item of nodes) {
    count += 1;
    if (item.children) {
      count += countSubNodes(item.children);
    }
  }
  return count;
}

function nodeContainsSlug(nodes: SubCategoryNode[], targetSlug: string): boolean {
  for (const item of nodes) {
    if (item.slug === targetSlug) return true;
    if (item.children && nodeContainsSlug(item.children, targetSlug)) return true;
  }
  return false;
}

export interface ProductQueryParams {
  category?: string;
  subcategory?: string;
  occasion?: string;
  search?: string;
  featured?: boolean;
  bestseller?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: "featured" | "price-asc" | "price-desc" | "rating";
  limit?: number;
}

async function fetchCategoriesRaw(): Promise<MainCategory[]> {
  if (getDatabaseStatus().connected) {
    return CategoryModel.find({}).sort({ displayOrder: 1 }).lean<MainCategory[]>();
  }
  return [...readRuntimeDb().categories].sort((a, b) => a.displayOrder - b.displayOrder);
}

async function fetchProductsRaw(): Promise<Product[]> {
  if (getDatabaseStatus().connected) {
    return ProductModel.find({}).sort({ displayOrder: 1 }).lean<Product[]>();
  }
  return [...readRuntimeDb().products].sort((a, b) => (a.displayOrder ?? 100) - (b.displayOrder ?? 100));
}

export async function getAllCategories(): Promise<
  Array<MainCategory & { subcategoryCount: number; productCount: number }>
> {
  const [categories, products] = await Promise.all([
    fetchCategoriesRaw(),
    fetchProductsRaw(),
  ]);

  return categories.map((cat) => {
    const matchingProducts = products.filter(
      (p) =>
        p.categorySlug === cat.slug ||
        (cat.slug === "shop-by-occasion" && p.occasionSlugs.length > 0)
    );
    return {
      ...cat,
      subcategoryCount: countSubNodes(cat.subcategories),
      productCount: matchingProducts.length,
    };
  });
}

export async function getCategoryBySlug(slug: string): Promise<MainCategory | null> {
  if (getDatabaseStatus().connected) {
    const doc = await CategoryModel.findOne({ slug }).lean<MainCategory | null>();
    if (doc) return doc;
  }
  return readRuntimeDb().categories.find((c) => c.slug === slug) ?? null;
}

export async function getOccasionGroups(): Promise<SubCategoryNode[]> {
  const occasionCategory = await getCategoryBySlug("shop-by-occasion");
  return occasionCategory?.subcategories ?? [];
}

export async function queryProducts(params: ProductQueryParams): Promise<Product[]> {
  const [allCategories, allProducts] = await Promise.all([
    fetchCategoriesRaw(),
    fetchProductsRaw(),
  ]);

  let results = [...allProducts];

  if (params.category && params.category !== "all") {
    if (params.category === "shop-by-occasion") {
      results = results.filter((p) => p.occasionSlugs.length > 0);
    } else {
      const cat = allCategories.find((c) => c.slug === params.category);
      results = results.filter(
        (p) =>
          p.categorySlug === params.category ||
          (cat ? nodeContainsSlug(cat.subcategories, p.subcategorySlug) : false)
      );
    }
  }

  if (params.subcategory) {
    const sub = params.subcategory;
    results = results.filter((p) => {
      if (p.subcategorySlug === sub) return true;
      const cat = allCategories.find((c) => c.slug === p.categorySlug);
      if (!cat) return false;
      const matchingSub = cat.subcategories.find((s) => s.slug === sub);
      if (matchingSub?.children) {
        return nodeContainsSlug(matchingSub.children, p.subcategorySlug);
      }
      return p.occasionSlugs.includes(sub);
    });
  }

  if (params.occasion && params.occasion !== "all") {
    const occ = params.occasion;
    const occasionGroups =
      allCategories.find((c) => c.slug === "shop-by-occasion")?.subcategories ?? [];
    const matchedGroup = occasionGroups.find((g) => g.slug === occ);
    const childSlugs = matchedGroup?.children?.map((c) => c.slug) ?? [];

    results = results.filter(
      (p) =>
        p.occasionSlugs.includes(occ) ||
        p.occasionSlugs.some((slug) => childSlugs.includes(slug))
    );
  }

  if (params.search && params.search.trim().length > 0) {
    const q = params.search.trim().toLowerCase();
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.categorySlug.toLowerCase().includes(q) ||
        p.subcategorySlug.toLowerCase().includes(q) ||
        p.occasionSlugs.some((o) => o.toLowerCase().includes(q)) ||
        p.sku.toLowerCase().includes(q)
    );
  }

  if (typeof params.featured === "boolean") {
    results = results.filter((p) => p.featured === params.featured);
  }

  if (typeof params.bestseller === "boolean") {
    results = results.filter((p) => p.bestseller === params.bestseller);
  }

  if (typeof params.minPrice === "number") {
    results = results.filter((p) => p.price >= params.minPrice!);
  }

  if (typeof params.maxPrice === "number") {
    results = results.filter((p) => p.price <= params.maxPrice!);
  }

  switch (params.sort) {
    case "price-asc":
      results.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      results.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      results.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    default:
      results.sort(
        (a, b) =>
          (a.displayOrder ?? 100) - (b.displayOrder ?? 100) ||
          Number(b.bestseller) - Number(a.bestseller) ||
          b.reviewCount - a.reviewCount
      );
      break;
  }

  if (typeof params.limit === "number" && params.limit > 0) {
    results = results.slice(0, params.limit);
  }

  return results;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (getDatabaseStatus().connected) {
    const doc = await ProductModel.findOne({ slug }).lean<Product | null>();
    if (doc) return doc;
  }
  return readRuntimeDb().products.find((p) => p.slug === slug) ?? null;
}

export async function getActiveBanners(): Promise<Banner[]> {
  if (getDatabaseStatus().connected) {
    const docs = await BannerModel.find({ isActive: true })
      .sort({ displayOrder: 1 })
      .lean<Banner[]>();
    return docs;
  }
  return readRuntimeDb()
    .banners.filter((b) => b.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getActiveAnnouncements(): Promise<AnnouncementItem[]> {
  if (getDatabaseStatus().connected) {
    const docs = await AnnouncementModel.find({ isActive: true })
      .sort({ displayOrder: 1 })
      .lean<AnnouncementItem[]>();
    return docs;
  }
  return readRuntimeDb()
    .announcements.filter((a) => a.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getActiveVideos(): Promise<VideoReel[]> {
  if (getDatabaseStatus().connected) {
    return VideoReelModel.find({ isActive: true })
      .sort({ displayOrder: 1 })
      .lean<VideoReel[]>();
  }
  return readRuntimeDb()
    .videos.filter((v) => v.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getActiveTestimonials(): Promise<Testimonial[]> {
  if (getDatabaseStatus().connected) {
    return TestimonialModel.find({ isActive: true })
      .sort({ displayOrder: 1 })
      .lean<Testimonial[]>();
  }
  return readRuntimeDb()
    .testimonials.filter((t) => t.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getHomePayload() {
  const [
    categories,
    occasionGroups,
    bestsellers,
    featuredProducts,
    banners,
    announcements,
    videos,
    testimonials,
    comboPresets,
    photocover,
    settings,
  ] = await Promise.all([
    getAllCategories(),
    getOccasionGroups(),
    queryProducts({ bestseller: true, limit: 8 }),
    queryProducts({ featured: true }),
    getActiveBanners(),
    getActiveAnnouncements(),
    getActiveVideos(),
    getActiveTestimonials(),
    getActiveCombos(),
    getPhotocoverPublicPayload(),
    getStoreSettings(),
  ]);

  const signatureProduct =
    featuredProducts.find((p) => p.slug === "signature-photocover-milk-chocolate-bars") ??
    featuredProducts[0] ??
    productsData[0];

  const totalSubcategories = categories.reduce((acc, c) => acc + c.subcategoryCount, 0);

  return {
    storeInfo,
    config: {
      whatsappNumber: env.whatsappNumber,
      memberDiscountPercent: settings.memberDiscountPercent,
      googleClientId: env.googleClientId,
    },
    banners,
    announcements,
    videos,
    comboPresets,
    photocover,
    metrics: {
      happyCustomers: 10000,
      mainCategoriesCount: categories.length,
      subcategoriesCount: totalSubcategories,
      establishedYear: 2024,
      averageRating: 4.9,
    },
    signatureProduct,
    categories,
    occasionGroups,
    bestsellers,
    featuredProducts,
    testimonials,
  };
}
