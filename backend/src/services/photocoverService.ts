import crypto from "node:crypto";
import { getDatabaseStatus } from "../config/database.js";
import {
  PhotocoverCategoryModel,
  PhotocoverProductModel,
} from "../models/Photocover.js";
import { readRuntimeDb, writeRuntimeDb } from "../storage/runtimeStore.js";
import type {
  PhotocoverCategory,
  PhotocoverPayload,
  PhotocoverProduct,
} from "../types/catalog.js";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeGallery(
  input: Partial<PhotocoverProduct>,
  existing?: PhotocoverProduct
) {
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
}

export async function getAllPhotocoverAdmin(): Promise<{
  categories: Array<PhotocoverCategory & { productCount: number }>;
  products: PhotocoverProduct[];
}> {
  let categories: PhotocoverCategory[];
  let products: PhotocoverProduct[];

  if (getDatabaseStatus().connected) {
    [categories, products] = await Promise.all([
      PhotocoverCategoryModel.find({})
        .sort({ displayOrder: 1, createdAt: 1 })
        .lean<PhotocoverCategory[]>(),
      PhotocoverProductModel.find({})
        .sort({ displayOrder: 1, createdAt: 1 })
        .lean<PhotocoverProduct[]>(),
    ]);
  } else {
    const db = readRuntimeDb();
    categories = [...db.photocoverCategories].sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
    products = [...db.photocoverProducts].sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  return {
    categories: categories.map((cat) => ({
      ...cat,
      productCount: products.filter((p) => p.subcategorySlug === cat.slug).length,
    })),
    products,
  };
}

export async function getPhotocoverPublicPayload(): Promise<PhotocoverPayload> {
  const { categories, products } = await getAllPhotocoverAdmin();
  const activeProducts = products.filter((p) => p.isActive !== false);
  const activeCategories = categories
    .filter((c) => c.isActive !== false)
    .map((c) => ({
      ...c,
      productCount: activeProducts.filter((p) => p.subcategorySlug === c.slug).length,
    }));

  return {
    categories: activeCategories,
    products: activeProducts,
  };
}

// --- Sub-Category CRUD ---

export async function createPhotocoverCategory(
  input: Partial<PhotocoverCategory>
): Promise<PhotocoverCategory> {
  const name = input.name?.trim();
  if (!name) {
    throw new Error("Sub-category name is required.");
  }

  const { categories } = await getAllPhotocoverAdmin();
  const baseSlug = input.slug?.trim() ? slugify(input.slug) : slugify(name);
  const uniqueSlug = categories.some((c) => c.slug === baseSlug)
    ? `${baseSlug}-${crypto.randomBytes(2).toString("hex")}`
    : baseSlug || `pc-${crypto.randomBytes(3).toString("hex")}`;

  const record: PhotocoverCategory = {
    id: `pc-cat-${crypto.randomBytes(4).toString("hex")}`,
    slug: uniqueSlug,
    name,
    tagline: input.tagline?.trim() || "Customised chocolate photo cover collection",
    description: input.description?.trim() || "",
    imageUrl: input.imageUrl?.trim() || undefined,
    displayOrder: Number(input.displayOrder) || categories.length + 1,
    isActive: input.isActive ?? true,
    createdAt: new Date().toISOString(),
  };

  if (getDatabaseStatus().connected) {
    await PhotocoverCategoryModel.create(record);
    return record;
  }

  const db = readRuntimeDb();
  db.photocoverCategories.push(record);
  writeRuntimeDb(db);
  return record;
}

export async function updatePhotocoverCategory(
  idOrSlug: string,
  patch: Partial<PhotocoverCategory>
): Promise<PhotocoverCategory> {
  if (getDatabaseStatus().connected) {
    const existing = await PhotocoverCategoryModel.findOne({
      $or: [{ id: idOrSlug }, { slug: idOrSlug }],
    }).lean<PhotocoverCategory | null>();
    if (!existing) throw new Error("Photocover sub-category not found.");

    const updated: PhotocoverCategory = {
      ...existing,
      ...patch,
      id: existing.id,
      slug: patch.slug?.trim() ? slugify(patch.slug) : existing.slug,
      name: patch.name?.trim() || existing.name,
      tagline: patch.tagline !== undefined ? patch.tagline.trim() : existing.tagline,
      description:
        patch.description !== undefined ? patch.description.trim() : existing.description,
      imageUrl: patch.imageUrl !== undefined ? patch.imageUrl.trim() || undefined : existing.imageUrl,
      displayOrder:
        patch.displayOrder !== undefined
          ? Number(patch.displayOrder)
          : existing.displayOrder,
      isActive: patch.isActive ?? existing.isActive,
    };

    await PhotocoverCategoryModel.findOneAndUpdate(
      { id: existing.id },
      { $set: updated },
      { returnDocument: "after" }
    );
    if (updated.slug !== existing.slug) {
      await PhotocoverProductModel.updateMany(
        { subcategorySlug: existing.slug },
        { $set: { subcategorySlug: updated.slug } }
      );
    }
    return updated;
  }

  const db = readRuntimeDb();
  const idx = db.photocoverCategories.findIndex(
    (c) => c.id === idOrSlug || c.slug === idOrSlug
  );
  if (idx === -1) throw new Error("Photocover sub-category not found.");
  const existing = db.photocoverCategories[idx];
  const updated: PhotocoverCategory = {
    ...existing,
    ...patch,
    id: existing.id,
    slug: patch.slug?.trim() ? slugify(patch.slug) : existing.slug,
    name: patch.name?.trim() || existing.name,
    imageUrl: patch.imageUrl !== undefined ? patch.imageUrl.trim() || undefined : existing.imageUrl,
  };
  db.photocoverCategories[idx] = updated;
  if (updated.slug !== existing.slug) {
    db.photocoverProducts = db.photocoverProducts.map((p) =>
      p.subcategorySlug === existing.slug ? { ...p, subcategorySlug: updated.slug } : p
    );
  }
  writeRuntimeDb(db);
  return updated;
}

export async function deletePhotocoverCategory(idOrSlug: string): Promise<void> {
  if (getDatabaseStatus().connected) {
    const existing = await PhotocoverCategoryModel.findOne({
      $or: [{ id: idOrSlug }, { slug: idOrSlug }],
    }).lean<PhotocoverCategory | null>();
    if (!existing) throw new Error("Photocover sub-category not found.");
    await PhotocoverCategoryModel.deleteOne({ id: existing.id });
    await PhotocoverProductModel.deleteMany({ subcategorySlug: existing.slug });
    return;
  }

  const db = readRuntimeDb();
  const existing = db.photocoverCategories.find(
    (c) => c.id === idOrSlug || c.slug === idOrSlug
  );
  if (!existing) throw new Error("Photocover sub-category not found.");
  db.photocoverCategories = db.photocoverCategories.filter((c) => c.id !== existing.id);
  db.photocoverProducts = db.photocoverProducts.filter(
    (p) => p.subcategorySlug !== existing.slug
  );
  writeRuntimeDb(db);
}

export async function reorderPhotocoverCategories(
  orderedIds: string[]
): Promise<PhotocoverCategory[]> {
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    throw new Error("orderedIds array is required.");
  }
  if (getDatabaseStatus().connected) {
    for (let i = 0; i < orderedIds.length; i++) {
      await PhotocoverCategoryModel.findOneAndUpdate(
        { id: orderedIds[i] },
        { $set: { displayOrder: i + 1 } }
      );
    }
    return PhotocoverCategoryModel.find({})
      .sort({ displayOrder: 1 })
      .lean<PhotocoverCategory[]>();
  }

  const db = readRuntimeDb();
  const orderMap = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
  db.photocoverCategories = db.photocoverCategories
    .map((c) => ({
      ...c,
      displayOrder: orderMap.get(c.id) ?? c.displayOrder + orderedIds.length,
    }))
    .sort((a, b) => a.displayOrder - b.displayOrder);
  writeRuntimeDb(db);
  return db.photocoverCategories;
}

