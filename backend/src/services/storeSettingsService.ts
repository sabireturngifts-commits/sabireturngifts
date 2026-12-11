import { getDatabaseStatus } from "../config/database.js";
import { env } from "../config/env.js";
import { StoreSettingsModel } from "../models/StoreSettings.js";
import { readRuntimeDb, writeRuntimeDb } from "../storage/runtimeStore.js";

export interface StoreSettingsState {
  memberDiscountPercent: number;
  updatedAt: string;
}

export async function getStoreSettings(): Promise<StoreSettingsState> {
  if (getDatabaseStatus().connected) {
    const doc = await StoreSettingsModel.findOne({ id: "default" }).lean<StoreSettingsState | null>();
    if (doc && typeof doc.memberDiscountPercent === "number") {
      return {
        memberDiscountPercent: doc.memberDiscountPercent,
        updatedAt: doc.updatedAt || new Date().toISOString(),
      };
    }
  } else {
    const db = readRuntimeDb();
    if (db.storeSettings && typeof db.storeSettings.memberDiscountPercent === "number") {
      return db.storeSettings;
    }
  }

  return {
    memberDiscountPercent: env.memberDiscountPercent,
    updatedAt: new Date().toISOString(),
  };
}

export async function updateStoreSettings(patch: {
  memberDiscountPercent?: number;
}): Promise<StoreSettingsState> {
  const current = await getStoreSettings();
  const nextPct =
    patch.memberDiscountPercent !== undefined
      ? Math.min(50, Math.max(0, Math.round(Number(patch.memberDiscountPercent) * 100) / 100))
      : current.memberDiscountPercent;

  if (Number.isNaN(nextPct)) {
    throw new Error("Offer percentage must be a valid number between 0 and 50.");
  }

  const next: StoreSettingsState = {
    memberDiscountPercent: nextPct,
    updatedAt: new Date().toISOString(),
  };

  if (getDatabaseStatus().connected) {
    await StoreSettingsModel.findOneAndUpdate(
      { id: "default" },
      { $set: { id: "default", ...next } },
      { upsert: true, returnDocument: "after" }
    );
    return next;
  }

  const db = readRuntimeDb();
  db.storeSettings = next;
  writeRuntimeDb(db);
  return next;
}
