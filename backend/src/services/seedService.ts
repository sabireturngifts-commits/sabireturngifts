import { getDatabaseStatus } from "../config/database.js";
import {
  defaultAnnouncementsData,
  defaultBannersData,
  defaultTestimonialsData,
  defaultVideoReelsData,
} from "../data/banners.js";
import { categoriesData } from "../data/categories.js";
import { defaultCombosData } from "../data/combos.js";
import { productsData } from "../data/products.js";
import { AnnouncementModel, BannerModel } from "../models/Banner.js";
import { CategoryModel } from "../models/Category.js";
import { ComboPresetModel } from "../models/ComboPreset.js";
import { ProductModel } from "../models/Product.js";
import { TestimonialModel } from "../models/Testimonial.js";
import { VideoReelModel } from "../models/VideoReel.js";

export async function seedCatalogIfNeeded(): Promise<void> {
  if (!getDatabaseStatus().connected) {
    return;
  }

  for (const category of categoriesData) {
    await CategoryModel.findOneAndUpdate(
      { slug: category.slug },
      { $set: category },
      { upsert: true, returnDocument: "after" }
    );
  }

  for (const product of productsData) {
    await ProductModel.findOneAndUpdate(
      { id: product.id },
      { $set: product },
      { upsert: true, returnDocument: "after" }
    );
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

  console.log(
    `[DB] Synced ${categoriesData.length} categories, ${productsData.length} products, banners, announcements, and video reels to MongoDB.`
  );
}
