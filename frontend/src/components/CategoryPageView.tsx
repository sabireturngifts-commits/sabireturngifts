import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Heart,
  LayoutGrid,
  List,
  MessageCircle,
  Share2,
  ShoppingCart,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import type { ComboPreset, CustomerUser, MainCategory, Product } from "@/types/catalog";
import { ComboBuilderStudio } from "@/components/ComboBuilderStudio";
import { ProductVisual } from "@/components/ProductVisual";
import { ChocolateMelt } from "@/components/ChocolateMelt";
import { Button } from "@/components/ui/button";
import { PaginationBar } from "@/components/ui/pagination-bar";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn, formatINR, getMemberPrice } from "@/lib/utils";

const CATEGORY_PAGE_SIZE = 24;

const PRICE_BUCKETS = [
  { key: "under-50", label: "Under ₹50", min: 0, max: 50 },
  { key: "50-100", label: "₹50 – ₹100", min: 50, max: 100 },
  { key: "100-200", label: "₹100 – ₹200", min: 100, max: 200 },
  { key: "200-500", label: "₹200 – ₹500", min: 200, max: 500 },
  { key: "500-1000", label: "₹500 – ₹1,000", min: 500, max: 1000 },
  { key: "above-1000", label: "Above ₹1,000", min: 1000, max: Infinity },
];

const RATING_OPTIONS = [
  { value: 4.5, label: "4.5★ & above" },
  { value: 4.0, label: "4★ & above" },
  { value: 3.5, label: "3.5★ & above" },
];

