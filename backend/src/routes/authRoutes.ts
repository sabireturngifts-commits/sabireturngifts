import { Router } from "express";
import {
  getCustomerById,
  loginCustomer,
  loginWithGoogleCredential,
  registerCustomer,
  verifyCustomerToken,
} from "../services/authService.js";

export const authRoutes = Router();

function readCartHeader(header: string | string[] | undefined): string | undefined {
  return typeof header === "string" && header.trim() ? header.trim() : undefined;
}

authRoutes.post("/auth/register", async (req, res) => {
  try {
    const result = await registerCustomer({
      ...(req.body ?? {}),
      cartId: readCartHeader(req.headers["x-cart-id"]),
    });
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Registration failed" });
  }
});

authRoutes.post("/auth/login", async (req, res) => {
  try {
    const result = await loginCustomer({
      ...(req.body ?? {}),
      cartId: readCartHeader(req.headers["x-cart-id"]),
    });
    res.json(result);
  } catch (err) {
    res.status(401).json({ error: err instanceof Error ? err.message : "Invalid credentials" });
  }
});

authRoutes.post("/auth/google", async (req, res) => {
  try {
    const credential = String(req.body?.credential ?? "");
    const result = await loginWithGoogleCredential(
      credential,
      readCartHeader(req.headers["x-cart-id"])
    );
    res.json(result);
  } catch (err) {
    res.status(401).json({
      error: err instanceof Error ? err.message : "Google authentication failed",
    });
  }
});

authRoutes.get("/auth/me", async (req, res) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ error: "Not signed in" });
    return;
  }
  const decoded = verifyCustomerToken(header.slice(7).trim());
  if (!decoded) {
    res.status(401).json({ error: "Invalid session" });
    return;
  }
  const user = await getCustomerById(decoded.id);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({ user });
});
