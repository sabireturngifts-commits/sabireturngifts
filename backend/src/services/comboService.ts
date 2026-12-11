import crypto from "node:crypto";
import { getDatabaseStatus } from "../config/database.js";
import { defaultCombosData } from "../data/combos.js";
import { ComboPresetModel } from "../models/ComboPreset.js";
import { readRuntimeDb, writeRuntimeDb } from "../storage/runtimeStore.js";
import type { ComboElementItem, ComboPreset } from "../types/catalog.js";

function normalizeElements(raw: unknown): ComboElementItem[] {
  if (!Array.isArray(raw)) return [];
  const items: ComboElementItem[] = [];
  for (const item of raw) {
    const obj = (item ?? {}) as Partial<ComboElementItem>;
    const name = String(obj.name ?? "").trim();
    if (!name) continue;
    items.push({
      id: obj.id?.trim() || `ce-${crypto.randomBytes(4).toString("hex")}`,
      name,
      price: Math.max(0, Number(obj.price) || 0),
      imageUrl: obj.imageUrl?.trim() || undefined,
      description: obj.description?.trim() || undefined,
      isActive: obj.isActive ?? true,
    });
  }
  return items;
}

export async function getAllCombosAdmin(): Promise<ComboPreset[]> {
  if (getDatabaseStatus().connected) {
    const docs = await ComboPresetModel.find({})
      .sort({ displayOrder: 1 })
      .lean<ComboPreset[]>();
    if (docs.length > 0) return docs;
  }
  const db = readRuntimeDb();
  const list = db.combos && db.combos.length > 0 ? db.combos : defaultCombosData;
  return [...list].sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getActiveCombos(): Promise<ComboPreset[]> {
  const all = await getAllCombosAdmin();
  return all
    .filter((c) => c.isActive)
    .map((c) => ({
      ...c,
      elements: c.elements.filter((e) => e.isActive !== false),
    }));
}

export async function createComboPreset(input: Partial<ComboPreset>): Promise<ComboPreset> {
  const title = input.title?.trim();
  if (!title) {
    throw new Error("Combo set title is required.");
  }

  const preset: ComboPreset = {
    id: `combo-${crypto.randomBytes(4).toString("hex")}`,
    title,
    subtitle: input.subtitle?.trim() || undefined,
    badgeText: input.badgeText?.trim() || undefined,
    minBoxQty: Math.max(1, Number(input.minBoxQty) || 20),
    displayOrder: Math.max(1, Number(input.displayOrder) || 1),
    isActive: input.isActive ?? true,
    elements: normalizeElements(input.elements),
    createdAt: new Date().toISOString(),
  };

  if (getDatabaseStatus().connected) {
    await ComboPresetModel.create(preset);
    return preset;
  }

  const db = readRuntimeDb();
  db.combos = [...(db.combos ?? defaultCombosData), preset];
  writeRuntimeDb(db);
  return preset;
}

export async function updateComboPreset(
  id: string,
  patch: Partial<ComboPreset>
): Promise<ComboPreset> {
  const cleanPatch: Partial<ComboPreset> = {
    ...patch,
    ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
    ...(patch.subtitle !== undefined
      ? { subtitle: patch.subtitle.trim() || undefined }
      : {}),
    ...(patch.badgeText !== undefined
      ? { badgeText: patch.badgeText.trim() || undefined }
      : {}),
    ...(patch.minBoxQty !== undefined
      ? { minBoxQty: Math.max(1, Number(patch.minBoxQty) || 1) }
      : {}),
    ...(patch.displayOrder !== undefined
      ? { displayOrder: Math.max(1, Number(patch.displayOrder) || 1) }
      : {}),
    ...(patch.elements !== undefined
      ? { elements: normalizeElements(patch.elements) }
      : {}),
  };

  if (getDatabaseStatus().connected) {
    const updated = await ComboPresetModel.findOneAndUpdate(
      { id },
      { $set: cleanPatch },
      { returnDocument: "after" }
    ).lean<ComboPreset | null>();
    if (!updated) throw new Error("Combo preset not found.");
    return updated;
  }

  const db = readRuntimeDb();
  const list = [...(db.combos ?? defaultCombosData)];
  const idx = list.findIndex((c) => c.id === id);
  if (idx === -1) throw new Error("Combo preset not found.");
  list[idx] = { ...list[idx], ...cleanPatch };
  db.combos = list;
  writeRuntimeDb(db);
  return list[idx];
}

export async function deleteComboPreset(id: string): Promise<void> {
  if (getDatabaseStatus().connected) {
    const res = await ComboPresetModel.deleteOne({ id });
    if (res.deletedCount === 0) throw new Error("Combo preset not found.");
    return;
  }

  const db = readRuntimeDb();
  const list = db.combos ?? defaultCombosData;
  const before = list.length;
  db.combos = list.filter((c) => c.id !== id);
  if (db.combos.length === before) throw new Error("Combo preset not found.");
  writeRuntimeDb(db);
}
