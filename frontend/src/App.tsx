import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import type { Cart, CustomerUser, HomePayload, Product } from "@/types/catalog";
import { api, setStoredCustomerToken } from "@/lib/api";
import { getRuntimeEnv } from "@/lib/runtimeEnv";
import { applyRouteSeo } from "@/lib/seo";
import { resolveMediaUrl } from "@/lib/utils";
import { BulkInquiryModal } from "@/components/BulkInquiryModal";
import { CartDrawer } from "@/components/CartDrawer";
import { CategoryDirectory } from "@/components/CategoryDirectory";
import { ChocoButtonController } from "@/components/ChocoButtonController";
import { ComboBuilderModal } from "@/components/ComboBuilderModal";
import { ComboBuilderStudio } from "@/components/ComboBuilderStudio";
import { CustomerAuthModal } from "@/components/CustomerAuthModal";
import { Footer } from "@/components/Footer";
import { GiftChatbot } from "@/components/GiftChatbot";
import { GiftPreloader } from "@/components/GiftPreloader";
import { Header } from "@/components/Header";
import { PandaProvider } from "@/components/mascot/PandaMascot";
import { RiggedPanda } from "@/components/mascot/RiggedPanda";
import {
  BudgetAndComboSection,
  HomeReviewsAndDelivery,
  HowItWorksSection,
} from "@/components/HomeEditorialSections";
import { HeroBannerCarousel } from "@/components/HeroBannerCarousel";
import { PhotocoverSpotlightSection } from "@/components/PhotocoverSpotlightSection";
import { TrustHighlightsSection } from "@/components/TrustHighlightsSection";
import { VideoReelsSection } from "@/components/VideoReelsSection";
import { WhatsAppModal } from "@/components/WhatsAppModal";
import { Button } from "@/components/ui/button";

// Code-split heavy secondary views & admin dashboard so initial storefront load stays fast
const AdminDashboard = lazy(() =>
  import("@/components/admin/AdminDashboard").then((m) => ({
    default: m.AdminDashboard,
  }))
);
const CategoryPageView = lazy(() =>
  import("@/components/CategoryPageView").then((m) => ({
    default: m.CategoryPageView,
  }))
);
const AboutPageView = lazy(() =>
  import("@/components/AboutPageView").then((m) => ({
    default: m.AboutPageView,
  }))
);
const SupportPageView = lazy(() =>
  import("@/components/SupportPageView").then((m) => ({
    default: m.SupportPageView,
  }))
);
const ProductDetailView = lazy(() =>
  import("@/components/ProductDetailView").then((m) => ({
    default: m.ProductDetailView,
  }))
);
const AccountPageView = lazy(() =>
  import("@/components/AccountPageView").then((m) => ({
    default: m.AccountPageView,
  }))
);

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-[45vh] items-center justify-center bg-[#FFF5F2] px-4 py-16">
      <div className="flex items-center gap-2.5 text-xs font-medium tracking-[0.14em] text-[#593C3B] uppercase">
        <span className="size-2 animate-pulse rounded-full bg-[#593C3B]" />
        Loading collection...
      </div>
    </div>
  );
}

type AppMode = "admin" | "storefront" | "all";

const RAW_APP_MODE = getRuntimeEnv("VITE_APP_MODE").toLowerCase();
const APP_MODE: AppMode =
  RAW_APP_MODE === "admin" || RAW_APP_MODE === "storefront" || RAW_APP_MODE === "all"
    ? RAW_APP_MODE
    : import.meta.env.PROD
      ? "storefront"
      : "all";
const LIVE_STOREFRONT_URL = getRuntimeEnv("VITE_STOREFRONT_URL");

type RouteState =
  | { view: "home" }
  | { view: "category"; categorySlug: string; subcategorySlug?: string }
  | { view: "product"; productSlug: string }
  | { view: "combo" }
  | { view: "about" }
  | { view: "support" }
  | { view: "account" }
  | { view: "admin" };