function formatSlugLabel(slug: string): string {
  return slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

interface CategoryPageViewProps {
  category: MainCategory | null;
  categories: MainCategory[];
  products: Product[];
  comboPresets?: ComboPreset[];
  customer?: CustomerUser | null;
  activeSubcategorySlug?: string;
  activeBudgetKey?: string;
  sortBy: string;
  wishlistIds: string[];
  memberDiscountPercent?: number;
  onBackHome: () => void;
  onSelectCategory: (slug: string, subSlug?: string) => void;
  onClearBudgetFilter?: () => void;
  onSortChange: (sort: string) => void;
  onOpenProduct: (slug: string) => void;
  onAddToCart: (product: Product, qty: number) => Promise<boolean | void>;
  onToggleWishlist: (productId: string) => void;
  onOpenWhatsApp: (context?: string) => void;
  onRequireAuth?: (reason: string, pendingAction: () => void) => boolean;
}

export function CategoryPageView({
  category,
  categories,
  products,
  comboPresets = [],
  customer = null,
  activeSubcategorySlug,
  activeBudgetKey,
  sortBy,
  wishlistIds,
  memberDiscountPercent = 5,
  onBackHome,
  onSelectCategory,
  onClearBudgetFilter,
  onSortChange,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
  onOpenWhatsApp,
  onRequireAuth,
}: CategoryPageViewProps) {
  const [selectedSubs, setSelectedSubs] = useState<string[]>(
    activeSubcategorySlug ? [activeSubcategorySlug] : []
  );
  const [selectedPriceKeys, setSelectedPriceKeys] = useState<string[]>(
    activeBudgetKey && PRICE_BUCKETS.some((b) => b.key === activeBudgetKey)
      ? [activeBudgetKey]
      : []
  );
  const [minCustomPrice, setMinCustomPrice] = useState("");
  const [maxCustomPrice, setMaxCustomPrice] = useState("");
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>([]);
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyDiscounted, setOnlyDiscounted] = useState(false);
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [openSections, setOpenSections] = useState({
    categories: true,
    subcategories: true,
    price: true,
    occasion: true,
    rating: true,
    availability: true,
  });

  const [addedId, setAddedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  // Sync sub-category selection whenever route changes
  useEffect(() => {
    setSelectedSubs(activeSubcategorySlug ? [activeSubcategorySlug] : []);
    setPage(1);
  }, [category?.slug, activeSubcategorySlug]);

  // Sync Shop by Budget selection from Home / Chatbot into the visible Price filter
  const prevBudgetKeyRef = useRef<string | undefined>(activeBudgetKey);
  useEffect(() => {
    const prev = prevBudgetKeyRef.current;
    prevBudgetKeyRef.current = activeBudgetKey;
    if (activeBudgetKey && PRICE_BUCKETS.some((b) => b.key === activeBudgetKey)) {
      setSelectedPriceKeys([activeBudgetKey]);
      setMinCustomPrice("");
      setMaxCustomPrice("");
      setOpenSections((p) => ({ ...p, price: true }));
      setPage(1);
    } else if (prev && !activeBudgetKey) {
      setSelectedPriceKeys((curr) => curr.filter((k) => k !== prev));
    }
  }, [activeBudgetKey]);

  useEffect(() => {
    setPage(1);
  }, [
    selectedSubs,
    selectedPriceKeys,
    minCustomPrice,
    maxCustomPrice,
    selectedOccasions,
    minRating,
    onlyDiscounted,
    onlyFeatured,
    onlyInStock,
    sortBy,
  ]);

  // Unique occasions derived from current products
  const availableOccasions = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.occasionSlugs?.forEach((o) => set.add(o)));
    return Array.from(set).sort();
  }, [products]);

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleItem = (
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string
  ) => {
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const clearAllFilters = () => {
    setSelectedSubs([]);
    setSelectedPriceKeys([]);
    onClearBudgetFilter?.();
    setMinCustomPrice("");
    setMaxCustomPrice("");
    setSelectedOccasions([]);
    setMinRating(0);
    setOnlyDiscounted(false);
    setOnlyFeatured(false);
    setOnlyInStock(false);
    if (activeSubcategorySlug && category) {
      onSelectCategory(category.slug);
    }
  };

  const togglePriceKey = (key: string) => {
    const removing = selectedPriceKeys.includes(key);
    setSelectedPriceKeys((prev) =>
      prev.includes(key) ? prev.filter((i) => i !== key) : [...prev, key]
    );
    if (removing && key === activeBudgetKey) {
      onClearBudgetFilter?.();
    }
  };

  const filteredProducts = useMemo(() => {
    const minC = minCustomPrice.trim() ? Number(minCustomPrice) : undefined;
    const maxC = maxCustomPrice.trim() ? Number(maxCustomPrice) : undefined;

    return products.filter((p) => {
      if (selectedSubs.length > 0 && !selectedSubs.includes(p.subcategorySlug)) {
        return false;
      }

      if (selectedPriceKeys.length > 0) {
        const matchesBucket = selectedPriceKeys.some((key) => {
          const b = PRICE_BUCKETS.find((x) => x.key === key);
          if (!b) return false;
          return p.price >= b.min && p.price <= b.max;
        });
        if (!matchesBucket) return false;
      }

      if (minC !== undefined && !Number.isNaN(minC) && p.price < minC) {
        return false;
      }
      if (maxC !== undefined && !Number.isNaN(maxC) && p.price > maxC) {
        return false;
      }

      if (
        selectedOccasions.length > 0 &&
        !selectedOccasions.some((occ) => p.occasionSlugs?.includes(occ))
      ) {
        return false;
      }

      if (minRating > 0 && (p.rating ?? 0) < minRating) {
        return false;
      }

      if (
        onlyDiscounted &&
        !(p.compareAtPrice && p.compareAtPrice > p.price)
      ) {
        return false;
      }

      if (onlyFeatured && !p.featured) {
        return false;
      }

      if (onlyInStock && !p.inStock) {
        return false;
      }

      return true;
    });
  }, [
    products,
    selectedSubs,
    selectedPriceKeys,
    minCustomPrice,
    maxCustomPrice,
    selectedOccasions,
    minRating,
    onlyDiscounted,
    onlyFeatured,
    onlyInStock,
  ]);

  const activeFilterCount =
    selectedSubs.length +
    selectedPriceKeys.length +
    selectedOccasions.length +
    (minCustomPrice.trim() ? 1 : 0) +
    (maxCustomPrice.trim() ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (onlyDiscounted ? 1 : 0) +
    (onlyFeatured ? 1 : 0) +
    (onlyInStock ? 1 : 0);

  const safePage = Math.min(
    page,
    Math.max(1, Math.ceil(filteredProducts.length / CATEGORY_PAGE_SIZE))
  );
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * CATEGORY_PAGE_SIZE,
    safePage * CATEGORY_PAGE_SIZE
  );

  const handleAdd = async (p: Product) => {
    const added = await onAddToCart(p, p.minOrderQty);
    if (added === false) return;
    setAddedId(p.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  const handleShare = async (p: Product) => {
    const shareText = `${p.name} — ${formatINR(p.price)} ${p.unitLabel} at Sabi Return Gifts`;
    if (navigator.share) {
      await navigator
        .share({ title: p.name, text: shareText, url: window.location.href })
        .catch(() => {});
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareText).catch(() => {});
    }
  };

  const getDiscountPct = (p: Product) => {
    if (!p.compareAtPrice || p.compareAtPrice <= p.price) return 0;
    return Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100);
  };

  const renderFilterPanel = () => (
    <div className="flex h-full flex-col text-xs">
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 flex shrink-0 items-center justify-between border-b border-[#EBDCD7] bg-[#FFFFFF] px-4 pt-6 pb-3.5 lg:pt-7">
        <span className="font-heading text-base font-medium text-[#332725]">
          Filters
          {activeFilterCount > 0 && (
            <span className="ml-1.5 rounded-full bg-[#593C3B] px-1.5 py-0.5 font-sans text-[10px] font-semibold text-[#FFF5F2]">
              {activeFilterCount}
            </span>
          )}
        </span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="cursor-pointer text-[11px] font-semibold tracking-wide text-[#593C3B] uppercase hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Scrollable Filter Body */}
      <div className="flex-1 divide-y divide-[#EBDCD7] overflow-y-auto overscroll-contain pr-0.5 lg:max-h-[calc(100vh-204px)]">

      {/* Main Categories */}
      <div className="px-4 py-3.5">
        <button
          type="button"
          onClick={() => toggleSection("categories")}
          className="flex w-full cursor-pointer items-center justify-between text-[11px] font-semibold tracking-[0.12em] text-[#332725] uppercase"
        >
          <span>Categories</span>
          <ChevronDown
            className={cn(
              "size-3.5 text-[#6F5A56] transition-transform",
              openSections.categories && "rotate-180"
            )}
          />
        </button>

        {openSections.categories && (
          <div className="mt-2.5 max-h-56 space-y-1 overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => {
                onSelectCategory("all");
                setMobileFilterOpen(false);
              }}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between rounded-sm px-2 py-1.5 text-left transition-colors",
                !category
                  ? "bg-[#F9ECE8] font-semibold text-[#593C3B]"
                  : "text-[#564441] hover:bg-[#FFF5F2]"
              )}
            >
              <span>All Categories</span>
              {!category && <ChevronRight className="size-3" />}
            </button>

            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => {
                  onSelectCategory(cat.slug);
                  setMobileFilterOpen(false);
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-sm px-2 py-1.5 text-left transition-colors",
                  category?.slug === cat.slug
                    ? "bg-[#F9ECE8] font-semibold text-[#593C3B]"
                    : "text-[#564441] hover:bg-[#FFF5F2]"
                )}
              >
                <span className="truncate">{cat.name}</span>
                {category?.slug === cat.slug && <ChevronRight className="size-3 shrink-0" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Sub-Categories */}
      {category && category.slug !== "combo-sets" && category.subcategories.length > 0 && (
        <div className="px-4 py-3.5">
          <button
            type="button"
            onClick={() => toggleSection("subcategories")}
            className="flex w-full cursor-pointer items-center justify-between text-[11px] font-semibold tracking-[0.12em] text-[#332725] uppercase"
          >
            <span>Sub-Category</span>
            <ChevronDown
              className={cn(
                "size-3.5 text-[#6F5A56] transition-transform",
                openSections.subcategories && "rotate-180"
              )}
            />
          </button>

          {openSections.subcategories && (
            <div className="mt-2.5 max-h-48 space-y-2 overflow-y-auto pr-1">
              {category.subcategories.map((sub) => (
                <label
                  key={sub.slug}
                  className="flex cursor-pointer items-center gap-2 text-[#564441] hover:text-[#332725]"
                >
                  <input
                    type="checkbox"
                    checked={selectedSubs.includes(sub.slug)}
                    onChange={() =>
                      toggleItem(selectedSubs, setSelectedSubs, sub.slug)
                    }
                    className="size-3.5 rounded-sm border-[#DEC9C2] accent-[#593C3B]"
                  />
                  <span className="truncate">{sub.name}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Price Filter */}
      <div className="px-4 py-3.5">
        <button
          type="button"
          onClick={() => toggleSection("price")}
          className="flex w-full cursor-pointer items-center justify-between text-[11px] font-semibold tracking-[0.12em] text-[#332725] uppercase"
        >
          <span>Price per Piece</span>
          <ChevronDown
            className={cn(
              "size-3.5 text-[#6F5A56] transition-transform",
              openSections.price && "rotate-180"
            )}
          />
        </button>

        {openSections.price && (
          <div className="mt-2.5 space-y-2">
            {PRICE_BUCKETS.map((bucket) => (
              <label
                key={bucket.key}
                className="flex cursor-pointer items-center gap-2 text-[#564441] hover:text-[#332725]"
              >
                <input
                  type="checkbox"
                  checked={selectedPriceKeys.includes(bucket.key)}
                  onChange={() => togglePriceKey(bucket.key)}
                  className="size-3.5 rounded-sm border-[#DEC9C2] accent-[#593C3B]"
                />
                <span>{bucket.label}</span>
              </label>
            ))}

            <div className="flex items-center gap-1.5 pt-1.5">
              <input
                type="number"
                min={0}
                value={minCustomPrice}
                onChange={(e) => setMinCustomPrice(e.target.value)}
                placeholder="Min ₹"
                aria-label="Minimum price"
                className="h-8 w-full rounded-sm border border-[#DEC9C2] bg-[#FFF5F2] px-2 text-xs text-[#332725] focus:border-[#593C3B] focus:outline-none"
              />
              <span className="text-[#6F5A56]">–</span>
              <input
                type="number"
                min={0}
                value={maxCustomPrice}
                onChange={(e) => setMaxCustomPrice(e.target.value)}
                placeholder="Max ₹"
                aria-label="Maximum price"
                className="h-8 w-full rounded-sm border border-[#DEC9C2] bg-[#FFF5F2] px-2 text-xs text-[#332725] focus:border-[#593C3B] focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* Occasion Filter */}
      {availableOccasions.length > 0 && (
        <div className="px-4 py-3.5">
          <button
            type="button"
            onClick={() => toggleSection("occasion")}
            className="flex w-full cursor-pointer items-center justify-between text-[11px] font-semibold tracking-[0.12em] text-[#332725] uppercase"
          >
            <span>Occasion</span>
            <ChevronDown
              className={cn(
                "size-3.5 text-[#6F5A56] transition-transform",
                openSections.occasion && "rotate-180"
              )}
            />
          </button>

          {openSections.occasion && (
            <div className="mt-2.5 max-h-44 space-y-2 overflow-y-auto pr-1">
              {availableOccasions.map((occ) => (
                <label
                  key={occ}
                  className="flex cursor-pointer items-center gap-2 text-[#564441] hover:text-[#332725]"
                >
                  <input
                    type="checkbox"
                    checked={selectedOccasions.includes(occ)}
                    onChange={() =>
                      toggleItem(selectedOccasions, setSelectedOccasions, occ)
                    }
                    className="size-3.5 rounded-sm border-[#DEC9C2] accent-[#593C3B]"
                  />
                  <span>{formatSlugLabel(occ)}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Customer Rating */}
      <div className="px-4 py-3.5">
        <button
          type="button"
          onClick={() => toggleSection("rating")}
          className="flex w-full cursor-pointer items-center justify-between text-[11px] font-semibold tracking-[0.12em] text-[#332725] uppercase"
        >
          <span>Customer Ratings</span>
          <ChevronDown
            className={cn(
              "size-3.5 text-[#6F5A56] transition-transform",
              openSections.rating && "rotate-180"
            )}
          />
        </button>

        {openSections.rating && (
          <div className="mt-2.5 space-y-2">
            {RATING_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center gap-2 text-[#564441] hover:text-[#332725]"
              >
                <input
                  type="radio"
                  name="rating-filter"
                  checked={minRating === opt.value}
                  onChange={() =>
                    setMinRating(minRating === opt.value ? 0 : opt.value)
                  }
                  onClick={() => {
                    if (minRating === opt.value) setMinRating(0);
                  }}
                  className="size-3.5 accent-[#593C3B]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Offers & Availability */}
      <div className="px-4 py-3.5">
        <button
          type="button"
          onClick={() => toggleSection("availability")}
          className="flex w-full cursor-pointer items-center justify-between text-[11px] font-semibold tracking-[0.12em] text-[#332725] uppercase"
        >
          <span>Offers &amp; Stock</span>
          <ChevronDown
            className={cn(
              "size-3.5 text-[#6F5A56] transition-transform",
              openSections.availability && "rotate-180"
            )}
          />
        </button>

        {openSections.availability && (
          <div className="mt-2.5 space-y-2">
            <label className="flex cursor-pointer items-center gap-2 text-[#564441] hover:text-[#332725]">
              <input
                type="checkbox"
                checked={onlyDiscounted}
                onChange={(e) => setOnlyDiscounted(e.target.checked)}
                className="size-3.5 accent-[#593C3B]"
              />
              <span>Discounted Offers</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-[#564441] hover:text-[#332725]">
              <input
                type="checkbox"
                checked={onlyFeatured}
                onChange={(e) => setOnlyFeatured(e.target.checked)}
                className="size-3.5 accent-[#593C3B]"
              />
              <span>Bestsellers &amp; Featured</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-[#564441] hover:text-[#332725]">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="size-3.5 accent-[#593C3B]"
              />
              <span>In Stock Only</span>
            </label>
          </div>
        )}
      </div>
      </div>
    </div>
  );

  const sortOptions = [
    { key: "featured", label: "Popularity" },
    { key: "price-asc", label: "Price — Low to High" },
    { key: "price-desc", label: "Price — High to Low" },
    { key: "rating", label: "Top Rated" },
  ];

  const startItem =
    filteredProducts.length === 0 ? 0 : (safePage - 1) * CATEGORY_PAGE_SIZE + 1;
  const endItem = Math.min(safePage * CATEGORY_PAGE_SIZE, filteredProducts.length);

  return (
    <div className="bg-[#FFF5F2] pb-16">
      <div className="mx-auto max-w-[1440px] px-3 pt-4 sm:px-6 lg:px-8">
        {/* Combo Builder inline when viewing /category/combo-sets */}
        {category?.slug === "combo-sets" && (
          <div className="mb-6 rounded-sm border border-[#EBDCD7] bg-[#FFFFFF] p-4 sm:p-6">
            <ComboBuilderStudio
              comboPresets={comboPresets}
              customer={customer}
              active
              onRequireAuth={onRequireAuth}
            />
          </div>
        )}

        {/* Flipkart-Style Two-Column Listing Layout */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          {/* Desktop Sticky Scrollable Filter Sidebar */}
          <aside
            aria-label="Product filters"
            className="relative hidden w-[264px] shrink-0 overflow-visible lg:sticky lg:top-[124px] lg:block lg:max-h-[calc(100vh-148px)]"
          >
            <ChocolateMelt
              drips={5}
              length={14}
              barHeight={10}
              cornerRadius={8}
              fallingDrops={false}
              className="!z-[15]"
            />
            <div className="h-full overflow-hidden rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] lg:max-h-[calc(100vh-148px)]">
              {renderFilterPanel()}
            </div>
          </aside>

          {/* Right Product Listing Column */}
          <div className="min-w-0 flex-1">
            {/* Breadcrumb + Header + Sort Bar */}
            <div className="relative overflow-visible rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] px-4 pt-9 pb-4 sm:px-5 sm:pt-10">
              <ChocolateMelt
                drips={12}
                length={16}
                barHeight={10}
                cornerRadius={8}
                fallingDrops={false}
              />
              <div className="relative z-[3] flex flex-wrap items-center gap-1.5 text-[11px] text-[#6F5A56]">
                <button
                  type="button"
                  onClick={onBackHome}
                  className="cursor-pointer hover:text-[#593C3B] hover:underline"
                >
                  Home
                </button>
                <ChevronRight className="size-3" />
                <button
                  type="button"
                  onClick={() => onSelectCategory("all")}
                  className="cursor-pointer hover:text-[#593C3B] hover:underline"
                >
                  Categories
                </button>
                {category && (
                  <>
                    <ChevronRight className="size-3" />
                    <span className="font-medium text-[#332725]">{category.name}</span>
                  </>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h1 className="inline font-heading text-xl font-medium text-[#332725] sm:text-2xl">
                    {category?.name ?? "All Return Gifts"}
                  </h1>
                  <span className="ml-2.5 text-xs text-[#6F5A56]">
                    (Showing {startItem}–{endItem} of {filteredProducts.length} products)
                  </span>
                </div>

                {/* Mobile Filter Trigger */}
                <div className="flex items-center gap-2 lg:hidden">
                  <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
                    <SheetTrigger asChild>
                      <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                        <SlidersHorizontal className="size-3.5" />
                        Filters
                        {activeFilterCount > 0 && ` (${activeFilterCount})`}
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-[86vw] max-w-xs overflow-y-auto bg-[#FFFFFF] p-0">
                      <SheetHeader className="border-b border-[#EBDCD7] px-4 py-3 text-left">
                        <SheetTitle className="font-heading text-base font-medium text-[#332725]">
                          Refine Return Gifts
                        </SheetTitle>
                      </SheetHeader>
                      {renderFilterPanel()}
                    </SheetContent>
                  </Sheet>
                </div>
              </div>

              {/* Active Filter Chips */}
              {activeFilterCount > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {selectedSubs.map((sub) => (
                    <button
                      key={`chip-sub-${sub}`}
                      type="button"
                      onClick={() =>
                        setSelectedSubs((prev) => prev.filter((x) => x !== sub))
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-sm bg-[#F9ECE8] px-2 py-0.5 text-[11px] font-medium text-[#593C3B]"
                    >
                      {formatSlugLabel(sub)}
                      <X className="size-3" />
                    </button>
                  ))}
                  {selectedPriceKeys.map((pk) => {
                    const b = PRICE_BUCKETS.find((x) => x.key === pk);
                    return (
                      <button
                        key={`chip-price-${pk}`}
                        type="button"
                        onClick={() => togglePriceKey(pk)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-sm bg-[#F9ECE8] px-2 py-0.5 text-[11px] font-medium text-[#593C3B]"
                      >
                        {b?.label ?? pk}
                        <X className="size-3" />
                      </button>
                    );
                  })}
                  {selectedOccasions.map((occ) => (
                    <button
                      key={`chip-occ-${occ}`}
                      type="button"
                      onClick={() =>
                        setSelectedOccasions((prev) => prev.filter((x) => x !== occ))
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-sm bg-[#F9ECE8] px-2 py-0.5 text-[11px] font-medium text-[#593C3B]"
                    >
                      {formatSlugLabel(occ)}
                      <X className="size-3" />
                    </button>
                  ))}
                  {minRating > 0 && (
                    <button
                      type="button"
                      onClick={() => setMinRating(0)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-sm bg-[#F9ECE8] px-2 py-0.5 text-[11px] font-medium text-[#593C3B]"
                    >
                      {minRating}★ &amp; above
                      <X className="size-3" />
                    </button>
                  )}
                  {onlyDiscounted && (
                    <button
                      type="button"
                      onClick={() => setOnlyDiscounted(false)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-sm bg-[#F9ECE8] px-2 py-0.5 text-[11px] font-medium text-[#593C3B]"
                    >
                      Discounted
                      <X className="size-3" />
                    </button>
                  )}
                  {onlyFeatured && (
                    <button
                      type="button"
                      onClick={() => setOnlyFeatured(false)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-sm bg-[#F9ECE8] px-2 py-0.5 text-[11px] font-medium text-[#593C3B]"
                    >
                      Bestsellers
                      <X className="size-3" />
                    </button>
                  )}
                  {onlyInStock && (
                    <button
                      type="button"
                      onClick={() => setOnlyInStock(false)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-sm bg-[#F9ECE8] px-2 py-0.5 text-[11px] font-medium text-[#593C3B]"
                    >
                      In Stock
                      <X className="size-3" />
                    </button>
                  )}
                </div>
              )}

              {/* Flipkart-Style Sort By Bar + Grid/List Switch */}
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EBDCD7] pt-3">
                <div className="flex flex-wrap items-center gap-4 text-xs sm:gap-6">
                  <span className="font-semibold text-[#332725]">Sort By</span>
                  {sortOptions.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => onSortChange(opt.key)}
                      className={cn(
                        "cursor-pointer border-b-2 pb-1 transition-colors",
                        sortBy === opt.key
                          ? "border-[#593C3B] font-semibold text-[#593C3B]"
                          : "border-transparent text-[#6F5A56] hover:text-[#332725]"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="hidden items-center gap-1 sm:flex">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                    className={cn(
                      "inline-flex size-7 cursor-pointer items-center justify-center rounded-sm transition-colors",
                      viewMode === "grid"
                        ? "bg-[#593C3B] text-[#FFF5F2]"
                        : "text-[#6F5A56] hover:bg-[#F9ECE8]"
                    )}
                  >
                    <LayoutGrid className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                    className={cn(
                      "inline-flex size-7 cursor-pointer items-center justify-center rounded-sm transition-colors",
                      viewMode === "list"
                        ? "bg-[#593C3B] text-[#FFF5F2]"
                        : "text-[#6F5A56] hover:bg-[#F9ECE8]"
                    )}
                  >
                    <List className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Product Results */}
            {filteredProducts.length === 0 ? (
              category?.slug === "combo-sets" ? null : (
                <div className="mt-4 rounded-sm border border-[#EBDCD7] bg-[#FFFFFF] p-12 text-center">
                  <h2 className="font-heading text-xl font-medium text-[#332725]">
                    No products match these filters
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-xs text-[#6F5A56]">
                    Try clearing one or more filters or ask us directly on WhatsApp for custom
                    return gift batches.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    {activeFilterCount > 0 && (
                      <Button variant="outline" onClick={clearAllFilters}>
                        Clear All Filters
                      </Button>
                    )}
                    <Button
                      variant="whatsapp"
                      onClick={() => onOpenWhatsApp(category?.name ?? "Custom Return Gift")}
                    >
                      <MessageCircle className="size-4" />
                      Ask on WhatsApp
                    </Button>
                  </div>
                </div>
              )
            ) : viewMode === "list" ? (
              /* Flipkart-Style Horizontal List Rows */
              <div className="mt-4 divide-y divide-[#EBDCD7] rounded-sm border border-[#EBDCD7] bg-[#FFFFFF]">
                {paginatedProducts.map((product) => {
                  const memberPrice = getMemberPrice(product.price, memberDiscountPercent);
                  const discount = getDiscountPct(product);
                  const isWishlisted = wishlistIds.includes(product.id);
                  const isAdded = addedId === product.id;

                  return (
                    <article
                      key={product.id}
                      className="group grid grid-cols-1 gap-5 p-4 transition-colors hover:bg-[#FFF5F2]/50 sm:grid-cols-12 sm:p-5"
                    >
                      <div className="relative sm:col-span-3">
                        <button
                          type="button"
                          onClick={() => onOpenProduct(product.slug)}
                          className="block w-full cursor-pointer overflow-hidden rounded-sm focus:outline-none"
                        >
                          <ProductVisual
                            imageUrl={product.imageUrl}
                            secondaryImageUrl={product.secondaryImageUrl}
                            images={product.images}
                            alt={product.name}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(product.id)}
                          aria-label={`Shortlist ${product.name}`}
                          className="absolute top-2 right-2 flex size-7 cursor-pointer items-center justify-center rounded-full border border-[#EBDCD7] bg-white/95 text-[#332725]"
                        >
                          <Heart
                            className={cn(
                              "size-3.5",
                              isWishlisted && "fill-[#593C3B] text-[#593C3B]"
                            )}
                          />
                        </button>
                      </div>

                      <div className="flex flex-col justify-between sm:col-span-6">
                        <div>
                          <button
                            type="button"
                            onClick={() => onOpenProduct(product.slug)}
                            className="cursor-pointer text-left font-heading text-lg font-medium text-[#332725] transition-colors group-hover:text-[#593C3B]"
                          >
                            {product.name}
                          </button>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                            {product.rating > 0 && (
                              <span className="inline-flex items-center gap-0.5 rounded-sm bg-[#593C3B] px-1.5 py-0.5 text-[11px] font-semibold text-[#FFF5F2]">
                                {product.rating.toFixed(1)}
                                <Star className="size-2.5 fill-[#FFF5F2]" />
                              </span>
                            )}
                            {product.badgeText && (
                              <span className="bg-[#F9ECE8] px-2 py-0.5 text-[10px] font-semibold text-[#593C3B] uppercase">
                                {product.badgeText}
                              </span>
                            )}
                            <span className="text-[#6F5A56]">
                              Min order: {product.minOrderQty} pcs
                            </span>
                          </div>
                          {product.shortDescription && (
                            <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#564441]">
                              {product.shortDescription}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col justify-between sm:col-span-3 sm:items-end sm:text-right">
                        <div>
                          <div className="font-heading text-2xl font-medium text-[#332725]">
                            {formatINR(product.price)}
                            <span className="ml-1 font-sans text-xs text-[#6F5A56]">/pc</span>
                          </div>
                          {discount > 0 && product.compareAtPrice && (
                            <div className="mt-0.5 flex items-center gap-2 text-xs sm:justify-end">
                              <span className="text-[#6F5A56] line-through">
                                {formatINR(product.compareAtPrice)}
                              </span>
                              <span className="font-semibold text-[#593C3B]">
                                {discount}% off
                              </span>
                            </div>
                          )}
                          <div className="mt-1.5 inline-block bg-[#F9ECE8] px-2 py-0.5 text-[11px] font-semibold text-[#593C3B]">
                            Member {formatINR(memberPrice)}
                          </div>
                        </div>

                        <div className="mt-4 flex w-full items-center gap-2 sm:justify-end">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 border-[#593C3B]/70 bg-[#FFF5F2] font-semibold text-[#593C3B] hover:border-[#593C3B] hover:bg-[#FFF5F2] hover:text-[#593C3B] sm:flex-none sm:px-5"
                            onClick={() => void handleAdd(product)}
                          >
                            {isAdded ? (
                              <>
                                <Check className="size-3.5" />
                                Added
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="size-3.5" />
                                Add to Cart
                              </>
                            )}
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="outline"
                            aria-label={`Ask on WhatsApp about ${product.name}`}
                            onClick={() => onOpenWhatsApp(product.name)}
                            className="size-8 shrink-0 border-[#DEC9C2] text-[#593C3B]"
                          >
                            <MessageCircle className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              /* Clean Responsive Flipkart-Style Product Grid */
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                {paginatedProducts.map((product, idx) => {
                  const memberPrice = getMemberPrice(product.price, memberDiscountPercent);
                  const discount = getDiscountPct(product);
                  const isWishlisted = wishlistIds.includes(product.id);
                  const isAdded = addedId === product.id;

                  return (
                    <motion.article
                      key={product.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: Math.min(idx * 0.025, 0.2) }}
                      className="group flex flex-col justify-between rounded-sm border border-[#EBDCD7] bg-[#FFFFFF] p-2.5 transition-shadow hover:shadow-md sm:p-3.5"
                    >
                      <div>
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => onOpenProduct(product.slug)}
                            className="block w-full cursor-pointer text-left focus:outline-none"
                          >
                            <ProductVisual
                              imageUrl={product.imageUrl}
                              secondaryImageUrl={product.secondaryImageUrl}
                              images={product.images}
                              alt={product.name}
                            />
                          </button>

                          {product.badgeText && (
                            <span className="absolute top-2 left-2 max-w-[calc(100%-3rem)] truncate bg-[#FFFFFF]/95 px-2 py-0.5 text-[9px] font-semibold text-[#593C3B] uppercase sm:text-[10px]">
                              {product.badgeText}
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => onToggleWishlist(product.id)}
                            aria-label={`Shortlist ${product.name}`}
                            className="absolute top-2 right-2 flex size-7 cursor-pointer items-center justify-center rounded-full border border-[#EBDCD7] bg-[#FFFFFF]/95 text-[#332725] transition-colors hover:border-[#593C3B] sm:size-8"
                          >
                            <Heart
                              className={cn(
                                "size-3.5",
                                isWishlisted && "fill-[#593C3B] text-[#593C3B]"
                              )}
                            />
                          </button>
                        </div>

                        <h3 className="mt-2.5 line-clamp-2 font-heading text-xs font-medium leading-snug text-[#332725] sm:text-[15px]">
                          <button
                            type="button"
                            onClick={() => onOpenProduct(product.slug)}
                            className="cursor-pointer text-left transition-colors hover:text-[#593C3B]"
                          >
                            {product.name}
                          </button>
                        </h3>

                        <div className="mt-1.5 flex items-center gap-2 text-[11px]">
                          {product.rating > 0 && (
                            <span className="inline-flex items-center gap-0.5 rounded-sm bg-[#593C3B] px-1.5 py-0.5 text-[10px] font-semibold text-[#FFF5F2]">
                              {product.rating.toFixed(1)}
                              <Star className="size-2.5 fill-[#FFF5F2]" />
                            </span>
                          )}
                          <span className="text-[#6F5A56]">
                            Min {product.minOrderQty} pcs
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 border-t border-[#EBDCD7] pt-2.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-1">
                          <div className="flex flex-wrap items-baseline gap-1.5">
                            <span className="font-heading text-sm font-medium text-[#332725] sm:text-base">
                              {formatINR(product.price)}
                            </span>
                            {discount > 0 && product.compareAtPrice && (
                              <>
                                <span className="text-[10px] text-[#6F5A56] line-through sm:text-[11px]">
                                  {formatINR(product.compareAtPrice)}
                                </span>
                                <span className="text-[10px] font-semibold text-[#593C3B]">
                                  {discount}% off
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="mt-1 text-[10px] font-semibold text-[#593C3B]">
                          Member {formatINR(memberPrice)} /pc
                        </div>

                        <div className="mt-2.5 flex items-center gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 flex-1 border-[#593C3B]/70 bg-[#FFF5F2] px-2 text-[11px] font-semibold text-[#593C3B] hover:border-[#593C3B] hover:bg-[#FFF5F2] hover:text-[#593C3B] sm:text-xs"
                            onClick={() => void handleAdd(product)}
                          >
                            {isAdded ? (
                              <>
                                <Check className="size-3.5" />
                                Added
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="size-3.5" />
                                <span>
                                  Add<span className="hidden sm:inline"> to Cart</span>
                                </span>
                              </>
                            )}
                          </Button>

                          <button
                            type="button"
                            aria-label={`Ask on WhatsApp about ${product.name}`}
                            onClick={() => onOpenWhatsApp(product.name)}
                            className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[#DEC9C2] text-[#593C3B] transition-colors hover:bg-[#F9ECE8]"
                          >
                            <MessageCircle className="size-3.5" />
                          </button>

                          <button
                            type="button"
                            aria-label={`Share ${product.name}`}
                            onClick={() => void handleShare(product)}
                            className="hidden size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[#DEC9C2] text-[#6F5A56] transition-colors hover:border-[#593C3B] hover:text-[#593C3B] sm:inline-flex"
                          >
                            <Share2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}

            {filteredProducts.length > 0 && (
              <div className="mt-6">
                <PaginationBar
                  page={safePage}
                  pageSize={CATEGORY_PAGE_SIZE}
                  totalItems={filteredProducts.length}
                  onPageChange={(nextPage) => {
                    setPage(nextPage);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  itemLabel="products"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
