import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { getRuntimeEnv } from "@/lib/runtimeEnv";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function getMemberPrice(price: number, discountPercent = 5): number {
  return Math.round(price * (1 - discountPercent / 100) * 100) / 100;
}

export const WHATSAPP_NUMBER =
  getRuntimeEnv("VITE_WHATSAPP_NUMBER") || "919363438753";

export function buildWhatsAppUrl(message: string): string {
  const digits = WHATSAPP_NUMBER.replace(/\D/g, "");
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

const DEFAULT_RENDER_ORIGIN = "https://sabireturngifts.onrender.com";
const currentHostname =
  typeof window !== "undefined" ? window.location.hostname.toLowerCase() : "";
const isExternalFrontendHost =
  Boolean(currentHostname) &&
  currentHostname !== "localhost" &&
  currentHostname !== "127.0.0.1" &&
  !currentHostname.endsWith(".onrender.com");

const BACKEND_ORIGIN = (
  getRuntimeEnv("VITE_BACKEND_URL") ||
  (isExternalFrontendHost ? DEFAULT_RENDER_ORIGIN : "")
).replace(/\/+$/, "");

export function resolveMediaUrl(url?: string): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:") || url.startsWith("blob:")) {
    return url;
  }
  if (url.startsWith("/uploads") && BACKEND_ORIGIN && !BACKEND_ORIGIN.includes("localhost:4000")) {
    return `${BACKEND_ORIGIN}${url}`;
  }
  return url;
}
