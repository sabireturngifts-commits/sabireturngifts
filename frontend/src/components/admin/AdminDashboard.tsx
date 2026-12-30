import { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Boxes,
  ClipboardList,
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
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import type {
  AdminActionKey,
  AdminCustomerRecord,
  AdminCustomersSummary,
  AdminEmployeeRecord,
  AdminOverview,
  AdminPermissionKey,
  AdminSessionUser,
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
import { AdminCategoryManager } from "@/components/admin/AdminCategoryManager";
import { AdminComboManager } from "@/components/admin/AdminComboManager";
import { AdminCustomerManager } from "@/components/admin/AdminCustomerManager";
import { AdminEmployeeManager, ADMIN_PERMISSION_OPTIONS } from "@/components/admin/AdminEmployeeManager";
import { AdminInventoryManager } from "@/components/admin/AdminInventoryManager";
import {
  AdminPreviewModal,
  type AdminPreviewTarget,
} from "@/components/admin/AdminPreviewModal";
import { AdminProductDialog } from "@/components/admin/AdminProductDialog";
import { AdminTestimonialManager } from "@/components/admin/AdminTestimonialManager";
import { AdminVideoManager } from "@/components/admin/AdminVideoManager";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PaginationBar } from "@/components/ui/pagination-bar";
import {
  getStorefrontBaseUrl,
  openOnLiveFrontend,
  setStorefrontBaseUrl,
} from "@/lib/storefrontUrl";
import { cn, formatINR } from "@/lib/utils";

type AdminTab =
  | AdminPermissionKey
  | "employees";

const ADMIN_PAGE_SIZE = 30;

interface AdminDashboardProps {
  onBackToStorefront?: () => void;
}

export function AdminDashboard({ onBackToStorefront }: AdminDashboardProps) {
  const [token, setToken] = useState<string | null>(() => getStoredAdminToken());
  const [adminUser, setAdminUser] = useState<AdminSessionUser | null>(null);
  const [loginId, setLoginId] = useState("");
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
  const [employees, setEmployees] = useState<AdminEmployeeRecord[]>([]);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [offerPercent, setOfferPercent] = useState<number>(5);
  const [trustHighlights, setTrustHighlights] = useState<
    Array<{ value: string; label: string }>
  >([
    { value: "10,000+", label: "Happy Customers" },
    { value: "2–4 Days", label: "Pan-India Dispatch" },
    { value: "5% Off", label: "Member Pricing" },
  ]);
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
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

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

  const canAction = useCallback(
    (
      tab: AdminPermissionKey,
      action: AdminActionKey,
      user: AdminSessionUser | null = adminUser
    ): boolean => {
      if (!user) return false;
      if (user.role === "master") return true;
      const mod = user.permissionAccess?.[tab];
      if (mod) return Boolean(mod[action]);
      return action === "read" && user.permissions.includes(tab);
    },
    [adminUser]
  );

  const canAccess = useCallback(
    (tab: AdminTab, user: AdminSessionUser | null = adminUser): boolean => {
      if (!user) return false;
      if (user.role === "master") return true;
      if (tab === "employees") return false;
      return canAction(tab, "read", user);
    },
    [adminUser, canAction]
  );

  const loadDashboardData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setDashboardError(null);
    try {
      const meRes = await api.getAdminMe();
      const me = meRes.admin;
      setAdminUser(me);

      const has = (perm: AdminPermissionKey) =>
        me.role === "master" || me.permissions.includes(perm);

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
        empRes,
      ] = await Promise.all([
        has("overview") ? api.getAdminOverview() : Promise.resolve(null),
        api.getProducts({}),
        api.getCategories(),
        has("banners") ? api.getAdminBanners() : Promise.resolve({ banners: [] }),
        has("videos") ? api.getAdminVideos() : Promise.resolve({ videos: [] }),
        has("testimonials")
          ? api.getAdminTestimonials()
          : Promise.resolve({ testimonials: [] }),
        has("announcements")
          ? api.getAdminAnnouncements()
          : Promise.resolve({ announcements: [] }),
        has("inquiries")
          ? api.getAdminInquiries()
          : Promise.resolve({ inquiries: [] }),
        has("customers")
          ? api.getAdminCustomers()
          : Promise.resolve({ customers: [], summary: null }),
        has("newsletter")
          ? api.getAdminNewsletter()
          : Promise.resolve({ subscribers: [] }),
        has("combos") ? api.getAdminCombos() : Promise.resolve({ combos: [] }),
        has("overview") ? api.getAdminSettings() : Promise.resolve(null),
        me.role === "master"
          ? api.getAdminEmployees()
          : Promise.resolve({ employees: [] }),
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
      setEmployees(empRes.employees);
      if (settingsRes) {
        setOfferPercent(settingsRes.settings.memberDiscountPercent);
        if (
          Array.isArray(settingsRes.settings.trustHighlights) &&
          settingsRes.settings.trustHighlights.length > 0
        ) {
          setTrustHighlights(settingsRes.settings.trustHighlights);
        }
      }

      setActiveTab((prev) => {
        if (me.role === "master") return prev;
        if (prev !== "employees" && me.permissions.includes(prev)) return prev;
        return me.permissions[0] ?? "overview";
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message.toLowerCase() : "";
      if (
        msg.includes("auth") ||
        msg.includes("session") ||
        msg.includes("inactive") ||
        msg.includes("removed")
      ) {
        setStoredAdminToken(null);
        setToken(null);
        setAdminUser(null);
        if (err instanceof Error) setAuthError(err.message);
      } else {
        setDashboardError(
          err instanceof Error ? err.message : "Failed to load data from backend API."
        );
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
      const res = await api.adminLogin(loginId.trim(), password);
      setAdminUser(res.admin);
      setToken(res.token);
      setPassword("");
      setActiveTab(
        res.admin.role === "master"
          ? "overview"
          : (res.admin.permissions[0] ?? "overview")
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setStoredAdminToken(null);
    setToken(null);
    setAdminUser(null);
    setEmployees([]);
    setActiveTab("overview");
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!window.confirm(`Delete "${product.name}" permanently?`)) return;
    setDashboardError(null);
    try {
      await api.deleteProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      await loadDashboardData();
    } catch (err) {
      setDashboardError(
        err instanceof Error ? err.message : `Failed to delete "${product.name}".`
      );
    }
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

  if (!token) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFF5F2] px-4">
        <div className="w-full max-w-md rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-8 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#EBDCD7] pb-5">
            <div className="flex items-center gap-2">
              <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#593C3B] bg-[#0e0b09] p-0.5 shadow-xs">
                <img
                  src="/images/logo-sr-gold.jpg"
                  alt="SR Gold Monogram"
                  className="h-full w-full rounded-full object-contain object-center"
                />
              </div>
              <span className="font-heading text-xl font-bold text-[#332725]">
                Sabi Return Gifts
              </span>
            </div>
            <Badge variant="pink">Admin Portal</Badge>
          </div>

          <div className="mt-6">
            <div className="flex items-center gap-2 text-[#332725]">
              <Lock className="size-4 text-[#593C3B]" />
              <h1 className="font-heading text-xl font-bold">
                Catalog &amp; Store Management
              </h1>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6F5A56]">
              Sign in with your Master Admin ID or your assigned Employee Admin ID
              to access your authorized dashboard modules.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-login-id" className="block text-xs font-semibold text-[#332725]">
                Admin ID / Username / Email
              </label>
              <Input
                id="admin-login-id"
                type="text"
                autoComplete="username"
                required
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="Enter Admin ID or Email"
                className="mt-1"
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className="block text-xs font-semibold text-[#332725]">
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
              <div className="rounded-md border border-[#F3CACA] bg-[#FDF2F2] px-3 py-2 text-xs text-[#9B2C2C]">
                {authError}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loggingIn}>
              {loggingIn ? "Signing In..." : "Sign In to Dashboard"}
            </Button>
          </form>

          {onBackToStorefront && (
            <div className="mt-6 border-t border-[#EBDCD7] pt-4 text-center">
              <button
                type="button"
                onClick={onBackToStorefront}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#593C3B] hover:underline"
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

  const handleSaveOfferPercent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingOffer(true);
    setOfferMsg(null);
    try {
      const res = await api.updateAdminSettings({
        memberDiscountPercent: offerPercent,
        trustHighlights,
      });
      setOfferPercent(res.settings.memberDiscountPercent);
      if (res.settings.trustHighlights) {
        setTrustHighlights(res.settings.trustHighlights);
      }
      setOfferMsg("Saved member offer & highlights strip.");
    } finally {
      setSavingOffer(false);
    }
  };

  const allNavItems: Array<{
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
    {
      id: "employees",
      label: "Staff & Access",
      icon: ShieldCheck,
      badge: employees.length,
    },
  ];

  const navItems = allNavItems.filter((item) => canAccess(item.id));
  const isMaster = adminUser?.role === "master";
  const canUploadProducts = canAction("products", "write");
  const activeTabMeta =
    activeTab !== "employees"
      ? ADMIN_PERMISSION_OPTIONS.find((opt) => opt.key === activeTab) ?? null
      : null;
  const activeTabRestrictedActions =
    !isMaster && activeTabMeta
      ? activeTabMeta.supportedActions.filter(
          (a) => !canAction(activeTabMeta.key, a)
        )
      : [];
  const activeTabAllowedActions =
    !isMaster && activeTabMeta
      ? activeTabMeta.supportedActions.filter((a) =>
          canAction(activeTabMeta.key, a)
        )
      : [];

  return (
    <div className="flex h-screen overflow-hidden bg-[#FFF5F2] text-[#564441]">
      {/* Fixed Left Sidebar */}
      <aside className="hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-[#EBDCD7] bg-[#FFFFFF] lg:flex">
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="shrink-0 border-b border-[#EBDCD7] px-5 py-4">
            <div className="flex items-center gap-2">
              <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#593C3B] bg-[#0e0b09] p-0.5 shadow-xs">
                <img
                  src="/images/logo-sr-gold.jpg"
                  alt="SR Gold Monogram"
                  className="h-full w-full rounded-full object-contain object-center"
                />
              </div>
              <span className="font-heading text-lg font-bold tracking-tight text-[#332725]">
                Sabi Return Gifts
              </span>
            </div>
            <div className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-[#6F5A56]">
              {isMaster ? "Master Admin Panel" : "Employee Admin Panel"}
            </div>
            {adminUser && (
              <div className="mt-2.5 rounded-md border border-[#EBDCD7] bg-[#FFF5F2] px-2.5 py-2">
                <div className="truncate text-xs font-bold text-[#332725]">
                  {adminUser.name}
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-[10px] font-semibold text-[#593C3B]">
                  <ShieldCheck className="size-3 shrink-0" />
                  <span className="truncate">{adminUser.position}</span>
                </div>
              </div>
            )}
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
                      ? "bg-[#593C3B] text-[#FFF5F2]"
                      : "text-[#564441] hover:bg-[#F9ECE8] hover:text-[#332725]"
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
                        active ? "bg-[#FFFFFF]/20 text-white" : "bg-[#FFFFFF] text-[#332725]"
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

        <div className="space-y-2 border-t border-[#EBDCD7] p-4">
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
            className="w-full justify-start text-[#6F5A56]"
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
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#EBDCD7] bg-[#FFFFFF] px-6 py-3.5">
          <div className="flex items-center gap-3">
            <h1 className="font-heading text-lg font-bold text-[#332725]">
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
            {adminUser && (
              <Badge variant={isMaster ? "default" : "pink"} className="lg:hidden">
                <ShieldCheck className="mr-1 size-3" />
                {adminUser.name} · {adminUser.position}
              </Badge>
            )}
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
            {canUploadProducts && (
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
            )}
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
            className="flex flex-wrap items-center gap-2 border-b border-[#EBDCD7] bg-[#FFF5F2] px-6 py-2.5"
          >
            <span className="text-xs font-semibold text-[#332725]">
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
        <div className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-[#EBDCD7] bg-[#FFF5F2] px-4 py-2 lg:hidden">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold",
                activeTab === item.id
                  ? "bg-[#593C3B] text-[#FFF5F2]"
                  : "border border-[#EBDCD7] bg-[#FFFFFF] text-[#564441]"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <main className="flex-1 overflow-y-auto p-6">
          {!isMaster && activeTabMeta && activeTabRestrictedActions.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#D9A69C] bg-[#F9ECE8] px-4 py-2 text-xs text-[#332725]">
              <span>
                <strong>{activeTabMeta.label} access:</strong>{" "}
                {activeTabAllowedActions
                  .map((a) => a[0].toUpperCase() + a.slice(1))
                  .join(" · ")}
              </span>
              <span className="text-[11px] font-medium text-[#6F5A56]">
                Restricted:{" "}
                {activeTabRestrictedActions
                  .map((a) => a[0].toUpperCase() + a.slice(1))
                  .join(", ")}
              </span>
            </div>
          )}
          {dashboardError && (
            <div className="mb-4 flex items-center justify-between gap-3 rounded-md border border-[#F3CACA] bg-[#FDF2F2] px-4 py-2.5 text-xs font-medium text-[#9B2C2C]">
              <span>{dashboardError}</span>
              <button
                type="button"
                onClick={() => setDashboardError(null)}
                className="cursor-pointer font-bold underline"
              >
                Dismiss
              </button>
            </div>
          )}
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && canAccess("overview") && overview && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-5">
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#6F5A56]">
                    Total Catalog Products
                  </div>
                  <div className="mt-2 font-heading text-3xl font-bold text-[#332725]">
                    {overview.metrics.totalProducts}
                  </div>
                  <div className="mt-1 text-xs text-[#6F5A56]">
                    {overview.metrics.bestsellerCount} marked as bestsellers
                  </div>
                </div>

                <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-5">
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#6F5A56]">
                    Categories &amp; Sub-Categories
                  </div>
                  <div className="mt-2 font-heading text-3xl font-bold text-[#332725]">
                    {overview.metrics.totalCategories}
                  </div>
                  <div className="mt-1 text-xs text-[#6F5A56]">
                    {overview.metrics.totalSubcategories} nested sub-categories
                  </div>
                </div>

                <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-5">
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#332725]">
                    Pending Bulk Inquiries
                  </div>
                  <div className="mt-2 font-heading text-3xl font-bold text-[#332725]">
                    {overview.metrics.pendingInquiries}
                  </div>
                  <div className="mt-1 text-xs text-[#564441]">
                    {overview.metrics.totalInquiries} total quote requests
                  </div>
                </div>

                <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-5">
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#6F5A56]">
                    WebP Media &amp; Customers
                  </div>
                  <div className="mt-2 font-heading text-3xl font-bold text-[#332725]">
                    {overview.metrics.uploadedImagesCount}
                  </div>
                  <div className="mt-1 text-xs text-[#6F5A56]">
                    WebP assets • {customers.length} customers •{" "}
                    {overview.metrics.newsletterCount} subscribers
                  </div>
                </div>
              </div>

              {/* Member Sign-In Offer Percentage & Trust Highlights Manager */}
              <form
                onSubmit={handleSaveOfferPercent}
                className="space-y-5 rounded-lg border border-[#593C3B]/35 bg-[#FFFFFF] p-5"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#593C3B]/15 text-[#593C3B]">
                      <Percent className="size-5" />
                    </div>
                    <div>
                      <h2 className="font-heading text-base font-bold text-[#332725]">
                        Signed-In Member Offer &amp; Hero Highlights Strip
                      </h2>
                      <p className="mt-0.5 text-xs text-[#6F5A56]">
                        Edit the automatic discount % and the 3 highlight stats shown directly
                        below the Home Hero Banner.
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
                        disabled={!canAction("overview", "edit")}
                        value={offerPercent}
                        onChange={(e) => setOfferPercent(Number(e.target.value) || 0)}
                        aria-label="Member discount percentage"
                        className="h-9 w-24 text-center font-bold"
                      />
                      <span className="text-xs font-bold text-[#332725]">% OFF</span>
                    </div>
                    {canAction("overview", "edit") && (
                      <Button type="submit" size="sm" disabled={savingOffer}>
                        {savingOffer ? "Saving..." : "Save Settings"}
                      </Button>
                    )}
                    {offerMsg && (
                      <span className="text-xs font-semibold text-[#593C3B]">{offerMsg}</span>
                    )}
                  </div>
                </div>

                {/* Editable 3-column Trust Highlights Strip (below Hero Banner) */}
                <div className="grid grid-cols-1 gap-3 border-t border-[#EBDCD7] pt-4 sm:grid-cols-3">
                  {trustHighlights.map((item, idx) => (
                    <div
                      key={idx}
                      className="space-y-2 rounded-md border border-[#EBDCD7] bg-[#FFF5F2] p-3"
                    >
                      <div className="text-[10px] font-bold tracking-wider text-[#593C3B] uppercase">
                        Highlight {idx + 1}
                      </div>
                      <Input
                        disabled={!canAction("overview", "edit")}
                        value={item.value}
                        onChange={(e) =>
                          setTrustHighlights((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, value: e.target.value } : row
                            )
                          )
                        }
                        placeholder="e.g. 10,000+"
                        aria-label={`Highlight ${idx + 1} value`}
                        className="h-8 bg-white text-xs font-semibold"
                      />
                      <Input
                        disabled={!canAction("overview", "edit")}
                        value={item.label}
                        onChange={(e) =>
                          setTrustHighlights((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, label: e.target.value } : row
                            )
                          )
                        }
                        placeholder="e.g. Happy Customers"
                        aria-label={`Highlight ${idx + 1} label`}
                        className="h-8 bg-white text-xs"
                      />
                    </div>
                  ))}
                </div>
              </form>

              {/* Quick Actions */}
              <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-6">
                <h2 className="font-heading text-base font-bold text-[#332725]">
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
          {activeTab === "banners" && canAccess("banners") && (
            <AdminBannerManager
              banners={banners}
              categories={categories}
              onRefresh={loadDashboardData}
            />
          )}

          {/* VIDEOS TAB */}
          {activeTab === "videos" && canAccess("videos") && (
            <AdminVideoManager
              videos={videos}
              products={products}
              categories={categories}
              onRefresh={loadDashboardData}
            />
          )}

          {/* ANNOUNCEMENTS TAB */}
          {activeTab === "announcements" && canAccess("announcements") && (
            <AdminAnnouncementManager
              announcements={announcements}
              onRefresh={loadDashboardData}
            />
          )}

          {/* PRODUCTS TAB */}
          {activeTab === "products" && canAccess("products") && (
            <div className="space-y-4">
              <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-4 sm:flex-row sm:items-center">
                <div className="relative flex-1 sm:max-w-sm">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#6F5A56]" />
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
                    className="h-9 rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-3 text-xs font-medium text-[#332725]"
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
                      className="h-9 rounded-md border border-[#593C3B]/30 bg-[#FFF5F2] px-3 text-xs font-medium text-[#332725]"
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

              <div className="overflow-x-auto rounded-lg border border-[#EBDCD7] bg-[#FFFFFF]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#EBDCD7] bg-[#F9ECE8] text-[#332725]">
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
                  <tbody className="divide-y divide-[#EBDCD7]">
                    {paginatedProducts.map((p) => {
                      const fullIdx = products.findIndex((item) => item.id === p.id);
                      const canReorder =
                        canAction("products", "edit") &&
                        !productSearch.trim() &&
                        productCategoryFilter === "all" &&
                        productSubcategoryFilter === "all";
                      return (
                      <tr key={p.id} className="hover:bg-[#FFF5F2]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <span className="min-w-6 font-mono text-[11px] font-bold text-[#593C3B]">
                              #{fullIdx + 1}
                            </span>
                            {canReorder && (
                              <div className="flex flex-col gap-0.5">
                                <button
                                  type="button"
                                  disabled={fullIdx <= 0}
                                  onClick={() => void handleMoveProduct(fullIdx, -1)}
                                  aria-label={`Move ${p.name} up`}
                                  className="rounded border border-[#EBDCD7] p-0.5 text-[#332725] hover:bg-[#F9ECE8] disabled:opacity-30"
                                >
                                  <ArrowUp className="size-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={fullIdx >= products.length - 1}
                                  onClick={() => void handleMoveProduct(fullIdx, 1)}
                                  aria-label={`Move ${p.name} down`}
                                  className="rounded border border-[#EBDCD7] p-0.5 text-[#332725] hover:bg-[#F9ECE8] disabled:opacity-30"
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
                          <div className="font-heading font-bold text-[#332725]">{p.name}</div>
                          <div className="mt-0.5 font-mono text-[11px] text-[#6F5A56]">
                            {p.sku}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-[#332725]">{p.categorySlug}</div>
                          <div className="text-[11px] text-[#6F5A56]">{p.subcategorySlug}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-[#332725]">
                            {formatINR(p.price)}{" "}
                            <span className="font-normal text-[#6F5A56]">{p.unitLabel}</span>
                          </div>
                          <div className="text-[11px] text-[#6F5A56]">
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
                            {canAction("products", "edit") && (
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
                            )}
                            {canAction("products", "delete") && (
                              <Button
                                variant="outline"
                                size="icon-sm"
                                aria-label={`Delete ${p.name}`}
                                onClick={() => void handleDeleteProduct(p)}
                                className="text-[#B42318] hover:border-red-500/50 hover:bg-[#FDF2F2]"
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            )}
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
          {activeTab === "inventory" && canAccess("inventory") && (
            <AdminInventoryManager
              products={products}
              onRefresh={loadDashboardData}
            />
          )}

          {/* TESTIMONIALS TAB */}
          {activeTab === "testimonials" && canAccess("testimonials") && (
            <AdminTestimonialManager
              testimonials={testimonials}
              onRefresh={loadDashboardData}
            />
          )}

          {/* BULK IMPORT TAB */}
          {activeTab === "bulk-import" && canAccess("bulk-import") && (
            <AdminBulkImport onImported={loadDashboardData} />
          )}

          {/* CATEGORIES TAB (Full Main & Sub-Category CRUD) */}
          {activeTab === "categories" && canAccess("categories") && (
            <AdminCategoryManager
              categories={categories}
              products={products}
              onRefresh={loadDashboardData}
              onPreviewCategory={(cat) =>
                setPreviewTarget({
                  mode: "category",
                  category: cat,
                  categoryProducts: products
                    .filter((p) => p.categorySlug === cat.slug)
                    .sort((a, b) => (a.displayOrder ?? 1) - (b.displayOrder ?? 1)),
                })
              }
            />
          )}

          {/* BUILD A COMBO TAB */}
          {activeTab === "combos" && canAccess("combos") && (
            <AdminComboManager
              combos={combos}
              products={products}
              onRefresh={loadDashboardData}
            />
          )}

          {/* INQUIRIES TAB */}
          {activeTab === "inquiries" && canAccess("inquiries") && (
            <div className="overflow-x-auto rounded-lg border border-[#EBDCD7] bg-[#FFFFFF]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#EBDCD7] bg-[#F9ECE8] text-[#332725]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Reference</th>
                    <th className="px-4 py-3 font-semibold">Customer</th>
                    <th className="px-4 py-3 font-semibold">Occasion &amp; Category</th>
                    <th className="px-4 py-3 font-semibold">Qty &amp; Budget</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBDCD7]">
                  {inquiries.map((inq) => (
                    <tr key={inq.id} className="hover:bg-[#FFF5F2]">
                      <td className="px-4 py-3 font-mono font-semibold text-[#332725]">
                        {inq.id}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#332725]">{inq.name}</div>
                        <div className="text-[11px] text-[#6F5A56]">{inq.phone}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#332725]">{inq.occasion}</div>
                        <div className="text-[11px] text-[#6F5A56]">{inq.categoryInterest}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#332725]">
                          {inq.estimatedQuantity} pcs
                        </div>
                        <div className="text-[11px] text-[#6F5A56]">
                          {inq.budgetPerGift || "Flexible"}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={inq.status}
                          disabled={!canAction("inquiries", "edit")}
                          onChange={(e) =>
                            void handleInquiryStatusChange(
                              inq.id,
                              e.target.value as BulkInquiryRecord["status"]
                            )
                          }
                          className="h-8 rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-2.5 text-xs font-semibold text-[#332725] disabled:opacity-60"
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
                      <td colSpan={5} className="px-4 py-10 text-center text-[#6F5A56]">
                        No bulk quote requests submitted yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {adminUser && navItems.length === 0 && (
            <div className="rounded-lg border border-[#EBDCD7] bg-white p-10 text-center">
              <h2 className="font-heading text-lg font-bold text-[#332725]">
                No Dashboard Modules Assigned
              </h2>
              <p className="mt-1 text-xs text-[#6F5A56]">
                Please ask the Master Admin to assign dashboard access permissions to
                your employee account.
              </p>
            </div>
          )}

          {/* MASTER ADMIN ONLY — STAFF & EMPLOYEE ACCESS */}
          {activeTab === "employees" && isMaster && (
            <AdminEmployeeManager
              employees={employees}
              masterAdminName={adminUser?.name || "Master Admin"}
              onRefresh={loadDashboardData}
            />
          )}

          {/* NEWSLETTER SUBSCRIBERS TAB */}
          {activeTab === "customers" && canAccess("customers") && (
            <AdminCustomerManager
              customers={customers}
              summary={customersSummary}
              onUpdated={loadDashboardData}
            />
          )}

          {activeTab === "newsletter" && canAccess("newsletter") && (
            <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-6">
              <h2 className="font-heading text-base font-bold text-[#332725]">
                Catalog &amp; Seasonal Subscribers ({subscribers.length})
              </h2>
              <div className="mt-4 divide-y divide-[#EBDCD7] border-t border-[#EBDCD7]">
                {subscribers.map((sub) => (
                  <div
                    key={sub.email}
                    className="flex items-center justify-between py-3 text-xs"
                  >
                    <span className="font-medium text-[#332725]">{sub.email}</span>
                    <span className="text-[#6F5A56]">
                      {new Date(sub.subscribedAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                ))}
                {subscribers.length === 0 && (
                  <p className="py-8 text-center text-xs text-[#6F5A56]">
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
    </div>
  );
}
