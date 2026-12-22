import { getDatabaseStatus } from "../config/database.js";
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
import { AnnouncementModel, BannerModel } from "../models/Banner.js";
import { CategoryModel } from "../models/Category.js";
import { ComboPresetModel } from "../models/ComboPreset.js";
import {
  PhotocoverCategoryModel,
  PhotocoverProductModel,
} from "../models/Photocover.js";
import { ProductModel } from "../models/Product.js";
import { TestimonialModel } from "../models/Testimonial.js";
import { VideoReelModel } from "../models/VideoReel.js";

/**
 * Only seeds initial starter records when a collection is completely empty.
 * Never overwrites or resurrects records that an admin edited or deleted!
 */
export async function seedCatalogIfNeeded(): Promise<void> {
  if (!getDatabaseStatus().connected) {
    return;
  }

  const categoryCount = await CategoryModel.countDocuments();
  if (categoryCount === 0) {
    await CategoryModel.insertMany(categoriesData);
    console.log(`[DB] Seeded ${categoriesData.length} starter categories.`);
  }

  const productCount = await ProductModel.countDocuments();
  if (productCount === 0) {
    await ProductModel.insertMany(productsData);
    console.log(`[DB] Seeded ${productsData.length} starter products.`);
  }

  const bannerCount = await BannerModel.countDocuments();
  if (bannerCount === 0) {
    await BannerModel.insertMany(defaultBannersData);
  }

  const announcementCount = await AnnouncementModel.countDocuments();
  if (announcementCount === 0) {
    await AnnouncementModel.insertMany(defaultAnnouncementsData);
  }

  const videoCount = await VideoReelModel.countDocuments();
  if (videoCount === 0) {
    await VideoReelModel.insertMany(defaultVideoReelsData);
  }

  const testimonialCount = await TestimonialModel.countDocuments();
  if (testimonialCount === 0) {
    await TestimonialModel.insertMany(defaultTestimonialsData);
  }

  const comboCount = await ComboPresetModel.countDocuments();
  if (comboCount === 0) {
    await ComboPresetModel.insertMany(defaultCombosData);
  }

  const pcCatCount = await PhotocoverCategoryModel.countDocuments();
  if (pcCatCount === 0) {
    await PhotocoverCategoryModel.insertMany(defaultPhotocoverCategories);
    console.log(`[DB] Seeded ${defaultPhotocoverCategories.length} Choco Photocover sub-categories.`);
  }

  const pcProdCount = await PhotocoverProductModel.countDocuments();
  if (pcProdCount === 0) {
    await PhotocoverProductModel.insertMany(defaultPhotocoverProducts);
    console.log(`[DB] Seeded ${defaultPhotocoverProducts.length} Choco Photocover dummy products.`);
  }
}
