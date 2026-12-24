import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  Heart,
  MessageCircle,
  Share2,
  ShoppingCart,
  SlidersHorizontal,
} from "lucide-react";
import type { ComboPreset, CustomerUser, MainCategory, Product } from "@/types/catalog";
import { ComboBuilderStudio } from "@/components/ComboBuilderStudio";
import { ProductVisual } from "@/components/ProductVisual";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { cn, formatINR, getMemberPrice } from "@/lib/utils";

const CATEGORY_PAGE_SIZE = 30;

interface CategoryPageViewProps {
  category: MainCategory | null;
  categories: MainCategory[];
  products: Product[];
  comboPresets?: ComboPreset[];
  customer?: CustomerUser | null;
  activeSubcategorySlug?: string;
  sortBy: string;
  wishlistIds: string[];
  memberDiscountPercent?: number;
  onBackHome: () => void;
  onSelectCategory: (slug: string, subSlug?: string) => void;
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
  sortBy,
  wishlistIds,
  memberDiscountPercent = 5,
  onBackHome,
  onSelectCategory,
  onSortChange,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
  onOpenWhatsApp,
  onRequireAuth,
}: CategoryPageViewProps) {
  const [maxPriceFilter, setMaxPriceFilter] = useState<string>("all");
  const [addedId, setAddedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [category?.slug, activeSubcategorySlug, maxPriceFilter, sortBy]);

  const displayedProducts = products.filter((p) => {
    if (maxPriceFilter === "under-100") return p.price <= 100;
    if (maxPriceFilter === "100-250") return p.price >= 100 && p.price <= 250;
    if (maxPriceFilter === "above-250") return p.price > 250;
    return true;
  });

  const safePage = Math.min(
    page,
    Math.max(1, Math.ceil(displayedProducts.length / CATEGORY_PAGE_SIZE))
  );
  const paginatedProducts = displayedProducts.slice(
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
      await navigator.share({ title: p.name, text: shareText, url: window.location.href }).catch(() => {});
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareText).catch(() => {});
    }
  };

  return (
    <div className="bg-[#111111] pb-16">
      {/* Breadcrumb & Category Banner Header */}
      <div className="border-b border-[#34302A] bg-[#252525] py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#D4AF6A] hover:underline"
          >
            <ArrowLeft className="size-3.5" />
            Home / Shop / {category?.name ?? "All Collections"}
          </button>

          <div className="mt-4 text-center">
            <h1 className="font-heading text-3xl font-bold text-[#F7F4ED] sm:text-4xl">
              {category?.name ?? "All Return Gift Collections"}
            </h1>
            <p className="mx-auto mt-2 max-w-2xl text-xs leading-relaxed text-[#DDD8CE] sm:text-sm">
              {category?.description ??
                "Browse customised return gifts, signature photocover chocolates, traditional tamboolam sets, and corporate hampers delivered across India."}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-[#F7F4ED]">
              <span className="font-semibold">Ordering 50 or more?</span>
              <span>Tell us your event and we will suggest the right gifts.</span>
              <Button
                variant="whatsapp"
                size="sm"
                onClick={() => onOpenWhatsApp(category?.name ?? "Bulk Return Gift Inquiry")}
              >
                <MessageCircle className="size-3.5" />
                Ask on WhatsApp
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Mobile Selectors + Desktop Category Pill Switcher */}
      <div className="mx-auto max-w-7xl px-3 pt-4 sm:px-6 sm:pt-6 lg:px-8">
        {/* Mobile & Small Tablet Dropdowns (Zero Vertical Clutter) */}
        <div className="grid grid-cols-1 gap-2 rounded-lg border border-[#34302A] bg-[#252525] p-3 sm:grid-cols-2 md:hidden">
          <div>
            <label htmlFor="mob-cat-select" className="block text-[10px] font-semibold uppercase tracking-wide text-[#A6A6A6]">
              Category
            </label>
            <select
              id="mob-cat-select"
              value={category?.slug ?? "all"}
              onChange={(e) => onSelectCategory(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-[#34302A] bg-[#111111] px-2.5 text-xs font-semibold text-[#F7F4ED] focus:outline-none"
            >
              <option value="all">All Gift Categories</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {category && category.slug !== "combo-sets" && category.subcategories.length > 0 && (
            <div>
              <label htmlFor="mob-sub-select" className="block text-[10px] font-semibold uppercase tracking-wide text-[#A6A6A6]">
                Sub-Category
              </label>
              <select
                id="mob-sub-select"
                value={activeSubcategorySlug ?? ""}
                onChange={(e) =>
                  onSelectCategory(category.slug, e.target.value || undefined)
                }
                className="mt-1 h-9 w-full rounded-md border border-[#34302A] bg-[#111111] px-2.5 text-xs font-semibold text-[#F7F4ED] focus:outline-none"
              >
                <option value="">All {category.name}</option>
                {category.subcategories.map((sub) => (
                  <option key={sub.slug} value={sub.slug}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Desktop Pill Switcher (All 13 Categories) */}
        <div className="hidden flex-wrap items-center gap-2 rounded-lg border border-[#34302A] bg-[#252525] p-3 md:flex">
          <button
            type="button"
            onClick={() => onSelectCategory("all")}
            className={cn(
              "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
              !category
                ? "border-[#D4AF6A] bg-[#D4AF6A] text-[#111111]"
                : "border-[#34302A] bg-[#252525] text-[#F7F4ED] hover:bg-[#252525]"
            )}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => onSelectCategory(cat.slug)}
              className={cn(
                "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                category?.slug === cat.slug
                  ? "border-[#D4AF6A] bg-[#D4AF6A] text-[#111111]"
                  : "border-[#34302A] bg-[#252525] text-[#F7F4ED] hover:bg-[#252525]"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Desktop Sub-category Pills (hidden on combo-sets since Custom Combo Studio shows Admin Combo tabs) */}
        {category && category.slug !== "combo-sets" && category.subcategories.length > 0 && (
          <div className="mt-3 hidden flex-wrap items-center gap-1.5 md:flex">
            <button
              type="button"
              onClick={() => onSelectCategory(category.slug)}
              className={cn(
                "cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-semibold",
                !activeSubcategorySlug
                  ? "border-[#D4AF6A] bg-[#252525] text-[#F7F4ED]"
                  : "border-[#34302A] bg-[#252525] text-[#A6A6A6] hover:text-[#F7F4ED]"
              )}
            >
              All {category.name}
            </button>
            {category.subcategories.map((sub) => (
              <button
                key={sub.slug}
                type="button"
                onClick={() => onSelectCategory(category.slug, sub.slug)}
                className={cn(
                  "cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors",
                  activeSubcategorySlug === sub.slug
                    ? "border-[#D4AF6A] bg-[#D4AF6A] text-[#111111]"
                    : "border-[#34302A] bg-[#252525] text-[#DDD8CE] hover:bg-[#252525]"
                )}
              >
                {sub.name}
              </button>
            ))}
          </div>
        )}

        {/* Custom Gift Box Studio shown on Combo Sets page — identical to Build a Combo */}
        {category?.slug === "combo-sets" && (
          <div className="mt-6 rounded-xl border border-[#34302A] bg-[#252525] p-4 shadow-xs sm:p-6">
            <ComboBuilderStudio
              comboPresets={comboPresets}
              customer={customer}
              active
              onRequireAuth={onRequireAuth}
            />
          </div>
        )}

        {/* Count & Filter Bar (hidden on combo-sets if no extra ready-made SKU products exist) */}
        {(category?.slug !== "combo-sets" || displayedProducts.length > 0) && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#A6A6A6]">
              {category?.slug === "combo-sets" ? "Ready-made combos: " : "Showing "}
              <strong className="font-semibold text-[#F7F4ED]">
                {displayedProducts.length}
              </strong>{" "}
              {category?.name.toLowerCase() ?? "return gifts"}
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5 rounded-md border border-[#34302A] bg-[#252525] px-3 py-1.5 text-xs">
                <SlidersHorizontal className="size-3.5 text-[#D4AF6A]" />
                <select
                  aria-label="Filter by price"
                  value={maxPriceFilter}
                  onChange={(e) => setMaxPriceFilter(e.target.value)}
                  className="bg-transparent font-medium text-[#F7F4ED] focus:outline-none"
                >
                  <option value="all">Price Filter: All</option>
                  <option value="under-100">Under Rs. 100</option>
                  <option value="100-250">Rs. 100 – Rs. 250</option>
                  <option value="above-250">Above Rs. 250</option>
                </select>
              </div>

              <div className="rounded-md border border-[#34302A] bg-[#252525] px-3 py-1.5 text-xs">
                <select
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) => onSortChange(e.target.value)}
                  className="bg-transparent font-medium text-[#F7F4ED] focus:outline-none"
                >
                  <option value="featured">Latest &amp; Bestsellers</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* 4-Column Product Grid */}
        {displayedProducts.length === 0 ? (
          category?.slug === "combo-sets" ? null : (
            <div className="mt-8 rounded-lg border border-[#34302A] bg-[#252525] p-10 text-center">
              <h2 className="font-heading text-xl font-bold text-[#F7F4ED]">
                Custom Batch Available for This Sub-Category
              </h2>
              <p className="mx-auto mt-2 max-w-md text-xs text-[#A6A6A6]">
                Upload products into this category from the Admin Dashboard or ask on WhatsApp for
                our latest catalogue sheet.
              </p>
              <div className="mt-4 flex justify-center gap-3">
                <Button
                  variant="whatsapp"
                  onClick={() => onOpenWhatsApp(activeSubcategorySlug || category?.name)}
                >
                  <MessageCircle className="size-4" />
                  Ask on WhatsApp
                </Button>
                <Button variant="outline" onClick={() => onSelectCategory("all")}>
                  View All Products
                </Button>
              </div>
            </div>
          )
        ) : (
          <>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {paginatedProducts.map((product) => {
                const memberPrice = getMemberPrice(product.price, memberDiscountPercent);
              const isWishlisted = wishlistIds.includes(product.id);
              const isAdded = addedId === product.id;

              return (
                <article
                  key={product.id}
                  className="group flex flex-col justify-between rounded-xl border border-[#34302A] bg-[#252525] p-2.5 shadow-[0_1px_4px_rgba(70,17,51,0.04)] transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-3.5"
                >
                  <div>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product.slug)}
                        className="block w-full cursor-pointer text-left focus:outline-none"
                      >
                        <ProductVisual
                          visualType={product.visualType}
                          imageUrl={product.imageUrl}
                          secondaryImageUrl={product.secondaryImageUrl}
                          images={product.images}
                          alt={product.name}
                        />
                      </button>

                      {product.badgeText && (
                        <Badge
                          variant="gold"
                          className="absolute top-1.5 left-1.5 max-w-[calc(100%-2.75rem)] truncate px-1.5 py-0.5 text-[9px] sm:top-2.5 sm:left-2.5 sm:max-w-[calc(100%-3rem)] sm:px-2.5 sm:text-[11px]"
                        >
                          {product.badgeText}
                        </Badge>
                      )}

                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product.id)}
                        aria-label={`Shortlist ${product.name}`}
                        className="absolute top-1.5 right-1.5 flex size-7 cursor-pointer items-center justify-center rounded-full border border-[#34302A] bg-[#181818]/95 text-[#F7F4ED] shadow-xs transition-colors hover:bg-[#252525] sm:top-2.5 sm:right-2.5 sm:size-8"
                      >
                        <Heart
                          className={cn(
                            "size-3.5 sm:size-4",
                            isWishlisted && "fill-[#5B1842] text-[#D4AF6A]"
                          )}
                        />
                      </button>
                    </div>

                    <h3 className="mt-2.5 line-clamp-2 font-heading text-xs font-bold leading-snug text-[#F7F4ED] sm:mt-3 sm:text-base">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product.slug)}
                        className="cursor-pointer text-left hover:underline"
                      >
                        {product.name}
                      </button>
                    </h3>
                  </div>

                  <div className="mt-2.5 space-y-2 pt-1.5 sm:mt-3 sm:space-y-2.5 sm:pt-2">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <div className="flex items-baseline gap-1">
                        {product.compareAtPrice && (
                          <span className="text-[10px] text-[#A6A6A6] line-through sm:text-[11px]">
                            {formatINR(product.compareAtPrice)}
                          </span>
                        )}
                        <span className="text-xs font-bold text-[#F7F4ED] sm:text-sm">
                          {formatINR(product.price)}
                        </span>
                        <span className="text-[10px] text-[#A6A6A6] sm:text-[11px]">/pc</span>
                      </div>

                      <span className="rounded bg-[#D4AF6A]/15 px-1.5 py-0.5 text-[9px] font-bold text-[#E6C98E] sm:px-2 sm:text-[11px]">
                        Member {formatINR(memberPrice)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 sm:gap-1.5">
                      <Button
                        size="sm"
                        className="h-8 flex-1 px-2 text-[11px] sm:h-8.5 sm:px-3.5 sm:text-xs"
                        onClick={() => void handleAdd(product)}
                      >
                        {isAdded ? (
                          <>
                            <Check className="size-3 sm:size-3.5" />
                            Added
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="size-3 sm:size-3.5" />
                            <span>Add</span>
                            <span className="hidden sm:inline">to cart</span>
                          </>
                        )}
                      </Button>

                      <Button
                        size="icon-sm"
                        variant="whatsapp"
                        className="size-8 shrink-0"
                        aria-label={`Ask on WhatsApp about ${product.name}`}
                        onClick={() => onOpenWhatsApp(product.name)}
                      >
                        <MessageCircle className="size-3.5" />
                      </Button>

                      <Button
                        size="icon-sm"
                        variant="outline"
                        className="hidden size-8 shrink-0 sm:inline-flex"
                        aria-label={`Share ${product.name}`}
                        onClick={() => void handleShare(product)}
                      >
                        <Share2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
            </div>
            <PaginationBar
              page={safePage}
              pageSize={CATEGORY_PAGE_SIZE}
              totalItems={displayedProducts.length}
              onPageChange={(nextPage) => {
                setPage(nextPage);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              itemLabel="products"
            />
          </>
        )}
      </div>
    </div>
  );
}
