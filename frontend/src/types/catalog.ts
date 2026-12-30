export interface SubCategoryNode {
  slug: string;
  name: string;
  description?: string;
  children?: SubCategoryNode[];
}

export interface MainCategory {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  iconKey: string;
  imageUrl?: string;
  featured: boolean;
  displayOrder: number;
  subcategoryCount: number;
  productCount: number;
  subcategories: SubCategoryNode[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  sku: string;
  categorySlug: string;
  subcategorySlug: string;
  occasionSlugs: string[];
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  unitLabel: string;
  minOrderQty: number;
  customisable: boolean;
  customisationOptions: string[];
  bestseller: boolean;
  featured: boolean;
  rating: number;
  reviewCount: number;
  dispatchDays: string;
  imageUrl?: string;
  secondaryImageUrl?: string;
  images?: string[];
  visualType:
    | "photocover-chocolate"
    | "chocolate-box"
    | "photo-frame"
    | "resin-frame"
    | "kids-kit"
    | "stationery-set"
    | "potli-bag"
    | "steel-gift"
    | "tamboolam-set"
    | "brass-diya"
    | "jewellery-box"
    | "gift-hamper"
    | "combo-set"
    | "gift-packaging";
  badgeText?: string;
  highlights: string[];
  wholesaleSlabs?: Array<{ rangeLabel: string; rateNote: string; price?: number }>;
  stockQty?: number;
  displayOrder?: number;
  inStock: boolean;
}

export interface StoreInfo {
  brandName: string;
  tagline: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutSummary: string;
  storyHeadline: string;
  storyParagraphs: string[];
  established: string;
  happyCustomersCount: number;
  happyCustomersLabel: string;
  panIndiaDelivery: string;
  signatureProductTitle: string;
  signatureProductDescription: string;
  offerings: string[];
  promisePillars: Array<{
    title: string;
    description: string;
    iconKey: string;
  }>;
  closingStatement: string;
  contact: {
    email: string;
    phone: string;
    whatsapp: string;
    location: string;
    businessHours: string;
  };
}

export interface Testimonial {
  id: string;
  author: string;
  city: string;
  occasion: string;
  quote: string;
  rating: number;
  avatarUrl?: string;
  isActive?: boolean;
  displayOrder?: number;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  badgeText?: string;
  ctaLabel?: string;
  navigationTarget: string;
  desktopImageUrl?: string;
  tabletImageUrl?: string;
  mobileImageUrl?: string;
  showTextOverlay?: boolean;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
}

export interface AnnouncementItem {
  id: string;
  text: string;
  linkTarget?: string;
  ctaLabel?: string;
  displayOrder: number;
  isActive: boolean;
}

export interface VideoReel {
  id: string;
  title: string;
  subtitle: string;
  thumbnailUrl?: string;
  videoUrl?: string;
  instagramUrl?: string;
  linkedProductSlug?: string;
  linkedCategorySlug?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
}

export interface CustomerOrderItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  customisationNote?: string;
}

export interface CustomerOrderRecord {
  orderId: string;
  source: "whatsapp-checkout" | "whatsapp-inquiry" | "bulk-inquiry" | "combo-builder";
  items: CustomerOrderItem[];
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  estimatedQuantity: number;
  occasion?: string;
  eventDate?: string;
  notes?: string;
  status: "received" | "quoted" | "confirmed" | "completed";
  createdAt: string;
}

export interface CustomerActiveCartSnapshot {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  updatedAt: string;
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  authProvider?: "email" | "google" | "guest";
  createdAt: string;
}

export interface AdminCustomerRecord extends CustomerUser {
  cartSessionIds: string[];
  activeCart: CustomerActiveCartSnapshot;
  orders: CustomerOrderRecord[];
  totalOrdersCount: number;
  totalPurchasedValue: number;
  lastActivityAt: string;
}

export interface AdminCustomersSummary {
  totalCustomers: number;
  registeredCount: number;
  activeCartCustomersCount: number;
  totalOrdersCount: number;
  totalPurchasedValue: number;
}

export interface ComboElementItem {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  description?: string;
  isActive: boolean;
}

export interface ComboPreset {
  id: string;
  title: string;
  subtitle?: string;
  badgeText?: string;
  minBoxQty: number;
  displayOrder: number;
  isActive: boolean;
  elements: ComboElementItem[];
  createdAt: string;
}

export interface TrustHighlightItem {
  value: string;
  label: string;
}

export interface HomePayload {
  storeInfo: StoreInfo;
  config: {
    whatsappNumber: string;
    memberDiscountPercent: number;
    trustHighlights?: TrustHighlightItem[];
    googleClientId?: string;
  };
  banners: Banner[];
  announcements: AnnouncementItem[];
  videos: VideoReel[];
  comboPresets?: ComboPreset[];
  metrics: {
    happyCustomers: number;
    mainCategoriesCount: number;
    subcategoriesCount: number;
    establishedYear: number;
    averageRating: number;
  };
  signatureProduct: Product;
  categories: MainCategory[];
  occasionGroups: SubCategoryNode[];
  bestsellers: Product[];
  featuredProducts: Product[];
  testimonials: Testimonial[];
}

export interface CartItem {
  id: string;
  productId: string;
  slug: string;
  name: string;
  unitPrice: number;
  quantity: number;
  customisationNote?: string;
  visualType: Product["visualType"];
  unitLabel: string;
}

export interface Cart {
  cartId: string;
  items: CartItem[];
  subtotal: number;
  totalItems: number;
  updatedAt: string;
}

export interface BulkInquiryPayload {
  name: string;
  phone: string;
  email?: string;
  occasion: string;
  categoryInterest: string;
  estimatedQuantity: number;
  eventDate?: string;
  budgetPerGift?: string;
  notes?: string;
}

export interface BulkInquiryRecord extends BulkInquiryPayload {
  id: string;
  status: "received" | "quoted" | "confirmed" | "completed";
  createdAt: string;
}

export interface AdminOverview {
  database: {
    connected: boolean;
    engine: "mongodb" | "runtime-fallback";
    uri: string;
  };
  metrics: {
    totalProducts: number;
    bestsellerCount: number;
    totalCategories: number;
    totalSubcategories: number;
    totalInquiries: number;
    pendingInquiries: number;
    newsletterCount: number;
    uploadedImagesCount: number;
    activeBannersCount?: number;
    activeAnnouncementsCount?: number;
    activeVideosCount?: number;
    customersCount?: number;
  };
  recentInquiries: BulkInquiryRecord[];
}

export type AdminPermissionKey =
  | "overview"
  | "banners"
  | "videos"
  | "announcements"
  | "products"
  | "inventory"
  | "bulk-import"
  | "categories"
  | "combos"
  | "testimonials"
  | "customers"
  | "inquiries"
  | "newsletter";

export type AdminActionKey = "read" | "write" | "edit" | "delete";

export interface AdminModuleAccess {
  read: boolean;
  write: boolean;
  edit: boolean;
  delete: boolean;
}

export type AdminPermissionsMap = Partial<
  Record<AdminPermissionKey, AdminModuleAccess>
>;

export interface AdminSessionUser {
  id: string;
  loginId: string;
  name: string;
  role: "master" | "employee";
  position: string;
  permissions: AdminPermissionKey[];
  permissionAccess: AdminPermissionsMap;
}

export interface AdminEmployeeRecord {
  id: string;
  name: string;
  loginId: string;
  position: string;
  permissions: AdminPermissionKey[];
  permissionAccess: AdminPermissionsMap;
  isActive: boolean;
  createdBy: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}
