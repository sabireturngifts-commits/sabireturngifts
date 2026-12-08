import crypto from "node:crypto";
import { getDatabaseStatus } from "../config/database.js";
import { InquiryModel, NewsletterModel } from "../models/Inquiry.js";
import { readRuntimeDb, writeRuntimeDb } from "../storage/runtimeStore.js";
import type { BulkInquiryInput, BulkInquiryRecord } from "../types/catalog.js";

export async function createBulkInquiry(
  input: BulkInquiryInput
): Promise<BulkInquiryRecord> {
  if (!input.name?.trim() || !input.phone?.trim() || !input.occasion?.trim()) {
    throw new Error("Name, phone number, and occasion are required.");
  }

  const record: BulkInquiryRecord = {
    id: `INQ-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email?.trim() || undefined,
    occasion: input.occasion.trim(),
    categoryInterest: input.categoryInterest?.trim() || "Customised Return Gifts",
    estimatedQuantity: Math.max(1, Number(input.estimatedQuantity) || 25),
    eventDate: input.eventDate?.trim() || undefined,
    budgetPerGift: input.budgetPerGift?.trim() || undefined,
    notes: input.notes?.trim() || undefined,
    status: "received",
    createdAt: new Date().toISOString(),
  };

  if (getDatabaseStatus().connected) {
    await InquiryModel.create(record);
    return record;
  }

  const db = readRuntimeDb();
  db.inquiries.unshift(record);
  writeRuntimeDb(db);
  return record;
}

export async function subscribeNewsletter(email: string): Promise<{
  email: string;
  subscribedAt: string;
  alreadySubscribed: boolean;
}> {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !normalized.includes("@")) {
    throw new Error("Please provide a valid email address.");
  }

  if (getDatabaseStatus().connected) {
    const existing = await NewsletterModel.findOne({ email: normalized }).lean<{
      email: string;
      subscribedAt: string;
    } | null>();
    if (existing) {
      return {
        email: existing.email,
        subscribedAt: existing.subscribedAt,
        alreadySubscribed: true,
      };
    }

    const entry = {
      email: normalized,
      subscribedAt: new Date().toISOString(),
    };
    await NewsletterModel.create(entry);
    return { ...entry, alreadySubscribed: false };
  }

  const db = readRuntimeDb();
  const existing = db.newsletterEmails.find((e) => e.email === normalized);
  if (existing) {
    return { ...existing, alreadySubscribed: true };
  }

  const entry = {
    email: normalized,
    subscribedAt: new Date().toISOString(),
  };
  db.newsletterEmails.push(entry);
  writeRuntimeDb(db);
  return { ...entry, alreadySubscribed: false };
}
