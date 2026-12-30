import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import {
  ADMIN_PERMISSION_KEYS,
  buildFullPermissionsMap,
  type AdminActionKey,
  type AdminPermissionKey,
  type AdminPermissionsMap,
} from "../models/AdminEmployee.js";
import {
  getAdminEmployeeById,
  verifyAdminEmployeeCredentials,
} from "../services/adminEmployeeService.js";

const ADMIN_TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface AdminSessionUser {
  id: string;
  loginId: string;
  name: string;
  role: "master" | "employee";
  position: string;
  permissions: AdminPermissionKey[];
  permissionAccess: AdminPermissionsMap;
}

declare global {
  namespace Express {
    interface Request {
      admin?: AdminSessionUser;
    }
  }
}

interface AdminTokenPayload {
  sub: string;
  loginId: string;
  role: "master" | "employee";
  iat: number;
  exp: number;
}

function getSigningSecret(): string {
  return crypto
    .createHash("sha256")
    .update(`${env.masterAdminPassword}:${env.adminPassword}:${env.customerAuthSecret}`)
    .digest("hex");
}

function normalizeId(value: string): string {
  return String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

function hashForCompare(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(payloadData: {
  sub: string;
  loginId: string;
  role: "master" | "employee";
}): string {
  const now = Date.now();
  const payload = Buffer.from(
    JSON.stringify({
      sub: payloadData.sub,
      loginId: payloadData.loginId,
      role: payloadData.role,
      iat: now,
      exp: now + ADMIN_TOKEN_TTL_MS,
    } satisfies AdminTokenPayload),
    "utf8"
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");

  return `${payload}.${sig}`;
}

function verifyTokenPayload(token: string): AdminTokenPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expected = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");
  if (!safeEqual(sig, expected)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as Partial<AdminTokenPayload>;

    if (typeof parsed.exp !== "number" || Date.now() > parsed.exp) {
      return null;
    }
    if (
      !parsed.sub ||
      !parsed.loginId ||
      (parsed.role !== "master" && parsed.role !== "employee")
    ) {
      return null;
    }
    return parsed as AdminTokenPayload;
  } catch {
    return null;
  }
}

function buildMasterAdminSession(): AdminSessionUser {
  return {
    id: "master-admin",
    loginId: env.masterAdminId,
    name: env.masterAdminId,
    role: "master",
    position: "Master Admin",
    permissions: [...ADMIN_PERMISSION_KEYS],
    permissionAccess: buildFullPermissionsMap(),
  };
}

export async function issueAdminSession(
  rawIdentifier: string,
  password: string
): Promise<{ token: string; admin: AdminSessionUser } | null> {
  const identifier = normalizeId(rawIdentifier);
  if (!identifier || !password) return null;

  // 1. Check Master Admin credentials (SUBASH G / 561997 or configured env)
  const masterIdMatch = crypto.timingSafeEqual(
    hashForCompare(identifier),
    hashForCompare(normalizeId(env.masterAdminId))
  );
  const masterPassMatch = crypto.timingSafeEqual(
    hashForCompare(password),
    hashForCompare(env.masterAdminPassword)
  );

  // Also allow legacy ADMIN_EMAIL / ADMIN_PASSWORD as Master Admin fallback
  const envEmailMatch = crypto.timingSafeEqual(
    hashForCompare(identifier),
    hashForCompare(normalizeId(env.adminEmail))
  );
  const envPassMatch = crypto.timingSafeEqual(
    hashForCompare(password),
    hashForCompare(env.adminPassword)
  );

  if ((masterIdMatch && masterPassMatch) || (envEmailMatch && envPassMatch)) {
    const admin = buildMasterAdminSession();
    const token = signToken({
      sub: admin.id,
      loginId: admin.loginId,
      role: "master",
    });
    return { token, admin };
  }

  // 2. Check Sub-Admin / Employee credentials
  const employee = await verifyAdminEmployeeCredentials(rawIdentifier, password);
  if (!employee) return null;

  const admin: AdminSessionUser = {
    id: employee.id,
    loginId: employee.loginId,
    name: employee.name,
    role: "employee",
    position: employee.position,
    permissions: employee.permissions,
    permissionAccess: employee.permissionAccess,
  };
  const token = signToken({
    sub: admin.id,
    loginId: admin.loginId,
    role: "employee",
  });
  return { token, admin };
}

export async function requireAdminAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Admin authentication required." });
    return;
  }

  const token = authHeader.slice(7).trim();
  const payload = verifyTokenPayload(token);
  if (!payload) {
    res.status(401).json({ error: "Invalid or expired admin session." });
    return;
  }

  if (payload.role === "master") {
    req.admin = buildMasterAdminSession();
    next();
    return;
  }

  // Re-verify employee against live DB so deactivation or permission edits apply immediately
  try {
    const employee = await getAdminEmployeeById(payload.sub);
    if (!employee || !employee.isActive) {
      res.status(401).json({
        error: "Your employee admin account is inactive or has been removed.",
      });
      return;
    }

    req.admin = {
      id: employee.id,
      loginId: employee.loginId,
      name: employee.name,
      role: "employee",
      position: employee.position,
      permissions: employee.permissions,
      permissionAccess: employee.permissionAccess,
    };
    next();
  } catch {
    res.status(401).json({ error: "Could not verify admin session." });
  }
}

export function requireMasterAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.admin || req.admin.role !== "master") {
    res.status(403).json({ error: "Master Admin access required." });
    return;
  }
  next();
}

export function hasAdminPermission(
  admin: AdminSessionUser | undefined,
  permission: AdminPermissionKey,
  action: AdminActionKey = "read"
): boolean {
  if (!admin) return false;
  if (admin.role === "master") return true;
  const mod = admin.permissionAccess?.[permission];
  if (mod) return Boolean(mod[action]);
  // Legacy fallback
  return action === "read" && admin.permissions.includes(permission);
}

export function requireAdminPermission(
  permission: AdminPermissionKey,
  action: AdminActionKey = "read"
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.admin) {
      res.status(401).json({ error: "Admin authentication required." });
      return;
    }
    if (hasAdminPermission(req.admin, permission, action)) {
      next();
      return;
    }
    res.status(403).json({
      error: `Access denied: you need '${action.toUpperCase()}' permission for '${permission}'.`,
    });
  };
}

export function requireAnyAdminPermission(
  permissions: AdminPermissionKey[],
  actions: AdminActionKey[] = ["read"]
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.admin) {
      res.status(401).json({ error: "Admin authentication required." });
      return;
    }
    if (
      req.admin.role === "master" ||
      permissions.some((p) => actions.some((a) => hasAdminPermission(req.admin, p, a)))
    ) {
      next();
      return;
    }
    res.status(403).json({
      error: "Access denied: insufficient dashboard permissions for this action.",
    });
  };
}
