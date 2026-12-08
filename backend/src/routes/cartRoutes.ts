import { Router } from "express";
import {
  addItemToCart,
  getOrCreateCart,
  removeCartItem,
  updateCartItemQuantity,
} from "../services/cartService.js";

export const cartRoutes = Router();

function resolveCartId(req: {
  headers: Record<string, string | string[] | undefined>;
  query: Record<string, unknown>;
}): string {
  const headerId = req.headers["x-cart-id"];
  if (typeof headerId === "string" && headerId.trim()) return headerId;
  if (typeof req.query.cartId === "string" && req.query.cartId.trim()) return req.query.cartId;
  return "default-session";
}

cartRoutes.get("/cart", async (req, res) => {
  const cartId = resolveCartId(req);
  const cart = await getOrCreateCart(cartId);
  res.json({ cart });
});

cartRoutes.post("/cart/items", async (req, res) => {
  try {
    const cartId = resolveCartId(req);
    const { productId, quantity, customisationNote } = req.body ?? {};
    const cart = await addItemToCart(cartId, { productId, quantity, customisationNote });
    res.status(201).json({ cart });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Could not add item" });
  }
});

cartRoutes.patch("/cart/items/:itemId", async (req, res) => {
  const cartId = resolveCartId(req);
  const quantity = Number(req.body?.quantity ?? 1);
  const cart = await updateCartItemQuantity(cartId, req.params.itemId, quantity);
  res.json({ cart });
});

cartRoutes.delete("/cart/items/:itemId", async (req, res) => {
  const cartId = resolveCartId(req);
  const cart = await removeCartItem(cartId, req.params.itemId);
  res.json({ cart });
});
