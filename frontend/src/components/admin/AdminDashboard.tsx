import { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Boxes,
  ClipboardList,
  Crop,
  Database,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Film,
  FolderTree,
  Gift,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Megaphone,
  MessageSquareQuote,
  Package,
  Pencil,
  Percent,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import type {
  AdminCustomerRecord,
  AdminCustomersSummary,
  AdminOverview,
  AnnouncementItem,
  Banner,
  BulkInquiryRecord,
  ComboPreset,
  MainCategory,
  Product,
  Testimonial,
  VideoReel,
} from "@/types/catalog";
import { api, getStoredAdminToken, setStoredAdminToken } from "@/lib/api";
import { ProductVisual } from "@/components/ProductVisual";
import { AdminAnnouncementManager } from "@/components/admin/AdminAnnouncementManager";
import { AdminBannerManager } from "@/components/admin/AdminBannerManager";
import { AdminBulkImport } from "@/components/admin/AdminBulkImport";
import { AdminComboManager } from "@/components/admin/AdminComboManager";
import { AdminCustomerManager } from "@/components/admin/AdminCustomerManager";
import { AdminInventoryManager } from "@/components/admin/AdminInventoryManager";
import {
  AdminPreviewModal,
  type AdminPreviewTarget,
} from "@/components/admin/AdminPreviewModal";
import { AdminProductDialog } from "@/components/admin/AdminProductDialog";
import { AdminTestimonialManager } from "@/components/admin/AdminTestimonialManager";
import { AdminVideoManager } from "@/components/admin/AdminVideoManager";
import { ImageCropModal } from "@/components/admin/ImageCropModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PaginationBar } from "@/components/ui/pagination-bar";
import {
  getStorefrontBaseUrl,
  openOnLiveFrontend,
  setStorefrontBaseUrl,
} from "@/lib/storefrontUrl";
import { cn, formatINR, resolveMediaUrl } from "@/lib/utils";

type AdminTab =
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

const ADMIN_PAGE_SIZE = 30;

interface AdminDashboardProps {
  onBackToStorefront?: () => void;
}

export function AdminDashboard({ onBackToStorefront }: AdminDashboardProps) {
  const [token, setToken] = useState<string | null>(() => getStoredAdminToken());
  const [email, setEmail] = useState("admin@sabireturngifts.com");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [loading, setLoading] = useState(false);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<MainCategory[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [videos, setVideos] = useState<VideoReel[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [inquiries, setInquiries] = useState<BulkInquiryRecord[]>([]);
  const [combos, setCombos] = useState<ComboPreset[]>([]);
  const [offerPercent, setOfferPercent] = useState<number>(5);
  const [savingOffer, setSavingOffer] = useState(false);
  const [offerMsg, setOfferMsg] = useState<string | null>(null);
  const [customers, setCustomers] = useState<AdminCustomerRecord[]>([]);
  const [customersSummary, setCustomersSummary] =
    useState<AdminCustomersSummary | null>(null);
  const [subscribers, setSubscribers] = useState<
    Array<{ email: string; subscribedAt: string }>
  >([]);

  const [productSearch, setProductSearch] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("all");
  const [productSubcategoryFilter, setProductSubcategoryFilter] = useState("all");
  const [productPage, setProductPage] = useState(1);
  const [categoryPage, setCategoryPage] = useState(1);
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [newSubCategoryName, setNewSubCategoryName] = useState("");
  const [targetCategorySlug, setTargetCategorySlug] = useState("chocolates-sweets");
  const [categoryMsg, setCategoryMsg] = useState<string | null>(null);
  const [catCropOpen, setCatCropOpen] = useState(false);
  const [catCropFile, setCatCropFile] = useState<File | null>(null);
  const [catCropSlug, setCatCropSlug] = useState<string>("");
  const [previewTarget, setPreviewTarget] = useState<AdminPreviewTarget | null>(null);
  const [storefrontUrlInput, setStorefrontUrlInput] = useState<string>(() =>
    getStorefrontBaseUrl()
  );
  const [editingFrontendUrl, setEditingFrontendUrl] = useState(false);

  const handleOpenFrontendUrl = (relativePath = "/") => {
    if (openOnLiveFrontend(relativePath)) return;
    if (onBackToStorefront && relativePath === "/") {
      onBackToStorefront();
      return;
    }
    setEditingFrontendUrl(true);
  };

  useEffect(() => {
    document.title = "Sabi Return Gifts | Backend Management";
  }, []);

  const loadDashboardData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [
        ovRes,
        prodRes,
        catRes,
        banRes,
        vidRes,
        testRes,
        annRes,
        inqRes,
        custRes,
        newsRes,
        combosRes,
        settingsRes,
      ] = await Promise.all([
        api.getAdminOverview(),
        api.getProducts({}),
        api.getCategories(),
        api.getAdminBanners(),
        api.getAdminVideos(),
        api.getAdminTestimonials(),
        api.getAdminAnnouncements(),
        api.getAdminInquiries(),
        api.getAdminCustomers(),
        api.getAdminNewsletter(),
        api.getAdminCombos(),
        api.getAdminSettings(),
      ]);
      setOverview(ovRes);
      setProducts(prodRes.products);
      setCategories(catRes.categories);
      setBanners(banRes.banners);
      setVideos(vidRes.videos);
      setTestimonials(testRes.testimonials);
      setAnnouncements(annRes.announcements);
      setInquiries(inqRes.inquiries);
      setCustomers(custRes.customers);
      setCustomersSummary(custRes.summary);
      setSubscribers(newsRes.subscribers);
      setCombos(combosRes.combos);
      setOfferPercent(settingsRes.settings.memberDiscountPercent);
    } catch (err) {
      if (err instanceof Error && err.message.toLowerCase().includes("auth")) {
        setStoredAdminToken(null);
        setToken(null);
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoggingIn(true);
    try {
      const res = await api.adminLogin(email, password);
      setToken(res.token);
      setPassword("");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setStoredAdminToken(null);
    setToken(null);
  };

  const handleDeleteProduct = async (product: Product) => {
    await api.deleteProduct(product.id);
    await loadDashboardData();
  };

  const handleAddSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubCategoryName.trim()) return;
    setCategoryMsg(null);
    await api.addSubcategory(targetCategorySlug, newSubCategoryName.trim());
    setNewSubCategoryName("");
    setCategoryMsg("Sub-category added successfully.");
    await loadDashboardData();
  };

  const handleInquiryStatusChange = async (
    id: string,
    status: BulkInquiryRecord["status"]
  ) => {
    await api.updateInquiryStatus(id, status);
    await loadDashboardData();
  };

  const handleMoveProduct = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= products.length) return;
    const next = [...products];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    setProducts(next);
    await api.reorderProducts(next.map((p) => p.id));
    await loadDashboardData();
  };

  const handleMoveCategory = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= categories.length) return;
    const next = [...categories];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    setCategories(next);
    await api.reorderCategories(next.map((c) => c.slug));
    await loadDashboardData();
  };

  if (!token) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-4">
        <div className="w-full max-w-md rounded-lg border border-[#E8DDD7] bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E8DDD7] pb-5">
            <div className="flex items-center gap-2">
              <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#D4A437] bg-[#0e0b09] p-0.5 shadow-xs">
                <img
                  src="/images/logo-sr-gold.jpg"
                  alt="SR Gold Monogram"
                  className="h-full w-full rounded-full object-contain object-center"
                />
              </div>
              <span className="font-heading text-xl font-bold text-[#461133]">
                Sabi Return Gifts
              </span>
            </div>
            <Badge variant="pink">Admin Portal</Badge>
          </div>

          <div className="mt-6">
            <div className="flex items-center gap-2 text-[#1D2938]">
              <Lock className="size-4 text-[#25364A]" />
              <h1 className="font-heading text-xl font-bold">
                Catalog &amp; Store Management
              </h1>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#58636D]">
              Sign in with your administrator credentials configured in{" "}
              <code className="rounded bg-[#EEF0F2] px-1 py-0.5 text-[#1D2938]">
                backend/.env
              </code>{" "}
              to upload products, manage images, and review bulk inquiries.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#1D2938]">
                Administrator Email
              </label>
              <Input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className="block text-xs font-semibold text-[#1D2938]">
                Password
              </label>
              <Input
                id="admin-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="mt-1"
              />
            </div>

            {authError && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {authError}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loggingIn}>
              {loggingIn ? "Signing In..." : "Sign In to Dashboard"}
            </Button>
          </form>

          {onBackToStorefront && (
            <div className="mt-6 border-t border-[#E2E5E8] pt-4 text-center">
              <button
                type="button"
                onClick={onBackToStorefront}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#25364A] hover:underline"
              >
                <ArrowLeft className="size-3.5" />
                Return to Public Storefront
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const selectedFilterCategory =
    productCategoryFilter === "all"
      ? null
      : categories.find((c) => c.slug === productCategoryFilter) ?? null;

  const filteredProducts = products.filter((p) => {
    const matchesCat =
      productCategoryFilter === "all" || p.categorySlug === productCategoryFilter;
    const matchesSub =
      productSubcategoryFilter === "all" ||
      p.subcategorySlug === productSubcategoryFilter;
    const q = productSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.subcategorySlug.toLowerCase().includes(q);
    return matchesCat && matchesSub && matchesSearch;
  });

  const safeProductPage = Math.min(
    productPage,
    Math.max(1, Math.ceil(filteredProducts.length / ADMIN_PAGE_SIZE))
  );
  const paginatedProducts = filteredProducts.slice(
    (safeProductPage - 1) * ADMIN_PAGE_SIZE,
    safeProductPage * ADMIN_PAGE_SIZE
  );

  const safeCategoryPage = Math.min(
    categoryPage,
    Math.max(1, Math.ceil(categories.length / ADMIN_PAGE_SIZE))
  );
  const paginatedCategories = categories.slice(
    (safeCategoryPage - 1) * ADMIN_PAGE_SIZE,
    safeCategoryPage * ADMIN_PAGE_SIZE
  );

  const handleSaveOfferPercent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingOffer(true);
    setOfferMsg(null);
    try {
      const res = await api.updateAdminSettings({
        memberDiscountPercent: offerPercent,
      });
      setOfferPercent(res.settings.memberDiscountPercent);
      setOfferMsg(`Saved ${res.settings.memberDiscountPercent}% Sign-In Member Offer.`);
    } finally {
      setSavingOffer(false);
    }
  };

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "banners", label: "Hero Banners", icon: ImageIcon, badge: banners.length },
    { id: "videos", label: "Video Reels", icon: Film, badge: videos.length },
    {
      id: "announcements",
      label: "Announcement Bar",
      icon: Megaphone,
      badge: announcements.length,
    },
    { id: "products", label: "Products & Uploads", icon: Package, badge: products.length },
    { id: "inventory", label: "Inventory (SKU)", icon: Boxes, badge: products.length },
    { id: "bulk-import", label: "Bulk CSV / JSON", icon: FileSpreadsheet },
    { id: "categories", label: "Categories", icon: FolderTree, badge: categories.length },
    { id: "combos", label: "Build a Combo", icon: Gift, badge: combos.length },
    { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote, badge: testimonials.length },
    { id: "customers", label: "Customers & Orders", icon: Users, badge: customers.length },
    {
      id: "inquiries",
      label: "Bulk Inquiries",
      icon: ClipboardList,
      badge: overview?.metrics.pendingInquiries,
    },
    { id: "newsletter", label: "Subscribers", icon: Mail, badge: subscribers.length },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-[#FDFBF7] text-[#374151]">
      {/* Fixed Left Sidebar */}
      <aside className="hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-[#E8DDD7] bg-white lg:flex">
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="shrink-0 border-b border-[#E8DDD7] px-5 py-4">
            <div className="flex items-center gap-2">
              <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#D4A437] bg-[#0e0b09] p-0.5 shadow-xs">
                <img
                  src="/images/logo-sr-gold.jpg"
                  alt="SR Gold Monogram"
                  className="h-full w-full rounded-full object-contain object-center"
                />
              </div>
              <span className="font-heading text-lg font-bold tracking-tight text-[#461133]">
                Sabi Return Gifts
              </span>
            </div>
            <div className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
              Backend Management
            </div>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2.5 text-left text-xs font-semibold transition-colors",
                    active
                      ? "bg-[#5B1842] text-white"
                      : "text-[#374151] hover:bg-[#F8ECE8] hover:text-[#461133]"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="size-4 shrink-0" />
                    {item.label}
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={cn(
                        "rounded-sm px-1.5 py-0.5 text-[10px] font-bold",
                        active ? "bg-white/20 text-white" : "bg-[#F8ECE8] text-[#461133]"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-[#E2E5E8] p-4">
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start"
            onClick={() => handleOpenFrontendUrl("/")}
          >
            <ExternalLink className="size-3.5" />
            View Live Frontend
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-[#58636D]"
            onClick={handleLogout}
          >
            <LogOut className="size-3.5" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Fixed-Header + Scrollable Workspace */}
      <div className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#E2E5E8] bg-white px-6 py-3.5">
          <div className="flex items-center gap-3">
            <h1 className="font-heading text-lg font-bold text-[#1D2938]">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
            {overview && (
              <Badge variant={overview.database.connected ? "default" : "pink"}>
                <Database className="mr-1 size-3" />
                {overview.database.connected
                  ? "MongoDB Connected"
                  : "Runtime Store (MongoDB Offline)"}
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleOpenFrontendUrl("/")}
            >
              <ExternalLink className="size-3.5" />
              Preview Frontend
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadDashboardData()}
              disabled={loading}
            >
              <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
              Refresh
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setEditingProduct(null);
                setProductDialogOpen(true);
              }}
            >
              <Plus className="size-3.5" />
              Upload Product
            </Button>
          </div>
        </header>

        {editingFrontendUrl && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const saved = setStorefrontBaseUrl(storefrontUrlInput);
              setEditingFrontendUrl(false);
              if (saved) openOnLiveFrontend("/");
            }}
            className="flex flex-wrap items-center gap-2 border-b border-[#E2E5E8] bg-[#FDFBF7] px-6 py-2.5"
          >
            <span className="text-xs font-semibold text-[#461133]">
              Cloudflare Frontend URL:
            </span>
            <Input
              value={storefrontUrlInput}
              onChange={(e) => setStorefrontUrlInput(e.target.value)}
              placeholder="https://sabireturngifts.pages.dev"
              className="h-8 max-w-sm text-xs"
            />
            <Button type="submit" size="sm">
              Save &amp; Open
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setEditingFrontendUrl(false)}
            >
              Cancel
            </Button>
          </form>
        )}

        {/* Mobile Tab Strip */}
        <div className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-[#E2E5E8] bg-[#FAF9F6] px-4 py-2 lg:hidden">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold",
                activeTab === item.id
                  ? "bg-[#25364A] text-white"
                  : "border border-[#E2E5E8] bg-white text-[#374151]"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <main className="flex-1 overflow-y-auto p-6">
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && overview && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-lg border border-[#E2E5E8] bg-white p-5">
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#58636D]">
                    Total Catalog Products
                  </div>
                  <div className="mt-2 font-heading text-3xl font-bold text-[#1D2938]">
                    {overview.metrics.totalProducts}
                  </div>
                  <div className="mt-1 text-xs text-[#58636D]">
                    {overview.metrics.bestsellerCount} marked as bestsellers
                  </div>
                </div>

                <div className="rounded-lg border border-[#E2E5E8] bg-white p-5">
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#58636D]">
                    Categories &amp; Sub-Categories
                  </div>
                  <div className="mt-2 font-heading text-3xl font-bold text-[#1D2938]">
                    {overview.metrics.totalCategories}
                  </div>
                  <div className="mt-1 text-xs text-[#58636D]">
                    {overview.metrics.totalSubcategories} nested sub-categories
                  </div>
                </div>

                <div className="rounded-lg border border-[#E2E5E8] bg-[#F5E9EC] p-5">
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#1D2938]">
                    Pending Bulk Inquiries
                  </div>
                  <div className="mt-2 font-heading text-3xl font-bold text-[#1D2938]">
                    {overview.metrics.pendingInquiries}
                  </div>
                  <div className="mt-1 text-xs text-[#374151]">
                    {overview.metrics.totalInquiries} total quote requests
                  </div>
                </div>

                <div className="rounded-lg border border-[#E2E5E8] bg-white p-5">
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#58636D]">
                    WebP Media &amp; Customers
                  </div>
                  <div className="mt-2 font-heading text-3xl font-bold text-[#1D2938]">
                    {overview.metrics.uploadedImagesCount}
                  </div>
                  <div className="mt-1 text-xs text-[#58636D]">
                    WebP assets • {customers.length} customers •{" "}
                    {overview.metrics.newsletterCount} subscribers
                  </div>
                </div>
              </div>

              {/* Member Sign-In Offer Percentage Manager */}
              <form
                onSubmit={handleSaveOfferPercent}
                className="flex flex-col justify-between gap-4 rounded-lg border border-[#D4A437]/40 bg-white p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#78350F]">
                    <Percent className="size-5" />
                  </div>
                  <div>
                    <h2 className="font-heading text-base font-bold text-[#1D2938]">
                      Signed-In Member Offer Percentage
                    </h2>
                    <p className="mt-0.5 text-xs text-[#58636D]">
                      Controls the automatic discount % shown on Header badges, Product Member
                      Prices, Sign-In modal, and Cart Checkout across the storefront.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5">
                    <Input
                      type="number"
                      min={0}
                      max={50}
                      step={0.5}
                      value={offerPercent}
                      onChange={(e) => setOfferPercent(Number(e.target.value) || 0)}
                      aria-label="Member discount percentage"
                      className="h-9 w-24 text-center font-bold"
                    />
                    <span className="text-xs font-bold text-[#461133]">% OFF</span>
                  </div>
                  <Button type="submit" size="sm" disabled={savingOffer}>
                    {savingOffer ? "Saving..." : "Save Offer %"}
                  </Button>
                  {offerMsg && (
                    <span className="text-xs font-semibold text-[#178E46]">{offerMsg}</span>
                  )}
                </div>
              </form>

              {/* Quick Actions */}
              <div className="rounded-lg border border-[#E2E5E8] bg-white p-6">
                <h2 className="font-heading text-base font-bold text-[#1D2938]">
                  Quick Data Management Actions
                </h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setActiveTab("banners")}
                  >
                    <ImageIcon className="size-4" />
                    Upload Desktop/Tablet/Mobile Banners
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setActiveTab("videos")}
                  >
                    <Film className="size-4" />
                    Upload Return Gift Video Reels
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setActiveTab("announcements")}
                  >
                    <Megaphone className="size-4" />
                    Edit Top Announcement Runner
                  </Button>
                  <Button
                    onClick={() => {
                      setEditingProduct(null);
                      setProductDialogOpen(true);
                    }}
                  >
                    <Plus className="size-4" />
                    Add Single Product with Photo
                  </Button>
                  <Button variant="outline" onClick={() => setActiveTab("bulk-import")}>
                    <FileSpreadsheet className="size-4" />
                    Bulk Import CSV / JSON
                  </Button>
                  <Button variant="outline" onClick={() => setActiveTab("categories")}>
                    <FolderTree className="size-4" />
                    Manage Sub-Categories
                  </Button>
                  <Button variant="softPink" onClick={() => setActiveTab("inquiries")}>
                    <ClipboardList className="size-4" />
                    Review Quote Inquiries
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* BANNERS TAB */}
          {activeTab === "banners" && (
            <AdminBannerManager
              banners={banners}
              categories={categories}
              onRefresh={loadDashboardData}
            />
          )}

          {/* VIDEOS TAB */}
          {activeTab === "videos" && (
            <AdminVideoManager
              videos={videos}
              products={products}
              categories={categories}
              onRefresh={loadDashboardData}
            />
          )}

          {/* ANNOUNCEMENTS TAB */}
          {activeTab === "announcements" && (
            <AdminAnnouncementManager
              announcements={announcements}
              onRefresh={loadDashboardData}
            />
          )}

          {/* PRODUCTS TAB */}
          {activeTab === "products" && (
            <div className="space-y-4">
              <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#E2E5E8] bg-white p-4 sm:flex-row sm:items-center">
                <div className="relative flex-1 sm:max-w-sm">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#58636D]" />
                  <Input
                    value={productSearch}
                    onChange={(e) => {
                      setProductSearch(e.target.value);
                      setProductPage(1);
                    }}
                    placeholder="Search by product name or SKU..."
                    className="h-9 pl-9 text-xs"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={productCategoryFilter}
                    onChange={(e) => {
                      setProductCategoryFilter(e.target.value);
                      setProductSubcategoryFilter("all");
                      setProductPage(1);
                    }}
                    aria-label="Filter by main category"
                    className="h-9 rounded-md border border-[#E2E5E8] bg-white px-3 text-xs font-medium text-[#1D2938]"
                  >
                    <option value="all">All Gift Categories</option>
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>

                  {selectedFilterCategory && (
                    <select
                      value={productSubcategoryFilter}
                      onChange={(e) => {
                        setProductSubcategoryFilter(e.target.value);
                        setProductPage(1);
                      }}
                      aria-label="Filter by sub-category"
                      className="h-9 rounded-md border border-[#5B1842]/35 bg-[#FDFBF7] px-3 text-xs font-medium text-[#461133]"
                    >
                      <option value="all">
                        All Sub-Categories ({selectedFilterCategory.subcategories.length})
                      </option>
                      {selectedFilterCategory.subcategories.map((sub) => (
                        <option key={sub.slug} value={sub.slug}>
                          {sub.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border border-[#E2E5E8] bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E2E5E8] bg-[#EEF0F2] text-[#1D2938]">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Order</th>
                      <th className="px-4 py-3 font-semibold">Preview</th>
                      <th className="px-4 py-3 font-semibold">Product &amp; SKU</th>
                      <th className="px-4 py-3 font-semibold">Category</th>
                      <th className="px-4 py-3 font-semibold">Price / MOQ</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E5E8]">
                    {paginatedProducts.map((p) => {
                      const fullIdx = products.findIndex((item) => item.id === p.id);
                      const canReorder =
                        !productSearch.trim() &&
                        productCategoryFilter === "all" &&
                        productSubcategoryFilter === "all";
                      return (
                      <tr key={p.id} className="hover:bg-[#FAF9F6]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <span className="min-w-6 font-mono text-[11px] font-bold text-[#5B1842]">
                              #{fullIdx + 1}
                            </span>
                            {canReorder && (
                              <div className="flex flex-col gap-0.5">
                                <button
                                  type="button"
                                  disabled={fullIdx <= 0}
                                  onClick={() => void handleMoveProduct(fullIdx, -1)}
                                  aria-label={`Move ${p.name} up`}
                                  className="rounded border border-[#E8DDD7] p-0.5 text-[#461133] hover:bg-[#F8ECE8] disabled:opacity-30"
                                >
                                  <ArrowUp className="size-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={fullIdx >= products.length - 1}
                                  onClick={() => void handleMoveProduct(fullIdx, 1)}
                                  aria-label={`Move ${p.name} down`}
                                  className="rounded border border-[#E8DDD7] p-0.5 text-[#461133] hover:bg-[#F8ECE8] disabled:opacity-30"
                                >
                                  <ArrowDown className="size-3" />
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="w-16">
                            <ProductVisual
                              visualType={p.visualType}
                              imageUrl={p.imageUrl}
                              secondaryImageUrl={p.secondaryImageUrl}
                              images={p.images}
                              alt={p.name}
                              className="aspect-square p-1"
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-heading font-bold text-[#1D2938]">{p.name}</div>
                          <div className="mt-0.5 font-mono text-[11px] text-[#58636D]">
                            {p.sku}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-[#1D2938]">{p.categorySlug}</div>
                          <div className="text-[11px] text-[#58636D]">{p.subcategorySlug}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-[#1D2938]">
                            {formatINR(p.price)}{" "}
                            <span className="font-normal text-[#58636D]">{p.unitLabel}</span>
                          </div>
                          <div className="text-[11px] text-[#58636D]">
                            Min {p.minOrderQty} pcs
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {p.bestseller && <Badge variant="pink">Bestseller</Badge>}
                            <Badge variant={p.inStock ? "secondary" : "outline"}>
                              {p.inStock ? "In Stock" : "Out of Stock"}
                            </Badge>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex gap-1.5">
                            <Button
                              variant="outline"
                              size="icon-sm"
                              aria-label={`Preview ${p.name}`}
                              title="Preview Product Card"
                              onClick={() => setPreviewTarget({ mode: "product", product: p })}
                            >
                              <Eye className="size-3.5" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon-sm"
                              aria-label={`Edit ${p.name}`}
                              onClick={() => {
                                setEditingProduct(p);
                                setProductDialogOpen(true);
                              }}
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon-sm"
                              aria-label={`Delete ${p.name}`}
                              onClick={() => void handleDeleteProduct(p)}
                              className="text-red-600 hover:border-red-300 hover:bg-red-50"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <PaginationBar
                page={safeProductPage}
                pageSize={ADMIN_PAGE_SIZE}
                totalItems={filteredProducts.length}
                onPageChange={setProductPage}
                itemLabel="products"
              />
            </div>
          )}

          {/* INVENTORY BY SKU TAB */}
          {activeTab === "inventory" && (
            <AdminInventoryManager
              products={products}
              onRefresh={loadDashboardData}
            />
          )}

          {/* TESTIMONIALS TAB */}
          {activeTab === "testimonials" && (
            <AdminTestimonialManager
              testimonials={testimonials}
              onRefresh={loadDashboardData}
            />
          )}

          {/* BULK IMPORT TAB */}
          {activeTab === "bulk-import" && (
            <AdminBulkImport onImported={loadDashboardData} />
          )}

          {/* CATEGORIES TAB */}
          {activeTab === "categories" && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddSubcategory}
                className="flex flex-col gap-3 rounded-lg border border-[#E2E5E8] bg-white p-5 sm:flex-row sm:items-end"
              >
                <div className="flex-1">
                  <label htmlFor="cat-target" className="block text-xs font-semibold text-[#1D2938]">
                    Target Main Category
                  </label>
                  <select
                    id="cat-target"
                    value={targetCategorySlug}
                    onChange={(e) => setTargetCategorySlug(e.target.value)}
                    className="mt-1 flex h-10 w-full rounded-md border border-[#E2E5E8] bg-white px-3 text-xs text-[#1D2938]"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <label htmlFor="sub-new" className="block text-xs font-semibold text-[#1D2938]">
                    New Sub-Category Name
                  </label>
                  <Input
                    id="sub-new"
                    value={newSubCategoryName}
                    onChange={(e) => setNewSubCategoryName(e.target.value)}
                    placeholder="e.g., Engraved Brass Plates"
                    className="mt-1"
                  />
                </div>

                <Button type="submit">
                  <Plus className="size-4" />
                  Add Sub-Category
                </Button>
              </form>

              {categoryMsg && (
                <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-800">
                  {categoryMsg}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {paginatedCategories.map((cat, idx) => {
                  const catIdx = (safeCategoryPage - 1) * ADMIN_PAGE_SIZE + idx;
                  return (
                  <div
                    key={cat.slug}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files?.[0];
                      if (file) {
                        setCatCropSlug(cat.slug);
                        setCatCropFile(file);
                        setCatCropOpen(true);
                      }
                    }}
                    className="rounded-lg border border-[#E8DDD7] bg-white p-5 transition-colors hover:border-[#C995A2]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex flex-col items-center gap-0.5">
                          <button
                            type="button"
                            disabled={catIdx === 0}
                            onClick={() => void handleMoveCategory(catIdx, -1)}
                            aria-label={`Move ${cat.name} up`}
                            className="rounded border border-[#E8DDD7] p-1 text-[#461133] hover:bg-[#F8ECE8] disabled:opacity-30"
                          >
                            <ArrowUp className="size-3" />
                          </button>
                          <span className="font-mono text-[10px] font-bold text-[#5B1842]">
                            #{catIdx + 1}
                          </span>
                          <button
                            type="button"
                            disabled={catIdx === categories.length - 1}
                            onClick={() => void handleMoveCategory(catIdx, 1)}
                            aria-label={`Move ${cat.name} down`}
                            className="rounded border border-[#E8DDD7] p-1 text-[#461133] hover:bg-[#F8ECE8] disabled:opacity-30"
                          >
                            <ArrowDown className="size-3" />
                          </button>
                        </div>
                        <div className="size-14 shrink-0 overflow-hidden rounded-md border border-[#E8DDD7] bg-[#F8ECE8]">
                          {cat.imageUrl ? (
                            <img
                              src={resolveMediaUrl(cat.imageUrl)}
                              alt={cat.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[10px] font-semibold text-[#5B1842]">
                              600×600
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-heading text-base font-bold text-[#461133]">
                              {cat.name}
                            </h3>
                            <Badge variant="secondary">
                              {cat.subcategoryCount} styles
                            </Badge>
                          </div>
                          <p className="mt-0.5 text-xs text-[#6B7280]">{cat.tagline}</p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setPreviewTarget({
                              mode: "category",
                              category: cat,
                              categoryProducts: products
                                .filter((p) => p.categorySlug === cat.slug)
                                .sort((a, b) => (a.displayOrder ?? 1) - (b.displayOrder ?? 1)),
                            })
                          }
                        >
                          <Eye className="size-3.5" />
                          Preview
                        </Button>
                        <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#E8DDD7] bg-[#FDFBF7] px-2.5 py-1.5 text-[11px] font-semibold text-[#461133] hover:bg-[#F8ECE8]">
                          <Crop className="size-3.5" />
                          Photo
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setCatCropSlug(cat.slug);
                                setCatCropFile(file);
                                setCatCropOpen(true);
                              }
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {cat.subcategories.slice(0, 10).map((sub) => (
                        <span
                          key={sub.slug}
                          className="rounded-sm border border-[#E8DDD7] bg-[#FDFBF7] px-2 py-0.5 text-[11px] text-[#374151]"
                        >
                          {sub.name}
                        </span>
                      ))}
                      {cat.subcategories.length > 10 && (
                        <span className="px-1.5 py-0.5 text-[11px] font-semibold text-[#5B1842]">
                          +{cat.subcategories.length - 10} more
                        </span>
                      )}
                    </div>
                  </div>
                  );
                })}
              </div>

              <PaginationBar
                page={safeCategoryPage}
                pageSize={ADMIN_PAGE_SIZE}
                totalItems={categories.length}
                onPageChange={setCategoryPage}
                itemLabel="categories"
              />
            </div>
          )}

          {/* BUILD A COMBO TAB */}
          {activeTab === "combos" && (
            <AdminComboManager
              combos={combos}
              products={products}
              onRefresh={loadDashboardData}
            />
          )}

          {/* INQUIRIES TAB */}
          {activeTab === "inquiries" && (
            <div className="overflow-x-auto rounded-lg border border-[#E2E5E8] bg-white">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E2E5E8] bg-[#EEF0F2] text-[#1D2938]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Reference</th>
                    <th className="px-4 py-3 font-semibold">Customer</th>
                    <th className="px-4 py-3 font-semibold">Occasion &amp; Category</th>
                    <th className="px-4 py-3 font-semibold">Qty &amp; Budget</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E5E8]">
                  {inquiries.map((inq) => (
                    <tr key={inq.id} className="hover:bg-[#FAF9F6]">
                      <td className="px-4 py-3 font-mono font-semibold text-[#1D2938]">
                        {inq.id}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#1D2938]">{inq.name}</div>
                        <div className="text-[11px] text-[#58636D]">{inq.phone}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#1D2938]">{inq.occasion}</div>
                        <div className="text-[11px] text-[#58636D]">{inq.categoryInterest}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#1D2938]">
                          {inq.estimatedQuantity} pcs
                        </div>
                        <div className="text-[11px] text-[#58636D]">
                          {inq.budgetPerGift || "Flexible"}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={inq.status}
                          onChange={(e) =>
                            void handleInquiryStatusChange(
                              inq.id,
                              e.target.value as BulkInquiryRecord["status"]
                            )
                          }
                          className="h-8 rounded-md border border-[#E2E5E8] bg-white px-2.5 text-xs font-semibold text-[#1D2938]"
                        >
                          <option value="received">Received</option>
                          <option value="quoted">Quoted</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                  {inquiries.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-[#58636D]">
                        No bulk quote requests submitted yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* NEWSLETTER SUBSCRIBERS TAB */}
          {activeTab === "customers" && (
            <AdminCustomerManager
              customers={customers}
              summary={customersSummary}
              onUpdated={loadDashboardData}
            />
          )}

          {activeTab === "newsletter" && (
            <div className="rounded-lg border border-[#E2E5E8] bg-white p-6">
              <h2 className="font-heading text-base font-bold text-[#1D2938]">
                Catalog &amp; Seasonal Subscribers ({subscribers.length})
              </h2>
              <div className="mt-4 divide-y divide-[#E2E5E8] border-t border-[#E2E5E8]">
                {subscribers.map((sub) => (
                  <div
                    key={sub.email}
                    className="flex items-center justify-between py-3 text-xs"
                  >
                    <span className="font-medium text-[#1D2938]">{sub.email}</span>
                    <span className="text-[#58636D]">
                      {new Date(sub.subscribedAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                ))}
                {subscribers.length === 0 && (
                  <p className="py-8 text-center text-xs text-[#58636D]">
                    No newsletter subscribers yet.
                  </p>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      <AdminProductDialog
        open={productDialogOpen}
        onOpenChange={setProductDialogOpen}
        categories={categories}
        editingProduct={editingProduct}
        onSaved={loadDashboardData}
      />

      <AdminPreviewModal
        open={Boolean(previewTarget)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPreviewTarget(null);
        }}
        target={previewTarget}
        onEditProduct={(product) => {
          setEditingProduct(product);
          setProductDialogOpen(true);
        }}
      />

      <ImageCropModal
        open={catCropOpen}
        onOpenChange={setCatCropOpen}
        file={catCropFile}
        viewportType="category"
        onCroppedUploaded={async (url) => {
          if (catCropSlug) {
            await api.updateCategoryDetails(catCropSlug, { imageUrl: url });
            await loadDashboardData();
          }
        }}
      />
    </div>
  );
}
