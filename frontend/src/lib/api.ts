import type {
  AdminCustomerRecord,
  AdminCustomersSummary,
  AdminOverview,
  AnnouncementItem,
  Banner,
  BulkInquiryPayload,
  BulkInquiryRecord,
  Cart,
  ComboPreset,
  CustomerOrderRecord,
  CustomerUser,
  HomePayload,
  MainCategory,
  PhotocoverCategory,
  PhotocoverPayload,
  PhotocoverProduct,
  Product,
  Testimonial,
  VideoReel,
} from "@/types/catalog";
import { convertImageFileToWebp } from "@/lib/imageWebp";
import { getRuntimeEnv } from "@/lib/runtimeEnv";

const DEFAULT_RENDER_ORIGIN = "https://sabireturngifts.onrender.com";
const currentHostname =
  typeof window !== "undefined" ? window.location.hostname.toLowerCase() : "";
const isExternalFrontendHost =
  Boolean(currentHostname) &&
  currentHostname !== "localhost" &&
  currentHostname !== "127.0.0.1" &&
  !currentHostname.endsWith(".onrender.com");

const API_BASE =
  getRuntimeEnv("VITE_API_URL") ||
  (isExternalFrontendHost ? `${DEFAULT_RENDER_ORIGIN}/api` : "/api");
const ADMIN_TOKEN_KEY = "sabi_admin_token";
const CUSTOMER_TOKEN_KEY = "sabi_customer_token";

