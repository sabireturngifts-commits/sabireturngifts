import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";

const ADMIN_TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function signToken(email: string): string {
  const now = Date.now();
  const payload = Buffer.from(
    JSON.stringify({ email, iat: now, exp: now + ADMIN_TOKEN_TTL_MS }),
    "utf8"
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", env.adminPassword)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashForCompare(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

function verifyToken(token: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expected = crypto
    .createHmac("sha256", env.adminPassword)
    .update(payload)
    .digest("base64url");
  if (!safeEqual(sig, expected)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      exp?: number;
      email?: string;
    };
    if (typeof parsed.exp === "number" && Date.now() > parsed.exp) {
      return false;
    }
    if (
      parsed.email &&
      parsed.email.trim().toLowerCase() !== env.adminEmail.trim().toLowerCase()
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function issueAdminToken(email: string, password: string): string | null {
  const emailMatch = crypto.timingSafeEqual(
    hashForCompare(email.trim().toLowerCase()),
    hashForCompare(env.adminEmail.trim().toLowerCase())
  );
  const passwordMatch = crypto.timingSafeEqual(
    hashForCompare(password),
    hashForCompare(env.adminPassword)
  );
  if (!emailMatch || !passwordMatch) {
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
