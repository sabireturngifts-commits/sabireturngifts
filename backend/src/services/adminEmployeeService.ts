import crypto from "node:crypto";
import { getDatabaseStatus } from "../config/database.js";
import { env } from "../config/env.js";
import {
  ADMIN_PERMISSION_KEYS,
  AdminEmployeeModel,
  type AdminPermissionKey,
  type PublicAdminEmployee,
  type StoredAdminEmployee,
} from "../models/AdminEmployee.js";
import { readRuntimeDb, writeRuntimeDb } from "../storage/runtimeStore.js";

const VALID_PERMISSIONS = new Set<string>(ADMIN_PERMISSION_KEYS);

function normalizeLoginId(loginId: string): string {
  return String(loginId ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

function normalizePermissions(raw: unknown): AdminPermissionKey[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<AdminPermissionKey>();
  for (const item of raw) {
    const key = String(item ?? "").trim();
    if (VALID_PERMISSIONS.has(key)) {
      seen.add(key as AdminPermissionKey);
    }
  }
  return Array.from(seen);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, "hex");
  const derived = crypto.scryptSync(password, salt, expected.length);
  if (expected.length !== derived.length) return false;
  return crypto.timingSafeEqual(expected, derived);
}

function toPublicEmployee(emp: StoredAdminEmployee): PublicAdminEmployee {
  return {
    id: emp.id,
    name: emp.name,
    loginId: emp.loginId,
    position: emp.position,
    permissions: normalizePermissions(emp.permissions),
    isActive: emp.isActive !== false,
    createdBy: emp.createdBy || env.masterAdminId,
    lastLoginAt: emp.lastLoginAt,
    createdAt: emp.createdAt,
    updatedAt: emp.updatedAt,
  };
}

export async function listAdminEmployees(): Promise<PublicAdminEmployee[]> {
  if (getDatabaseStatus().connected) {
    const docs = await AdminEmployeeModel.find({})
      .sort({ createdAt: -1 })
      .lean<StoredAdminEmployee[]>();
    return docs.map(toPublicEmployee);
  }
  const db = readRuntimeDb();
  return [...db.adminEmployees]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(toPublicEmployee);
}

export async function getAdminEmployeeById(
  id: string
): Promise<PublicAdminEmployee | null> {
  if (getDatabaseStatus().connected) {
    const doc = await AdminEmployeeModel.findOne({ id }).lean<StoredAdminEmployee | null>();
    return doc ? toPublicEmployee(doc) : null;
  }
  const db = readRuntimeDb();
  const found = db.adminEmployees.find((e) => e.id === id);
  return found ? toPublicEmployee(found) : null;
}

export async function verifyAdminEmployeeCredentials(
  rawLoginId: string,
  password: string
): Promise<PublicAdminEmployee | null> {
  const loginId = normalizeLoginId(rawLoginId);
  if (!loginId || !password) return null;

  let record: StoredAdminEmployee | null = null;
  if (getDatabaseStatus().connected) {
    record = await AdminEmployeeModel.findOne({
      loginId,
    }).lean<StoredAdminEmployee | null>();
  } else {
    const db = readRuntimeDb();
    record = db.adminEmployees.find((e) => normalizeLoginId(e.loginId) === loginId) ?? null;
  }

  if (!record || record.isActive === false) return null;
  if (!verifyPassword(password, record.passwordHash)) return null;

  const now = new Date().toISOString();
  if (getDatabaseStatus().connected) {
    await AdminEmployeeModel.updateOne(
      { id: record.id },
      { $set: { lastLoginAt: now, updatedAt: now } }
    );
  } else {
    const db = readRuntimeDb();
    const idx = db.adminEmployees.findIndex((e) => e.id === record.id);
    if (idx !== -1) {
      db.adminEmployees[idx] = {
        ...db.adminEmployees[idx],
        lastLoginAt: now,
        updatedAt: now,
      };
      writeRuntimeDb(db);
    }
  }

  return toPublicEmployee({ ...record, lastLoginAt: now, updatedAt: now });
}

export async function createAdminEmployee(
  payload: {
    name?: unknown;
    loginId?: unknown;
    position?: unknown;
    password?: unknown;
    permissions?: unknown;
    isActive?: unknown;
  },
  createdBy: string
): Promise<PublicAdminEmployee> {
  const name = String(payload.name ?? "").trim();
  const loginId = normalizeLoginId(String(payload.loginId ?? ""));
  const position = String(payload.position ?? "").trim();
  const password = String(payload.password ?? "");
  const permissions = normalizePermissions(payload.permissions);
  const isActive = payload.isActive !== false;

  if (!name || name.length < 2) {
    throw new Error("Employee full name is required (at least 2 characters).");
  }
  if (!loginId || loginId.length < 3) {
    throw new Error("Employee login ID or email is required (at least 3 characters).");
  }
  if (
    loginId === normalizeLoginId(env.masterAdminId) ||
    loginId === normalizeLoginId(env.adminEmail)
  ) {
    throw new Error("That login ID is reserved for the Master Admin.");
  }
  if (!position || position.length < 2) {
    throw new Error("Employee position / designation is required.");
  }
  if (!password || password.length < 4) {
    throw new Error("Password must be at least 4 characters.");
  }
  if (permissions.length === 0) {
    throw new Error("Select at least one dashboard permission for this employee.");
  }

  const now = new Date().toISOString();
  const record: StoredAdminEmployee = {
    id: `emp-${crypto.randomBytes(6).toString("hex")}`,
    name: name.slice(0, 80),
    loginId: loginId.slice(0, 100),
    position: position.slice(0, 80),
    passwordHash: hashPassword(password),
    permissions,
    isActive,
    createdBy,
    createdAt: now,
    updatedAt: now,
  };

  if (getDatabaseStatus().connected) {
    const existing = await AdminEmployeeModel.findOne({ loginId }).lean();
    if (existing) {
      throw new Error("An employee with this login ID already exists.");
    }
    await AdminEmployeeModel.create(record);
    return toPublicEmployee(record);
  }

  const db = readRuntimeDb();
  if (db.adminEmployees.some((e) => normalizeLoginId(e.loginId) === loginId)) {
    throw new Error("An employee with this login ID already exists.");
  }
  db.adminEmployees.push(record);
  writeRuntimeDb(db);
  return toPublicEmployee(record);
}

export async function updateAdminEmployee(
  id: string,
  payload: {
    name?: unknown;
    loginId?: unknown;
    position?: unknown;
    password?: unknown;
    permissions?: unknown;
    isActive?: unknown;
  }
): Promise<PublicAdminEmployee> {
  const now = new Date().toISOString();

  let current: StoredAdminEmployee | null = null;
  if (getDatabaseStatus().connected) {
    current = await AdminEmployeeModel.findOne({ id }).lean<StoredAdminEmployee | null>();
  } else {
    const db = readRuntimeDb();
    current = db.adminEmployees.find((e) => e.id === id) ?? null;
  }

  if (!current) {
    throw new Error("Employee account not found.");
  }

  const nextName =
    payload.name !== undefined ? String(payload.name).trim() : current.name;
  const nextLoginId =
    payload.loginId !== undefined
      ? normalizeLoginId(String(payload.loginId))
      : current.loginId;
  const nextPosition =
    payload.position !== undefined ? String(payload.position).trim() : current.position;
  const nextPermissions =
    payload.permissions !== undefined
      ? normalizePermissions(payload.permissions)
      : normalizePermissions(current.permissions);
  const nextIsActive =
    payload.isActive !== undefined ? Boolean(payload.isActive) : current.isActive;
  const newPassword =
    payload.password !== undefined ? String(payload.password) : "";

  if (!nextName || nextName.length < 2) {
    throw new Error("Employee full name is required (at least 2 characters).");
  }
  if (!nextLoginId || nextLoginId.length < 3) {
    throw new Error("Employee login ID is required (at least 3 characters).");
  }
  if (
    nextLoginId === normalizeLoginId(env.masterAdminId) ||
    nextLoginId === normalizeLoginId(env.adminEmail)
  ) {
    throw new Error("That login ID is reserved for the Master Admin.");
  }
  if (!nextPosition || nextPosition.length < 2) {
    throw new Error("Employee position / designation is required.");
  }
  if (nextPermissions.length === 0) {
    throw new Error("Select at least one dashboard permission for this employee.");
  }
  if (newPassword && newPassword.length < 4) {
    throw new Error("New password must be at least 4 characters.");
  }

  const updated: StoredAdminEmployee = {
    ...current,
    name: nextName.slice(0, 80),
    loginId: nextLoginId.slice(0, 100),
    position: nextPosition.slice(0, 80),
    permissions: nextPermissions,
    isActive: nextIsActive,
    passwordHash: newPassword ? hashPassword(newPassword) : current.passwordHash,
    updatedAt: now,
  };

  if (getDatabaseStatus().connected) {
    const dup = await AdminEmployeeModel.findOne({
      loginId: nextLoginId,
      id: { $ne: id },
    }).lean();
    if (dup) {
      throw new Error("Another employee already uses this login ID.");
    }
    await AdminEmployeeModel.updateOne({ id }, { $set: updated });
    return toPublicEmployee(updated);
  }

  const db = readRuntimeDb();
  if (
    db.adminEmployees.some(
      (e) => e.id !== id && normalizeLoginId(e.loginId) === nextLoginId
    )
  ) {
    throw new Error("Another employee already uses this login ID.");
  }
  const idx = db.adminEmployees.findIndex((e) => e.id === id);
  db.adminEmployees[idx] = updated;
  writeRuntimeDb(db);
  return toPublicEmployee(updated);
}

export async function deleteAdminEmployee(id: string): Promise<void> {
  if (getDatabaseStatus().connected) {
    const res = await AdminEmployeeModel.deleteOne({ id });
    if (res.deletedCount === 0) {
      throw new Error("Employee account not found.");
    }
    return;
  }

  const db = readRuntimeDb();
  const next = db.adminEmployees.filter((e) => e.id !== id);
  if (next.length === db.adminEmployees.length) {
    throw new Error("Employee account not found.");
  }
  db.adminEmployees = next;
  writeRuntimeDb(db);
}
