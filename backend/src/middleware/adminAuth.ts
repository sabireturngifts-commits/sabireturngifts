import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";

function signToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, iat: Date.now() }),
    "utf8"
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", env.adminPassword)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

function verifyToken(token: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac("sha256", env.adminPassword)
    .update(payload)
    .digest("base64url");
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export function issueAdminToken(email: string, password: string): string | null {
  if (
    email.trim().toLowerCase() !== env.adminEmail.trim().toLowerCase() ||
    password !== env.adminPassword
  ) {
    return null;
  }
  return signToken(email.trim().toLowerCase());
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Admin authentication required." });
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!verifyToken(token)) {
    res.status(401).json({ error: "Invalid or expired admin session." });
    return;
  }

  next();
}
