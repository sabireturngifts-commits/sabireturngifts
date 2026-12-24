import crypto from "node:crypto";
import { getDatabaseStatus } from "../config/database.js";
import { env } from "../config/env.js";
import { CustomerModel, type StoredCustomer } from "../models/Customer.js";
import { readRuntimeDb, writeRuntimeDb } from "../storage/runtimeStore.js";
import type { CustomerUser } from "../types/catalog.js";
import { linkCartSessionToCustomer } from "./customerActivityService.js";

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(8).toString("hex");
  const hash = crypto.scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 32).toString("hex");
  const hashBuf = Buffer.from(hash, "utf8");
  const candBuf = Buffer.from(candidate, "utf8");
  if (hashBuf.length !== candBuf.length) return false;
  return crypto.timingSafeEqual(hashBuf, candBuf);
}

const CUSTOMER_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

function signCustomerToken(user: CustomerUser): string {
  const now = Date.now();
  const payload = Buffer.from(
    JSON.stringify({
      id: user.id,
      email: user.email,
      iat: now,
      exp: now + CUSTOMER_TOKEN_TTL_MS,
    }),
    "utf8"
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", env.customerAuthSecret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyCustomerToken(token: string): { id: string; email: string } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
  const expected = crypto
    .createHmac("sha256", env.customerAuthSecret)
    .update(payload)
    .digest("base64url");
  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      id?: string;
      email?: string;
      exp?: number;
    };
    if (!parsed.id || !parsed.email) return null;
    if (typeof parsed.exp === "number" && Date.now() > parsed.exp) {
      return null;
    }
    return { id: parsed.id, email: parsed.email };
  } catch {
    return null;
  }
}

function sanitize(doc: StoredCustomer): CustomerUser {
  return {
    id: doc.id,
    name: doc.name,
    email: doc.email,
    phone: doc.phone,
    avatarUrl: doc.avatarUrl,
    authProvider: doc.authProvider ?? "email",
    createdAt: doc.createdAt,
  };
}

