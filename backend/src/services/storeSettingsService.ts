import { getDatabaseStatus } from "../config/database.js";
import { env } from "../config/env.js";
import {
  StoreSettingsModel,
  type TrustHighlightItem,
} from "../models/StoreSettings.js";
import { readRuntimeDb, writeRuntimeDb } from "../storage/runtimeStore.js";

export interface StoreSettingsState {
  memberDiscountPercent: number;
  trustHighlights: TrustHighlightItem[];
  updatedAt: string;
}

export function getDefaultTrustHighlights(memberDiscountPercent: number): TrustHighlightItem[] {
  return [
    { value: "10,000+", label: "Happy Customers" },
    { value: "2–4 Days", label: "Pan-India Dispatch" },
    { value: `${memberDiscountPercent}% Off`, label: "Member Pricing" },
  ];
}

function normalizeHighlights(
  items: unknown,
  fallbackDiscount: number
): TrustHighlightItem[] {
  if (!Array.isArray(items) || items.length === 0) {
    return getDefaultTrustHighlights(fallbackDiscount);
  }
  const cleaned = items
    .slice(0, 6)
    .map((item) => {
      const rec = (item ?? {}) as { value?: unknown; label?: unknown };
      return {
        value: String(rec.value ?? "").trim().slice(0, 32),
        label: String(rec.label ?? "").trim().slice(0, 48),
      };
    })
    .filter((x) => x.value.length > 0 && x.label.length > 0);
  return cleaned.length > 0 ? cleaned : getDefaultTrustHighlights(fallbackDiscount);
}

export async function getStoreSettings(): Promise<StoreSettingsState> {
  if (getDatabaseStatus().connected) {
    const doc = await StoreSettingsModel.findOne({ id: "default" }).lean<{
      memberDiscountPercent?: number;
      trustHighlights?: TrustHighlightItem[];
      updatedAt?: string;
    } | null>();
    if (doc && typeof doc.memberDiscountPercent === "number") {
      return {
        memberDiscountPercent: doc.memberDiscountPercent,
        trustHighlights: normalizeHighlights(doc.trustHighlights, doc.memberDiscountPercent),
        updatedAt: doc.updatedAt || new Date().toISOString(),
      };
    }
  } else {
    const db = readRuntimeDb();
    if (db.storeSettings && typeof db.storeSettings.memberDiscountPercent === "number") {
      return {
        memberDiscountPercent: db.storeSettings.memberDiscountPercent,
        trustHighlights: normalizeHighlights(
          db.storeSettings.trustHighlights,
          db.storeSettings.memberDiscountPercent
        ),
        updatedAt: db.storeSettings.updatedAt || new Date().toISOString(),
      };
    }
  }

  return {
    memberDiscountPercent: env.memberDiscountPercent,
    trustHighlights: getDefaultTrustHighlights(env.memberDiscountPercent),
    updatedAt: new Date().toISOString(),
  };
}

export async function updateStoreSettings(patch: {
  memberDiscountPercent?: number;
  trustHighlights?: TrustHighlightItem[];
}): Promise<StoreSettingsState> {
  const current = await getStoreSettings();
  const nextPct =
    patch.memberDiscountPercent !== undefined
      ? Math.min(50, Math.max(0, Math.round(Number(patch.memberDiscountPercent) * 100) / 100))
      : current.memberDiscountPercent;

  if (Number.isNaN(nextPct)) {
    throw new Error("Offer percentage must be a valid number between 0 and 50.");
  }

  const nextHighlights =
    patch.trustHighlights !== undefined
      ? normalizeHighlights(patch.trustHighlights, nextPct)
      : current.trustHighlights;

  const next: StoreSettingsState = {
    memberDiscountPercent: nextPct,
    trustHighlights: nextHighlights,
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