// --- Photocover Product CRUD ---

export async function createPhotocoverProduct(
  input: Partial<PhotocoverProduct>
): Promise<PhotocoverProduct> {
  const name = input.name?.trim();
  const subcategorySlug = input.subcategorySlug?.trim();
  if (!name || !subcategorySlug) {
    throw new Error("Product name and sub-category are required.");
  }

  const id = `pc-prod-${crypto.randomBytes(4).toString("hex")}`;
  const slug = input.slug?.trim()
    ? slugify(input.slug)
    : `${slugify(name)}-${id.slice(-4)}`;
  const sku =
    input.sku?.trim() || `SRG-PC-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
  const gallery = normalizeGallery(input);

  const record: PhotocoverProduct = {
    id,
    slug,
    name,
    sku,
    subcategorySlug,
    shortDescription:
      input.shortDescription?.trim() ||
      "Customised photo wrapper chocolate with personalised name, photo, and event date.",
    description:
      input.description?.trim() ||
      input.shortDescription?.trim() ||
      "High-resolution custom photo cover sleeve wrapped neatly over branded chocolates.",
    price: Math.max(1, Number(input.price) || 50),
    compareAtPrice:
      input.compareAtPrice !== undefined && Number(input.compareAtPrice) > 0
        ? Number(input.compareAtPrice)
        : undefined,
    unitLabel: input.unitLabel?.trim() || "per bar",
    minOrderQty: Math.max(1, Number(input.minOrderQty) || 10),
    badgeText: input.badgeText?.trim() || undefined,
    ...gallery,
    stockQty:
      input.stockQty !== undefined ? Math.max(0, Number(input.stockQty)) : 250,
    inStock:
      input.stockQty !== undefined
        ? Number(input.stockQty) > 0
        : input.inStock ?? true,
    displayOrder: Number(input.displayOrder) || 100,
    isActive: input.isActive ?? true,
    createdAt: new Date().toISOString(),
  };

  if (getDatabaseStatus().connected) {
    await PhotocoverProductModel.create(record);
    return record;
  }

  const db = readRuntimeDb();
  db.photocoverProducts.unshift(record);
  writeRuntimeDb(db);
  return record;
}

export async function updatePhotocoverProduct(
  idOrSlug: string,
  patch: Partial<PhotocoverProduct>
): Promise<PhotocoverProduct> {
  if (getDatabaseStatus().connected) {
    const existing = await PhotocoverProductModel.findOne({
      $or: [{ id: idOrSlug }, { slug: idOrSlug }],
    }).lean<PhotocoverProduct | null>();
    if (!existing) throw new Error("Photocover product not found.");

    const gallery = normalizeGallery(patch, existing);
    const updated: PhotocoverProduct = {
      ...existing,
      ...patch,
      id: existing.id,
      slug: patch.slug?.trim() ? slugify(patch.slug) : existing.slug,
      name: patch.name?.trim() || existing.name,
      sku: patch.sku?.trim() || existing.sku,
      subcategorySlug: patch.subcategorySlug?.trim() || existing.subcategorySlug,
      price:
        patch.price !== undefined
          ? Math.max(1, Number(patch.price) || existing.price)
          : existing.price,
      compareAtPrice:
        patch.compareAtPrice !== undefined
          ? Number(patch.compareAtPrice) > 0
            ? Number(patch.compareAtPrice)
            : undefined
          : existing.compareAtPrice,
      minOrderQty:
        patch.minOrderQty !== undefined
          ? Math.max(1, Number(patch.minOrderQty) || 1)
          : existing.minOrderQty,
      stockQty:
        patch.stockQty !== undefined
          ? Math.max(0, Number(patch.stockQty))
          : existing.stockQty,
      inStock:
        patch.stockQty !== undefined
          ? Number(patch.stockQty) > 0
          : patch.inStock ?? existing.inStock,
      ...gallery,
    };

    await PhotocoverProductModel.findOneAndUpdate(
      { id: existing.id },
      { $set: updated },
      { returnDocument: "after" }
    );
    return updated;
  }

  const db = readRuntimeDb();
  const idx = db.photocoverProducts.findIndex(
    (p) => p.id === idOrSlug || p.slug === idOrSlug
  );
  if (idx === -1) throw new Error("Photocover product not found.");
  const existing = db.photocoverProducts[idx];
  const gallery = normalizeGallery(patch, existing);
  const updated: PhotocoverProduct = {
    ...existing,
    ...patch,
    id: existing.id,
    slug: patch.slug?.trim() ? slugify(patch.slug) : existing.slug,
    name: patch.name?.trim() || existing.name,
    ...gallery,
  };
  db.photocoverProducts[idx] = updated;
  writeRuntimeDb(db);
  return updated;
}

export async function deletePhotocoverProduct(idOrSlug: string): Promise<void> {
  if (getDatabaseStatus().connected) {
    const res = await PhotocoverProductModel.deleteOne({
      $or: [{ id: idOrSlug }, { slug: idOrSlug }],
    });
    if (res.deletedCount === 0) throw new Error("Photocover product not found.");
    return;
  }

  const db = readRuntimeDb();
  const before = db.photocoverProducts.length;
  db.photocoverProducts = db.photocoverProducts.filter(
    (p) => p.id !== idOrSlug && p.slug !== idOrSlug
  );
  if (db.photocoverProducts.length === before) {
    throw new Error("Photocover product not found.");
  }
  writeRuntimeDb(db);
}

export async function reorderPhotocoverProducts(
  orderedIds: string[]
): Promise<PhotocoverProduct[]> {
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    throw new Error("orderedIds array is required.");
  }
  if (getDatabaseStatus().connected) {
    for (let i = 0; i < orderedIds.length; i++) {
      await PhotocoverProductModel.findOneAndUpdate(
        { id: orderedIds[i] },
        { $set: { displayOrder: i + 1 } }
      );
    }
    return PhotocoverProductModel.find({})
      .sort({ displayOrder: 1 })
      .lean<PhotocoverProduct[]>();
  }

  const db = readRuntimeDb();
  const orderMap = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
  db.photocoverProducts = db.photocoverProducts
    .map((p) => ({
      ...p,
      displayOrder: orderMap.get(p.id) ?? p.displayOrder + orderedIds.length,
    }))
    .sort((a, b) => a.displayOrder - b.displayOrder);
  writeRuntimeDb(db);
  return db.photocoverProducts;
}