export async function registerCustomer(input: {
  name: string;
  email: string;
  phone?: string;
  password: string;
  cartId?: string;
}): Promise<{ token: string; user: CustomerUser }> {
  const email = input.email?.trim().toLowerCase();
  const name = input.name?.trim();
  const password = input.password ?? "";
  if (!name || !email || !email.includes("@") || password.length < 4) {
    throw new Error("Please enter name, valid email, and a password (min 4 characters).");
  }

  let record: StoredCustomer = {
    id: `cust-${crypto.randomBytes(4).toString("hex")}`,
    name,
    email,
    phone: input.phone?.trim() || undefined,
    authProvider: "email",
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  if (getDatabaseStatus().connected) {
    const existing = await CustomerModel.findOne({ email }).lean<StoredCustomer | null>();
    if (existing) {
      if (existing.authProvider === "guest" && !existing.passwordHash) {
        record = {
          ...existing,
          name,
          phone: existing.phone || input.phone?.trim() || undefined,
          authProvider: "email",
          passwordHash: hashPassword(password),
        };
        await CustomerModel.updateOne({ id: existing.id }, { $set: record });
      } else {
        throw new Error("An account with this email already exists. Please sign in.");
      }
    } else {
      await CustomerModel.create(record);
    }
  } else {
    const db = readRuntimeDb();
    const existingIdx = db.customers.findIndex((c) => c.email === email);
    if (existingIdx !== -1) {
      const existing = db.customers[existingIdx];
      if (existing.authProvider === "guest" && !existing.passwordHash) {
        record = {
          ...existing,
          name,
          phone: existing.phone || input.phone?.trim() || undefined,
          authProvider: "email",
          passwordHash: hashPassword(password),
        };
        db.customers[existingIdx] = record;
        writeRuntimeDb(db);
      } else {
        throw new Error("An account with this email already exists. Please sign in.");
      }
    } else {
      db.customers.push(record);
      writeRuntimeDb(db);
    }
  }

  await linkCartSessionToCustomer(record.id, input.cartId);
  const user = sanitize(record);
  return { token: signCustomerToken(user), user };
}

export async function loginCustomer(input: {
  email: string;
  password: string;
  cartId?: string;
}): Promise<{ token: string; user: CustomerUser }> {
  const email = input.email?.trim().toLowerCase();
  const password = input.password ?? "";
  if (!email || !password) {
    throw new Error("Email and password are required.");
  }

  let found: StoredCustomer | null = null;
  if (getDatabaseStatus().connected) {
    found = await CustomerModel.findOne({ email }).lean<StoredCustomer | null>();
  } else {
    found = readRuntimeDb().customers.find((c) => c.email === email) ?? null;
  }

  if (!found || !found.passwordHash || !verifyPassword(password, found.passwordHash)) {
    throw new Error("Invalid email or password.");
  }

  await linkCartSessionToCustomer(found.id, input.cartId);
  const user = sanitize(found);
  return { token: signCustomerToken(user), user };
}

export async function loginWithGoogleCredential(
  credential: string,
  cartId?: string
): Promise<{ token: string; user: CustomerUser }> {
  if (!credential?.trim()) {
    throw new Error("Missing Google credential token.");
  }

  const res = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential.trim())}`
  );
  if (!res.ok) {
    throw new Error("Could not verify Google sign-in token.");
  }

  const payload = (await res.json()) as {
    sub?: string;
    email?: string;
    email_verified?: string;
    name?: string;
    picture?: string;
    aud?: string;
  };

  if (env.googleClientId && payload.aud && payload.aud !== env.googleClientId) {
    throw new Error("Google client ID mismatch.");
  }

  if (!payload.email || payload.email_verified !== "true") {
    throw new Error("Verified Google email is required.");
  }

  const email = payload.email.toLowerCase();
  const name = payload.name?.trim() || email.split("@")[0];
  let record: StoredCustomer | null = null;

  if (getDatabaseStatus().connected) {
    record = await CustomerModel.findOne({ email }).lean<StoredCustomer | null>();
    if (!record) {
      record = {
        id: `cust-${crypto.randomBytes(4).toString("hex")}`,
        name,
        email,
        avatarUrl: payload.picture,
        authProvider: "google",
        googleId: payload.sub,
        createdAt: new Date().toISOString(),
      };
      await CustomerModel.create(record);
    } else if (record.authProvider === "guest") {
      record = {
        ...record,
        name: name || record.name,
        avatarUrl: payload.picture || record.avatarUrl,
        authProvider: "google",
        googleId: payload.sub,
      };
      await CustomerModel.updateOne({ id: record.id }, { $set: record });
    }
  } else {
    const db = readRuntimeDb();
    const existingIdx = db.customers.findIndex((c) => c.email === email);
    record = existingIdx !== -1 ? db.customers[existingIdx] : null;
    if (!record) {
      record = {
        id: `cust-${crypto.randomBytes(4).toString("hex")}`,
        name,
        email,
        avatarUrl: payload.picture,
        authProvider: "google",
        googleId: payload.sub,
        createdAt: new Date().toISOString(),
      };
      db.customers.push(record);
      writeRuntimeDb(db);
    } else if (record.authProvider === "guest") {
      record = {
        ...record,
        name: name || record.name,
        avatarUrl: payload.picture || record.avatarUrl,
        authProvider: "google",
        googleId: payload.sub,
      };
      db.customers[existingIdx] = record;
      writeRuntimeDb(db);
    }
  }

  await linkCartSessionToCustomer(record.id, cartId);
  const user = sanitize(record);
  return { token: signCustomerToken(user), user };
}

export async function getCustomerById(id: string): Promise<CustomerUser | null> {
  if (getDatabaseStatus().connected) {
    const doc = await CustomerModel.findOne({ id }).lean<StoredCustomer | null>();
    return doc ? sanitize(doc) : null;
  }
  const found = readRuntimeDb().customers.find((c) => c.id === id);
  return found ? sanitize(found) : null;
}