function getCartSessionId(): string {
  const key = "sabi_cart_session_id";
  let id = localStorage.getItem(key);
  if (!id) {
    id = `sabi-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(key, id);
  }
  return id;
}

export function getStoredAdminToken(): string | null {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setStoredAdminToken(token: string | null): void {
  if (token) {
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

export function getStoredCustomerToken(): string | null {
  return localStorage.getItem(CUSTOMER_TOKEN_KEY);
}

export function setStoredCustomerToken(token: string | null): void {
  if (token) {
    localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(CUSTOMER_TOKEN_KEY);
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getStoredAdminToken();
  const customerToken = getStoredCustomerToken();
  const isFormData = options?.body instanceof FormData;

  const res = await fetch(`${API_BASE}${path}`, {
    cache: "no-store",
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      "x-cart-id": getCartSessionId(),
      ...(customerToken ? { "x-customer-token": customerToken } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  });

  if (!res.ok) {
    const errorBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errorBody.error || `Request failed with status ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export const api = {
  getHome: () => request<HomePayload>("/home"),

  getCategories: () => request<{ categories: MainCategory[] }>("/categories"),

  getProducts: (params: {
    category?: string;
    subcategory?: string;
    occasion?: string;
    search?: string;
    sort?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params.category && params.category !== "all") searchParams.set("category", params.category);
    if (params.subcategory) searchParams.set("subcategory", params.subcategory);
    if (params.occasion && params.occasion !== "all") searchParams.set("occasion", params.occasion);
    if (params.search?.trim()) searchParams.set("search", params.search.trim());
    if (params.sort) searchParams.set("sort", params.sort);
    const qs = searchParams.toString();
    return request<{ total: number; products: Product[] }>(`/products${qs ? `?${qs}` : ""}`);
  },

  getCart: () => request<{ cart: Cart }>("/cart"),

  addToCart: (productId: string, quantity: number, customisationNote?: string) =>
    request<{ cart: Cart }>("/cart/items", {
      method: "POST",
      body: JSON.stringify({ productId, quantity, customisationNote }),
    }),

  updateCartItem: (itemId: string, quantity: number) =>
    request<{ cart: Cart }>(`/cart/items/${itemId}`, {
      method: "PATCH",
      body: JSON.stringify({ quantity }),
    }),

  removeCartItem: (itemId: string) =>
    request<{ cart: Cart }>(`/cart/items/${itemId}`, {
      method: "DELETE",
    }),

  submitInquiry: (payload: BulkInquiryPayload) =>
    request<{ message: string; inquiry: { id: string } }>("/inquiries", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  recordCartCheckout: (payload?: {
    name?: string;
    email?: string;
    phone?: string;
    notes?: string;
  }) =>
    request<{ order: CustomerOrderRecord; customerId: string }>("/orders/checkout", {
      method: "POST",
      body: JSON.stringify(payload ?? {}),
    }),

  submitComboOrder: (payload: {
    name: string;
    email?: string;
    phone: string;
    comboTitle: string;
    boxQuantity: number;
    items: Array<{ productId: string; name: string; quantity: number; unitPrice: number }>;
    notes?: string;
  }) =>
    request<{ order: CustomerOrderRecord; customerId: string; emailSent?: boolean }>("/orders/combo", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  submitWhatsAppInquiry: (payload: {
    name?: string;
    email?: string;
    phone?: string;
    occasion: string;
    quantityText: string;
    city: string;
    eventDate?: string;
    contextLabel?: string;
    notes?: string;
  }) =>
    request<{ order: CustomerOrderRecord; customerId: string; emailSent?: boolean }>("/orders/whatsapp", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  subscribeNewsletter: (email: string) =>
    request<{ message: string }>("/newsletter", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  // Admin API
  adminLogin: async (email: string, password: string) => {
    const res = await request<{ token: string; email: string }>("/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setStoredAdminToken(res.token);
    return res;
  },

  getAdminOverview: () => request<AdminOverview>("/admin/overview"),

  uploadProductImage: async (file: File) => {
    const webpFile = await convertImageFileToWebp(file);
    const formData = new FormData();
    formData.append("image", webpFile);
    return request<{
      imageUrl: string;
      filename: string;
      size: number;
      originalSize?: number;
      savedPercent?: number;
      format?: string;
      storedIn?: string;
    }>("/admin/upload", {
      method: "POST",
      body: formData,
    });
  },

  createProduct: (payload: Partial<Product>) =>
    request<{ product: Product }>("/admin/products", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateProduct: (id: string, payload: Partial<Product>) =>
    request<{ product: Product }>(`/admin/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  deleteProduct: (id: string) =>
    request<{ deleted: boolean }>(`/admin/products/${id}`, {
      method: "DELETE",
    }),

  bulkImportProducts: (products: Array<Partial<Product>>) =>
    request<{ imported: number; products: Product[] }>("/admin/products/bulk", {
      method: "POST",
      body: JSON.stringify({ products }),
    }),

  createCategory: (payload: Partial<MainCategory>) =>
    request<{ category: MainCategory }>("/admin/categories", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  deleteCategory: (slug: string) =>
    request<{ deleted: boolean }>(`/admin/categories/${encodeURIComponent(slug)}`, {
      method: "DELETE",
    }),

  addSubcategory: (categorySlug: string, name: string, parentSubSlug?: string) =>
    request<{ category: MainCategory }>(`/admin/categories/${encodeURIComponent(categorySlug)}/subcategories`, {
      method: "POST",
      body: JSON.stringify({ name, parentSubSlug }),
    }),

  updateSubcategory: (categorySlug: string, subSlug: string, name: string) =>
    request<{ category: MainCategory }>(
      `/admin/categories/${encodeURIComponent(categorySlug)}/subcategories/${encodeURIComponent(subSlug)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ name }),
      }
    ),

  deleteSubcategory: (categorySlug: string, subSlug: string) =>
    request<{ category: MainCategory }>(
      `/admin/categories/${encodeURIComponent(categorySlug)}/subcategories/${encodeURIComponent(subSlug)}`,
      {
        method: "DELETE",
      }
    ),

  getAdminInquiries: () => request<{ inquiries: BulkInquiryRecord[] }>("/admin/inquiries"),

  updateInquiryStatus: (id: string, status: BulkInquiryRecord["status"]) =>
    request<{ inquiry: BulkInquiryRecord }>(`/admin/inquiries/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  getAdminNewsletter: () =>
    request<{ subscribers: Array<{ email: string; subscribedAt: string }> }>("/admin/newsletter"),

  getAdminBanners: () => request<{ banners: Banner[] }>("/admin/banners"),

  createBanner: (payload: Partial<Banner>) =>
    request<{ banner: Banner }>("/admin/banners", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateBanner: (id: string, payload: Partial<Banner>) =>
    request<{ banner: Banner }>(`/admin/banners/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  deleteBanner: (id: string) =>
    request<{ deleted: boolean }>(`/admin/banners/${id}`, {
      method: "DELETE",
    }),

  getAdminAnnouncements: () =>
    request<{ announcements: AnnouncementItem[] }>("/admin/announcements"),

  createAnnouncement: (payload: Partial<AnnouncementItem>) =>
    request<{ announcement: AnnouncementItem }>("/admin/announcements", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateAnnouncement: (id: string, payload: Partial<AnnouncementItem>) =>
    request<{ announcement: AnnouncementItem }>(`/admin/announcements/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  deleteAnnouncement: (id: string) =>
    request<{ deleted: boolean }>(`/admin/announcements/${id}`, {
      method: "DELETE",
    }),

  // Customer Auth (5% Member Discount)
  customerRegister: async (payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
  }) => {
    const res = await request<{ token: string; user: CustomerUser }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setStoredCustomerToken(res.token);
    return res;
  },

  customerLogin: async (payload: { email: string; password: string }) => {
    const res = await request<{ token: string; user: CustomerUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setStoredCustomerToken(res.token);
    return res;
  },

  customerGoogleLogin: async (credential: string) => {
    const res = await request<{ token: string; user: CustomerUser }>("/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential }),
    });
    setStoredCustomerToken(res.token);
    return res;
  },

  getCustomerMe: async () => {
    const token = getStoredCustomerToken();
    if (!token) return null;
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      setStoredCustomerToken(null);
      return null;
    }
    const data = (await res.json()) as { user: CustomerUser };
    return data.user;
  },

  // Admin Category Image & Video Reels
  updateCategoryDetails: (slug: string, payload: Partial<MainCategory>) =>
    request<{ category: MainCategory }>(`/admin/categories/${slug}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  uploadVideoFile: (file: File) => {
    const formData = new FormData();
    formData.append("video", file);
    return request<{ videoUrl: string; filename: string; size: number }>(
      "/admin/upload-video",
      {
        method: "POST",
        body: formData,
      }
    );
  },

  getAdminVideos: () => request<{ videos: VideoReel[] }>("/admin/videos"),

  createVideoReel: (payload: Partial<VideoReel>) =>
    request<{ video: VideoReel }>("/admin/videos", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateVideoReel: (id: string, payload: Partial<VideoReel>) =>
    request<{ video: VideoReel }>(`/admin/videos/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  deleteVideoReel: (id: string) =>
    request<{ deleted: boolean }>(`/admin/videos/${id}`, {
      method: "DELETE",
    }),

  // Admin Testimonials
  getAdminTestimonials: () => request<{ testimonials: Testimonial[] }>("/admin/testimonials"),

  createTestimonial: (payload: Partial<Testimonial>) =>
    request<{ testimonial: Testimonial }>("/admin/testimonials", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateTestimonial: (id: string, payload: Partial<Testimonial>) =>
    request<{ testimonial: Testimonial }>(`/admin/testimonials/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  deleteTestimonial: (id: string) =>
    request<{ deleted: boolean }>(`/admin/testimonials/${id}`, {
      method: "DELETE",
    }),

  // Admin Inventory by SKU
  updateInventoryBySku: (
    sku: string,
    payload: { stockQty?: number; inStock?: boolean; price?: number; minOrderQty?: number }
  ) =>
    request<{ product: Product }>(`/admin/inventory/${encodeURIComponent(sku)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  bulkUpdateInventoryBySku: (
    items: Array<{ sku: string; stockQty: number; price?: number }>
  ) =>
    request<{ updatedCount: number; notFoundSkus: string[] }>("/admin/inventory/bulk", {
      method: "POST",
      body: JSON.stringify({ items }),
    }),

  reorderCategories: (orderedSlugs: string[]) =>
    request<{ categories: MainCategory[] }>("/admin/categories/reorder", {
      method: "POST",
      body: JSON.stringify({ orderedSlugs }),
    }),

  reorderProducts: (orderedIds: string[]) =>
    request<{ products: Product[] }>("/admin/products/reorder", {
      method: "POST",
      body: JSON.stringify({ orderedIds }),
    }),

  getAdminCustomers: () =>
    request<{
      summary: AdminCustomersSummary;
      customers: AdminCustomerRecord[];
    }>("/admin/customers"),

  updateAdminCustomerOrderStatus: (
    customerId: string,
    orderId: string,
    status: CustomerOrderRecord["status"]
  ) =>
    request<{ customer: AdminCustomerRecord }>(
      `/admin/customers/${encodeURIComponent(customerId)}/orders/${encodeURIComponent(orderId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }
    ),

  getAdminSettings: () =>
    request<{ settings: { memberDiscountPercent: number; updatedAt: string } }>("/admin/settings"),

  updateAdminSettings: (payload: { memberDiscountPercent: number }) =>
    request<{ settings: { memberDiscountPercent: number; updatedAt: string } }>("/admin/settings", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  getAdminCombos: () => request<{ combos: ComboPreset[] }>("/admin/combos"),

  createAdminCombo: (payload: Partial<ComboPreset>) =>
    request<{ combo: ComboPreset }>("/admin/combos", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateAdminCombo: (id: string, patch: Partial<ComboPreset>) =>
    request<{ combo: ComboPreset }>(`/admin/combos/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),

  deleteAdminCombo: (id: string) =>
    request<{ deleted: boolean }>(`/admin/combos/${id}`, { method: "DELETE" }),

  // Choco Photocover Flagship API
  getPhotocover: () => request<PhotocoverPayload>("/photocover"),

  getAdminPhotocover: () => request<PhotocoverPayload>("/admin/photocover"),

  createPhotocoverCategory: (payload: Partial<PhotocoverCategory>) =>
    request<{ category: PhotocoverCategory }>("/admin/photocover/categories", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updatePhotocoverCategory: (id: string, patch: Partial<PhotocoverCategory>) =>
    request<{ category: PhotocoverCategory }>(
      `/admin/photocover/categories/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(patch),
      }
    ),

  deletePhotocoverCategory: (id: string) =>
    request<{ deleted: boolean }>(
      `/admin/photocover/categories/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    ),

  reorderPhotocoverCategories: (orderedIds: string[]) =>
    request<{ categories: PhotocoverCategory[] }>("/admin/photocover/categories/reorder", {
      method: "POST",
      body: JSON.stringify({ orderedIds }),
    }),

  createPhotocoverProduct: (payload: Partial<PhotocoverProduct>) =>
    request<{ product: PhotocoverProduct }>("/admin/photocover/products", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updatePhotocoverProduct: (id: string, patch: Partial<PhotocoverProduct>) =>
    request<{ product: PhotocoverProduct }>(
      `/admin/photocover/products/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(patch),
      }
    ),

  deletePhotocoverProduct: (id: string) =>
    request<{ deleted: boolean }>(
      `/admin/photocover/products/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    ),

  reorderPhotocoverProducts: (orderedIds: string[]) =>
    request<{ products: PhotocoverProduct[] }>("/admin/photocover/products/reorder", {
      method: "POST",
      body: JSON.stringify({ orderedIds }),
    }),
};