function parseRouteFromLocation(): RouteState {
  if (APP_MODE === "admin") return { view: "admin" };
  const path = window.location.pathname;
  if (path.startsWith("/admin") && APP_MODE !== "storefront") {
    return { view: "admin" };
  }
  if (path.startsWith("/build-a-combo")) {
    return { view: "combo" };
  }
  if (path.startsWith("/about")) {
    return { view: "about" };
  }
  if (path.startsWith("/support")) {
    return { view: "support" };
  }
  if (path.startsWith("/account")) {
    return { view: "account" };
  }
  if (path.startsWith("/category/")) {
    const slug = path.slice("/category/".length).split("/")[0] || "all";
    return { view: "category", categorySlug: slug };
  }
  if (path.startsWith("/products/")) {
    const slug = path.slice("/products/".length).split("/")[0];
    if (slug) return { view: "product", productSlug: slug };
  }
  return { view: "home" };
}

const HOME_CACHE_KEY = "sabi_home_cache_v1";

function readCachedHome(): HomePayload | null {
  try {
    const raw = localStorage.getItem(HOME_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as HomePayload;
    if (parsed && Array.isArray(parsed.categories) && Array.isArray(parsed.featuredProducts)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function App() {
  const [route, setRoute] = useState<RouteState>(parseRouteFromLocation);
  const [homeData, setHomeData] = useState<HomePayload | null>(() =>
    APP_MODE === "admin" ? null : readCachedHome()
  );
  const [products, setProducts] = useState<Product[]>(() => {
    if (APP_MODE === "admin") return [];
    return readCachedHome()?.featuredProducts ?? [];
  });
  const [cart, setCart] = useState<Cart | null>(null);
  const [customer, setCustomer] = useState<CustomerUser | null>(null);
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("sabi_wishlist_ids");
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [initialLoading, setInitialLoading] = useState<boolean>(
    () => APP_MODE !== "admin" && !readCachedHome()
  );
  const [showPreloader, setShowPreloader] = useState<boolean>(
    () => APP_MODE !== "admin" && parseRouteFromLocation().view !== "admin"
  );
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeCategorySlug, setActiveCategorySlug] = useState<string>("all");
  const [activeSubcategorySlug, setActiveSubcategorySlug] = useState<string | undefined>(
    undefined
  );
  const [activeOccasionSlug, setActiveOccasionSlug] = useState<string>("all");
  const [budgetFilter, setBudgetFilter] = useState<{
    key: string;
    label?: string;
    min?: number;
    max?: number;
  }>({ key: "all" });
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("featured");

  const [cartOpen, setCartOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authReason, setAuthReason] = useState<string | null>(null);
  const pendingAuthActionRef = useRef<(() => void | Promise<void>) | null>(null);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [comboModalOpen, setComboModalOpen] = useState(false);
  const [quoteOccasionPrefill, setQuoteOccasionPrefill] = useState<string>("");
  const [whatsappOpen, setWhatsappOpen] = useState(false);
  const [whatsappContext, setWhatsappContext] = useState<string | undefined>(undefined);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 320);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const loadInitialData = useCallback(async () => {
    const hasCache = Boolean(readCachedHome());
    if (!hasCache) setInitialLoading(true);
    setLoadError(null);
    try {
      const [homeRes, cartRes, meRes] = await Promise.all([
        api.getHome(),
        api.getCart(),
        api.getCustomerMe(),
      ]);
      setHomeData(homeRes);
      setProducts(homeRes.featuredProducts);
      setCart(cartRes.cart);
      setCustomer(meRes);
      try {
        localStorage.setItem(HOME_CACHE_KEY, JSON.stringify(homeRes));
      } catch {
        // Ignore storage quota errors
      }
    } catch (err) {
      if (!hasCache) {
        setLoadError(
          err instanceof Error ? err.message : "Unable to load store catalog from backend."
        );
      }
    } finally {
      setInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    if (APP_MODE === "admin") {
      setInitialLoading(false);
      return;
    }
    void loadInitialData();
  }, [loadInitialData]);

  // Show welcome Sign In / Sign Up popup (with Close button) once per browser session AFTER the 3s preloader finishes
  useEffect(() => {
    if (
      showPreloader ||
      initialLoading ||
      !homeData ||
      customer ||
      APP_MODE === "admin" ||
      route.view === "admin"
    ) {
      return;
    }
    try {
      if (sessionStorage.getItem("sabi_welcome_auth_seen")) return;
      sessionStorage.setItem("sabi_welcome_auth_seen", "1");
    } catch {
      // Ignore storage errors
    }
    const timer = setTimeout(() => {
      setAuthReason(
        "Sign in or create an account to save your cart, place orders, and send WhatsApp inquiries — or close this popup to browse products first."
      );
      setAuthModalOpen(true);
    }, 350);
    return () => clearTimeout(timer);
  }, [showPreloader, initialLoading, homeData, customer, route.view]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromLocation());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const pushPath = (nextPath: string, nextRoute: RouteState) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, "", nextPath);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Dynamic catalog query whenever filters/search/sort change
  useEffect(() => {
    if (!homeData) return;
    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const res = await api.getProducts({
          category: activeCategorySlug,
          subcategory: activeSubcategorySlug,
          occasion: activeOccasionSlug,
          search: searchQuery,
          sort: sortBy,
        });
        if (!cancelled) {
          setProducts(res.products);
        }
      } catch {
        // Keep existing list on transient hiccup
      } finally {
      }
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    homeData,
    activeCategorySlug,
    activeSubcategorySlug,
    activeOccasionSlug,
    searchQuery,
    sortBy,
  ]);

  const handleOpenCategoryPage = (
    categorySlug: string,
    subcategorySlug?: string,
    preserveBudget = false
  ) => {
    setActiveCategorySlug(categorySlug);
    setActiveSubcategorySlug(subcategorySlug);
    setActiveOccasionSlug("all");
    if (!preserveBudget) {
      setBudgetFilter({ key: "all" });
    }
    pushPath(`/category/${categorySlug}`, {
      view: "category",
      categorySlug,
      subcategorySlug,
    });
  };

  const handleOpenProductPage = (slug: string) => {
    pushPath(`/products/${slug}`, { view: "product", productSlug: slug });
  };

  const handleGoHome = () => {
    pushPath("/", { view: "home" });
  };

  const handleOpenComboPage = () => {
    pushPath("/build-a-combo", { view: "combo" });
  };

  const handleOpenAboutPage = () => {
    pushPath("/about", { view: "about" });
  };

  const handleOpenSupportPage = () => {
    pushPath("/support", { view: "support" });
  };

  const handleOpenAccountPage = () => {
    pushPath("/account", { view: "account" });
  };

  const handleSelectOccasion = (occasionSlug: string) => {
    setActiveOccasionSlug(occasionSlug);
    setActiveCategorySlug("all");
    setActiveSubcategorySlug(undefined);
  };

  const handleSelectBudget = (key: string, min?: number, max?: number) => {
    const labelMap: Record<string, string> = {
      "under-50": "Under Rs. 50",
      "50-100": "Rs. 50 – Rs. 100",
      "100-200": "Rs. 100 – Rs. 200",
      "200-500": "Rs. 200 – Rs. 500",
      "500-1000": "Rs. 500 – Rs. 1,000",
      "above-1000": "Above Rs. 1,000",
    };
    setBudgetFilter({ key, label: labelMap[key], min, max });
    handleOpenCategoryPage("all", undefined, true);
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const next = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      localStorage.setItem("sabi_wishlist_ids", JSON.stringify(next));
      return next;
    });
  };

  const requireCustomerAuth = useCallback(
    (reason: string, action: () => void | Promise<void>): boolean => {
      if (customer) {
        void action();
        return true;
      }
      pendingAuthActionRef.current = action;
      setAuthReason(reason);
      setAuthModalOpen(true);
      return false;
    },
    [customer]
  );

  const handleAddToCart = async (
    product: Product,
    quantity: number,
    customisationNote?: string
  ): Promise<boolean> => {
    const addAction = async () => {
      const res = await api.addToCart(product.id, quantity, customisationNote);
      setCart(res.cart);
    };
    if (!customer) {
      requireCustomerAuth(
        `Please sign in or sign up to add "${product.name}" to your cart and save your order details.`,
        async () => {
          await addAction();
          setCartOpen(true);
        }
      );
      return false;
    }
    await addAction();
    return true;
  };

  const handleUpdateCartQuantity = async (itemId: string, quantity: number) => {
    if (!customer) {
      requireCustomerAuth("Please sign in to update items in your saved cart.", async () => {
        const res = await api.updateCartItem(itemId, quantity);
        setCart(res.cart);
      });
      return;
    }
    const res = await api.updateCartItem(itemId, quantity);
    setCart(res.cart);
  };

  const handleRemoveCartItem = async (itemId: string) => {
    if (!customer) {
      requireCustomerAuth("Please sign in to manage your saved cart.", async () => {
        const res = await api.removeCartItem(itemId);
        setCart(res.cart);
      });
      return;
    }
    const res = await api.removeCartItem(itemId);
    setCart(res.cart);
  };

  const handleOpenWhatsApp = (context?: string) => {
    requireCustomerAuth(
      "Please sign in or sign up before sending a WhatsApp message so we can save your gift inquiry under your account.",
      () => {
        setWhatsappContext(context);
        setWhatsappOpen(true);
      }
    );
  };

  const handleOpenBulkQuote = (prefillOccasion?: string) => {
    requireCustomerAuth(
      "Please sign in or sign up to submit a bulk gift order quote & receive order updates by email.",
      () => {
        setQuoteOccasionPrefill(prefillOccasion ?? "");
        setQuoteModalOpen(true);
      }
    );
  };

  const handleNavigateTarget = (target: string) => {
    const trimmed = target.trim();
    if (!trimmed) return;

    if (trimmed === "action:signin") {
      setAuthModalOpen(true);
      return;
    }

    if (trimmed === "action:whatsapp") {
      handleOpenWhatsApp("Custom Return Gift Inquiry");
      return;
    }

    if (trimmed.startsWith("category:")) {
      const slug = trimmed.slice("category:".length);
      handleOpenCategoryPage(slug);
      return;
    }

    if (trimmed.startsWith("occasion:")) {
      const slug = trimmed.slice("occasion:".length);
      handleSelectOccasion(slug);
      if (route.view !== "home") handleGoHome();
      setTimeout(() => {
        document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
      return;
    }

    if (trimmed.startsWith("#")) {
      if (route.view !== "home") {
        handleGoHome();
        setTimeout(() => {
          document.getElementById(trimmed.slice(1))?.scrollIntoView({ behavior: "smooth" });
        }, 120);
      } else {
        document.getElementById(trimmed.slice(1))?.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }

    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      window.open(trimmed, "_blank", "noopener,noreferrer");
    }
  };

  // Dynamic per-route SEO title, meta description, canonical URL & Product JSON-LD
  useEffect(() => {
    if (route.view === "admin") {
      applyRouteSeo({
        title: "Admin Dashboard | Sabi Return Gifts",
        description: "Store administration console.",
        path: "/admin",
        noindex: true,
      });
      return;
    }

    if (route.view === "category") {
      const cat = homeData?.categories.find((c) => c.slug === route.categorySlug);
      applyRouteSeo({
        title: cat
          ? `${cat.name} | Sabi Return Gifts`
          : "All Return Gifts & Custom Hampers | Sabi Return Gifts",
        description:
          cat?.tagline ||
          "Browse customised return gifts, photo-cover chocolates, tamboolam sets, kids favours, and bulk corporate hampers across India.",
        path: `/category/${route.categorySlug}`,
        image: resolveMediaUrl(cat?.imageUrl) || undefined,
      });
      return;
    }

    if (route.view === "product") {
      const prod =
        homeData?.featuredProducts.find((p) => p.slug === route.productSlug) ??
        products.find((p) => p.slug === route.productSlug) ??
        homeData?.signatureProduct;
      if (prod) {
        const imgUrl = resolveMediaUrl(prod.imageUrl) || undefined;
        applyRouteSeo({
          title: `${prod.name} | Sabi Return Gifts`,
          description:
            prod.shortDescription ||
            `Customised ${prod.name} starting at ₹${prod.price}. Delivered across Tamil Nadu & India.`,
          path: `/products/${prod.slug}`,
          image: imgUrl,
          productJsonLd: {
            name: prod.name,
            description: prod.shortDescription || prod.name,
            price: prod.price,
            inStock: prod.inStock,
            image: imgUrl,
            sku: prod.sku,
            rating: prod.rating,
            url: `https://sabireturngifts.com/products/${prod.slug}`,
          },
        });
      }
      return;
    }

    if (route.view === "combo") {
      applyRouteSeo({
        title: "Build a Custom Return Gift Combo Box | Sabi Return Gifts",
        description:
          "Mix chocolates, keepsakes, and traditional favours into your own customised return gift combo box and send directly on WhatsApp.",
        path: "/build-a-combo",
      });
      return;
    }

    if (route.view === "about") {
      applyRouteSeo({
        title: "About Sabi Return Gifts | Crafted in Chennai Since June 2024",
        description:
          "Discover the story behind Sabi Return Gifts — thoughtful customised return gifts and photocover chocolates trusted by 10,000+ families.",
        path: "/about",
      });
      return;
    }

    if (route.view === "support") {
      applyRouteSeo({
        title: "Support & Bulk Return Gift Quotes | Sabi Return Gifts",
        description:
          "Request bulk wedding, birthday, or corporate return gift quotes, track timelines, or connect directly on WhatsApp (+91 93634 38753).",
        path: "/support",
      });
      return;
    }

    if (route.view === "account") {
      applyRouteSeo({
        title: "My Account | Sabi Return Gifts",
        description: "Manage your orders, cart, wishlist, and inquiries.",
        path: "/account",
        noindex: true,
      });
      return;
    }

    applyRouteSeo({ path: "/" });
  }, [route, homeData, products]);

  if (route.view === "admin") {
    const handleBackToStorefront =
      APP_MODE === "admin"
        ? LIVE_STOREFRONT_URL
          ? () => {
              window.open(LIVE_STOREFRONT_URL, "_blank", "noopener,noreferrer");
            }
          : undefined
        : () => {
            handleGoHome();
            void loadInitialData();
          };

    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <AdminDashboard onBackToStorefront={handleBackToStorefront} />
      </Suspense>
    );
  }

  if (initialLoading && !homeData) {
    return (
      <>
        {showPreloader && (
          <GiftPreloader
            durationMs={4000}
            isDataReady={false}
            onFinish={() => setShowPreloader(false)}
          />
        )}
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFF5F2] px-6 text-center">
          <RiggedPanda pose="wave" className="w-28 drop-shadow-md" />
          <h1 className="mt-4 font-heading text-2xl font-medium text-[#332725]">
            Sabi Return Gifts
          </h1>
          <p className="mt-1.5 text-xs font-medium tracking-[0.16em] text-[#593C3B] uppercase">
            Unwrapping your gift collections...
          </p>
        </div>
      </>
    );
  }

  if (loadError || !homeData) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFF5F2] px-4 text-center">
        <h1 className="font-heading text-2xl font-bold text-[#332725]">
          Storefront API Unavailable
        </h1>
        <p className="mt-2 max-w-md text-xs text-[#6F5A56]">
          {loadError ?? "Could not reach the backend service."}
        </p>
        <Button className="mt-5" onClick={() => void loadInitialData()}>
          Retry Connection
        </Button>
      </div>
    );
  }

  const activeCategoryObj =
    route.view === "category"
      ? homeData.categories.find((c) => c.slug === route.categorySlug) ?? null
      : null;

  const activeProductObj =
    route.view === "product"
      ? homeData.featuredProducts.find((p) => p.slug === route.productSlug) ??
        products.find((p) => p.slug === route.productSlug) ??
        homeData.signatureProduct
      : null;

  const sameCategorySimilarProducts = activeProductObj
    ? homeData.featuredProducts
        .filter(
          (p) =>
            p.categorySlug === activeProductObj.categorySlug &&
            p.id !== activeProductObj.id
        )
        .concat(
          homeData.featuredProducts.filter(
            (p) => p.categorySlug !== activeProductObj.categorySlug
          )
        )
        .slice(0, 4)
    : [];

  const activeNav =
    route.view === "category"
      ? "categories"
      : route.view === "combo"
        ? "combo"
        : route.view === "about"
          ? "about"
          : route.view === "support"
            ? "support"
            : "home";

  return (
    <PandaProvider active={!showPreloader && Boolean(homeData)}>
    <ChocoButtonController />
    <div className="flex min-h-screen flex-col bg-[#FFF5F2] text-[#332725]">
      {showPreloader && (
        <GiftPreloader
          durationMs={4000}
          isDataReady={Boolean(homeData)}
          onFinish={() => setShowPreloader(false)}
        />
      )}
      <Header
        categories={homeData.categories}
        announcements={homeData.announcements}
        cartItemCount={cart?.totalItems ?? 0}
        wishlistCount={wishlistIds.length}
        customer={customer}
        memberDiscountPercent={homeData.config.memberDiscountPercent}
        searchQuery={searchQuery}
        activeNav={activeNav}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (q.trim().length > 0 && route.view !== "category") {
            handleOpenCategoryPage("all");
          }
        }}
        onGoHome={handleGoHome}
        onSelectCategory={handleOpenCategoryPage}
        onOpenComboPage={handleOpenComboPage}
        onOpenAboutPage={handleOpenAboutPage}
        onOpenSupportPage={handleOpenSupportPage}
        onNavigateTarget={handleNavigateTarget}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => {
          if (wishlistIds.length === 0) {
            setAuthModalOpen(true);
          } else {
            handleOpenCategoryPage("all");
          }
        }}
        onOpenSignIn={() => setAuthModalOpen(true)}
        onOpenAccount={handleOpenAccountPage}
        onSignOutCustomer={() => {
          setStoredCustomerToken(null);
          setCustomer(null);
        }}
        onOpenWhatsApp={handleOpenWhatsApp}
      />

      <main className="flex-1">
        <Suspense fallback={<RouteLoadingFallback />}>
        {route.view === "category" ? (
          <CategoryPageView
            category={activeCategoryObj}
            categories={homeData.categories}
            products={products}
            comboPresets={homeData.comboPresets}
            customer={customer}
            activeSubcategorySlug={activeSubcategorySlug}
            activeBudgetKey={
              budgetFilter.key && budgetFilter.key !== "all"
                ? budgetFilter.key
                : undefined
            }
            sortBy={sortBy}
            wishlistIds={wishlistIds}
            memberDiscountPercent={homeData.config.memberDiscountPercent}
            onBackHome={handleGoHome}
            onSelectCategory={handleOpenCategoryPage}
            onClearBudgetFilter={() => setBudgetFilter({ key: "all" })}
            onSortChange={setSortBy}
            onOpenProduct={handleOpenProductPage}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            onOpenWhatsApp={handleOpenWhatsApp}
            onRequireAuth={requireCustomerAuth}
          />
        ) : route.view === "combo" ? (
          <div className="bg-[#FFF5F2] py-8 sm:py-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-5 sm:p-8">
                <div className="mb-6 border-b border-[#EBDCD7] pb-4">
                  <p className="text-[11px] font-semibold tracking-[0.2em] text-[#593C3B] uppercase">
                    Interactive Gift Studio
                  </p>
                  <h1 className="mt-1.5 font-heading text-2xl font-medium text-[#332725] sm:text-4xl">
                    Build a Custom Combo Box
                  </h1>
                  <p className="mt-1 text-xs text-[#6F5A56] sm:text-sm">
                    Pick items to pack into your gift box and send the curated combo directly on WhatsApp.
                  </p>
                </div>
                <ComboBuilderStudio
                  comboPresets={homeData.comboPresets ?? []}
                  customer={customer}
                  active
                  onRequireAuth={requireCustomerAuth}
                />
              </div>
            </div>
          </div>
        ) : route.view === "about" ? (
          <AboutPageView
            storeInfo={homeData.storeInfo}
            testimonials={homeData.testimonials}
            onBackHome={handleGoHome}
            onBrowseCategories={() => handleOpenCategoryPage("all")}
            onOpenSupport={handleOpenSupportPage}
          />
        ) : route.view === "support" ? (
          <SupportPageView
            storeInfo={homeData.storeInfo}
            categories={homeData.categories}
            customer={customer}
            memberDiscountPercent={homeData.config.memberDiscountPercent}
            onBackHome={handleGoHome}
            onSelectCategory={handleOpenCategoryPage}
            onOpenWhatsApp={handleOpenWhatsApp}
          />
        ) : route.view === "account" ? (
          <AccountPageView
            customer={customer}
            cart={cart}
            allProducts={[
              ...homeData.featuredProducts,
              ...products.filter(
                (p) => !homeData.featuredProducts.some((fp) => fp.id === p.id)
              ),
            ]}
            wishlistProducts={[
              ...homeData.featuredProducts,
              ...products.filter(
                (p) => !homeData.featuredProducts.some((fp) => fp.id === p.id)
              ),
            ].filter((p) => wishlistIds.includes(p.id))}
            memberDiscountPercent={homeData.config.memberDiscountPercent}
            onBackHome={handleGoHome}
            onOpenCart={() => setCartOpen(true)}
            onOpenProduct={handleOpenProductPage}
            onToggleWishlist={handleToggleWishlist}
            onOpenSignIn={() => setAuthModalOpen(true)}
            onSignOut={() => {
              setStoredCustomerToken(null);
              setCustomer(null);
              handleGoHome();
            }}
          />
        ) : route.view === "product" && activeProductObj ? (
          <ProductDetailView
            product={activeProductObj}
            similarProducts={sameCategorySimilarProducts}
            wishlistIds={wishlistIds}
            memberDiscountPercent={homeData.config.memberDiscountPercent}
            onBack={() =>
              handleOpenCategoryPage(activeProductObj.categorySlug)
            }
            onOpenProduct={handleOpenProductPage}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            onOpenWhatsApp={handleOpenWhatsApp}
          />
        ) : (
          <>
            {/* 1. Hero Banner (Clean Typographic or Full-Bleed Art) */}
            <HeroBannerCarousel
              banners={homeData.banners}
              memberDiscountPercent={homeData.config.memberDiscountPercent}
              onNavigateTarget={handleNavigateTarget}
              onOpenSignIn={() => setAuthModalOpen(true)}
            />

            {/* Admin-Editable Trust Highlights Strip Below Hero */}
            <TrustHighlightsSection
              highlights={homeData.config.trustHighlights}
              memberDiscountPercent={homeData.config.memberDiscountPercent}
            />

            {/* 2. Signature Photocover (MAX 4 cards + View More) */}
            <PhotocoverSpotlightSection
              categories={homeData.categories}
              products={homeData.featuredProducts}
              memberDiscountPercent={homeData.config.memberDiscountPercent}
              onOpenCategoryPage={handleOpenCategoryPage}
              onOpenProduct={handleOpenProductPage}
              onAddToCart={handleAddToCart}
              onOpenWhatsApp={handleOpenWhatsApp}
            />

            {/* 3. Shop by Category (MAX 4 cards + View More) */}
            <CategoryDirectory
              categories={homeData.categories}
              activeCategorySlug={activeCategorySlug}
              onOpenCategoryPage={handleOpenCategoryPage}
            />

            {/* 4. How Custom Gifting Works */}
            <HowItWorksSection />

            {/* 5. Shop by Budget & Build a Combo Callout */}
            <BudgetAndComboSection
              onSelectBudget={handleSelectBudget}
              onOpenComboPage={handleOpenComboPage}
              onOpenSupportPage={handleOpenSupportPage}
            />

            {/* 6. Studio Reels */}
            <VideoReelsSection
              videos={homeData.videos}
              products={homeData.featuredProducts}
              onOpenProduct={handleOpenProductPage}
              onSelectCategory={handleOpenCategoryPage}
              onOpenWhatsApp={handleOpenWhatsApp}
            />

            {/* 7. Customer Love & Pan-India Dispatch */}
            <HomeReviewsAndDelivery
              testimonials={homeData.testimonials}
              onOpenAboutPage={handleOpenAboutPage}
              onOpenSupportPage={handleOpenSupportPage}
            />
          </>
        )}
        </Suspense>
      </main>

      <Footer
        storeInfo={homeData.storeInfo}
        categories={homeData.categories}
        onSelectCategory={handleOpenCategoryPage}
        onOpenWhatsApp={handleOpenWhatsApp}
        onOpenAdmin={
          APP_MODE === "all" ? () => pushPath("/admin", { view: "admin" }) : undefined
        }
      />

      {/* Unified Floating Support: Scroll-to-Top (on scroll) + Single Chat & WhatsApp Button */}
      <div className="fixed right-4 bottom-5 z-30 flex flex-col items-end gap-2.5 sm:right-5">
        {showScrollTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Scroll to top"
            className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#DEC9C2] bg-[#FFFFFF] text-[#332725] shadow-md transition-colors hover:bg-[#593C3B] hover:text-[#FFF5F2]"
          >
            <ArrowUp className="size-4" />
          </button>
        )}
        <GiftChatbot
          memberDiscountPercent={homeData.config.memberDiscountPercent}
          onOpenCategoryPage={handleOpenCategoryPage}
          onSelectBudget={handleSelectBudget}
          onOpenComboBuilder={handleOpenComboPage}
          onOpenSupportPage={handleOpenSupportPage}
          onOpenWhatsApp={handleOpenWhatsApp}
        />
      </div>

      <CartDrawer
        open={cartOpen}
        onOpenChange={setCartOpen}
        cart={cart}
        customer={customer}
        memberDiscountPercent={homeData.config.memberDiscountPercent}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onOpenSignIn={() => setAuthModalOpen(true)}
        onProceedToBulkQuote={() => handleOpenBulkQuote("Cart Order Customisation")}
      />

      <CustomerAuthModal
        open={authModalOpen}
        onOpenChange={(open) => {
          setAuthModalOpen(open);
          if (!open) {
            pendingAuthActionRef.current = null;
            setAuthReason(null);
          }
        }}
        googleClientId={homeData.config?.googleClientId}
        memberDiscountPercent={homeData.config.memberDiscountPercent}
        reason={authReason}
        onSuccess={async (user) => {
          const action = pendingAuthActionRef.current;
          pendingAuthActionRef.current = null;
          setAuthReason(null);
          setCustomer(user);
          try {
            const refreshedCart = await api.getCart();
            setCart(refreshedCart.cart);
          } catch {
            // Keep existing cart state if reload fails
          }
          if (action) {
            await action();
          }
        }}
      />

      <ComboBuilderModal
        open={comboModalOpen}
        onOpenChange={setComboModalOpen}
        comboPresets={homeData.comboPresets ?? []}
        customer={customer}
        onRequireAuth={requireCustomerAuth}
      />

      <WhatsAppModal
        open={whatsappOpen}
        onOpenChange={setWhatsappOpen}
        contextLabel={whatsappContext}
        customer={customer}
        onRequireAuth={requireCustomerAuth}
      />

      <BulkInquiryModal
        open={quoteModalOpen}
        onOpenChange={setQuoteModalOpen}
        categories={homeData.categories}
        prefillOccasion={quoteOccasionPrefill}
        customer={customer}
      />
    </div>
    </PandaProvider>
  );
}

export default App;
