import crypto from "node:crypto";
import { getDatabaseStatus } from "../config/database.js";
import { CartModel } from "../models/Cart.js";
import { ProductModel } from "../models/Product.js";
import { readRuntimeDb, writeRuntimeDb } from "../storage/runtimeStore.js";
import type { Cart, CartItem, Product } from "../types/catalog.js";

function recalculateCart(cart: Cart): Cart {
  const subtotal = cart.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  return {
    cartId: cart.cartId,
    items: cart.items,
    subtotal,
    totalItems,
    updatedAt: new Date().toISOString(),
  };
}

async function findProductByIdOrSlug(productId: string): Promise<Product | null> {
  if (getDatabaseStatus().connected) {
    const doc = await ProductModel.findOne({
      $or: [{ id: productId }, { slug: productId }],
    }).lean<Product | null>();
    if (doc) return doc;
  }
  return (
    readRuntimeDb().products.find((p) => p.id === productId || p.slug === productId) ??
    null
  );
}

export async function getOrCreateCart(cartId?: string): Promise<Cart> {
  const id = cartId && cartId.trim().length > 0 ? cartId.trim() : "default-session";

  if (getDatabaseStatus().connected) {
    const existing = await CartModel.findOne({ cartId: id }).lean<Cart | null>();
    if (existing) return existing;

    const created: Cart = {
      cartId: id,
      items: [],
      subtotal: 0,
      totalItems: 0,
      updatedAt: new Date().toISOString(),
    };
    await CartModel.create(created);
    return created;
  }

  const db = readRuntimeDb();
  if (!db.carts[id]) {
    const empty: Cart = {
      cartId: id,
      items: [],
      subtotal: 0,
      totalItems: 0,
      updatedAt: new Date().toISOString(),
    };
    db.carts[id] = empty;
    writeRuntimeDb(db);
    return empty;
  }
  return db.carts[id];
}

export async function addItemToCart(
  cartId: string,
  input: { productId: string; quantity?: number; customisationNote?: string }
): Promise<Cart> {
  const product = await findProductByIdOrSlug(input.productId);
  if (!product) {
    throw new Error("Product not found");
  }

  const current = await getOrCreateCart(cartId);
  const qtyToAdd = Math.max(1, Math.floor(input.quantity ?? product.minOrderQty));
  const normalizedNote = input.customisationNote?.trim() || undefined;

  const items = [...current.items];
  const existing = items.find(
    (item) => item.productId === product.id && (item.customisationNote || undefined) === normalizedNote
  );

  if (existing) {
    existing.quantity += qtyToAdd;
  } else {
    const newItem: CartItem = {
      id: crypto.randomUUID(),
      productId: product.id,
      slug: product.slug,
      name: product.name,
      unitPrice: product.price,
      quantity: qtyToAdd,
      customisationNote: normalizedNote,
      visualType: product.visualType,
      unitLabel: product.unitLabel,
    };
    items.push(newItem);
  }

  const updated = recalculateCart({ ...current, items });

  if (getDatabaseStatus().connected) {
    await CartModel.findOneAndUpdate(
      { cartId: updated.cartId },
      { $set: updated },
      { upsert: true, returnDocument: "after" }
    );
    return updated;
  }

  const db = readRuntimeDb();
  db.carts[updated.cartId] = updated;
  writeRuntimeDb(db);
  return updated;
}

export async function updateCartItemQuantity(
  cartId: string,
  itemId: string,
  quantity: number
): Promise<Cart> {
  const current = await getOrCreateCart(cartId);
  let items = [...current.items];

  if (quantity <= 0) {
    items = items.filter((i) => i.id !== itemId);
  } else {
    items = items.map((i) =>
      i.id === itemId ? { ...i, quantity: Math.floor(quantity) } : i
    );
  }

  const updated = recalculateCart({ ...current, items });

  if (getDatabaseStatus().connected) {
    await CartModel.findOneAndUpdate(
      { cartId: updated.cartId },
      { $set: updated },
      { upsert: true, returnDocument: "after" }
    );
    return updated;
  }

  const db = readRuntimeDb();
  db.carts[updated.cartId] = updated;
  writeRuntimeDb(db);
  return updated;
}

export async function removeCartItem(cartId: string, itemId: string): Promise<Cart> {
  const current = await getOrCreateCart(cartId);
  const items = current.items.filter((i) => i.id !== itemId);
  const updated = recalculateCart({ ...current, items });

  if (getDatabaseStatus().connected) {
    await CartModel.findOneAndUpdate(
      { cartId: updated.cartId },
      { $set: updated },
      { upsert: true, returnDocument: "after" }
    );
    return updated;
  }

  const db = readRuntimeDb();
  db.carts[updated.cartId] = updated;
  writeRuntimeDb(db);
  return updated;
}

export async function replaceCartItems(cartId: string, items: CartItem[]): Promise<Cart> {
  const id = cartId && cartId.trim().length > 0 ? cartId.trim() : "default-session";
  const updated = recalculateCart({
    cartId: id,
    items: items.map((item) => ({ ...item })),
    subtotal: 0,
    totalItems: 0,
    updatedAt: new Date().toISOString(),
  });

  if (getDatabaseStatus().connected) {
    await CartModel.findOneAndUpdate(
      { cartId: updated.cartId },
      { $set: updated },
      { upsert: true, returnDocument: "after" }
    );
    return updated;
  }

  const db = readRuntimeDb();
  db.carts[updated.cartId] = updated;
  writeRuntimeDb(db);
  return updated;
}
