import { getRuntimeEnv } from "@/lib/runtimeEnv";

const STORAGE_KEY = "sabi_storefront_url";

export function getStorefrontBaseUrl(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)?.trim();
    if (saved) return saved.replace(/\/+$/, "");
  } catch {
    // Ignore storage errors
  }
  const envUrl = getRuntimeEnv("VITE_STOREFRONT_URL");
  if (envUrl) return envUrl.replace(/\/+$/, "");
  if (typeof window !== "undefined" && window.location.hostname.endsWith(".onrender.com")) {
    return "https://sabireturngifts.com";
  }
  return "";
}

export function setStorefrontBaseUrl(url: string): string {
  const cleaned = url.trim().replace(/\/+$/, "");
  try {
    if (cleaned) {
      localStorage.setItem(STORAGE_KEY, cleaned);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  return cleaned;
}

export function resolveStorefrontPageUrl(relativePath = "/"): string | null {
  const base = getStorefrontBaseUrl();
  const normalizedPath = relativePath.startsWith("/") ? relativePath : `/${relativePath}`;
  if (base) {
    return `${base}${normalizedPath}`;
  }
  return null;
}

export function openOnLiveFrontend(relativePath = "/"): boolean {
  const target = resolveStorefrontPageUrl(relativePath);
  if (target) {
    window.open(target, "_blank", "noopener,noreferrer");
    return true;
  }
  return false;
}
