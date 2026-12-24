import { useEffect, useState } from "react";
import {
  Check,
  FilterX,
  Heart,
  MessageCircle,
  Share2,
  ShoppingCart,
} from "lucide-react";
import type { MainCategory, Product } from "@/types/catalog";
import { ProductVisual } from "@/components/ProductVisual";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { cn, formatINR, getMemberPrice } from "@/lib/utils";

const CATALOG_PAGE_SIZE = 30;

interface ProductCatalogSectionProps {
  products: Product[];
  categories: MainCategory[];
  isLoading: boolean;
  activeCategorySlug: string;
  activeBudgetLabel?: string;
  searchQuery: string;
  sortBy: string;
  wishlistIds: string[];
  memberDiscountPercent?: number;
  onCategoryChange: (slug: string) => void;
  onSortChange: (sort: string) => void;
  onClearFilters: () => void;
  onOpenProduct: (slug: string) => void;
  onOpenCategoryPage: (slug: string) => void;
  onAddToCart: (product: Product, quantity: number) => Promise<boolean | void>;
  onToggleWishlist: (productId: string) => void;
  onOpenWhatsApp: (context?: string) => void;
}

export function ProductCatalogSection({
  products,
  categories,
  isLoading,
  activeCategorySlug,
  activeBudgetLabel,
  searchQuery,
  sortBy,
  wishlistIds,
  memberDiscountPercent = 5,
  onCategoryChange,
  onSortChange,
  onClearFilters,
  onOpenProduct,
  onOpenCategoryPage,
  onAddToCart,
  onToggleWishlist,
  onOpenWhatsApp,
}: ProductCatalogSectionProps) {
  const [addedId, setAddedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [activeCategorySlug, activeBudgetLabel, searchQuery, sortBy]);

  const safePage = Math.min(
    page,
    Math.max(1, Math.ceil(products.length / CATALOG_PAGE_SIZE))
  );
  const paginatedProducts = products.slice(
    (safePage - 1) * CATALOG_PAGE_SIZE,
    safePage * CATALOG_PAGE_SIZE
  );

  const hasFilters =
    activeCategorySlug !== "all" ||
    Boolean(activeBudgetLabel) ||
    searchQuery.trim().length > 0;

  const handleQuickAdd = async (product: Product) => {
    const added = await onAddToCart(product, product.minOrderQty);
    if (added === false) return;
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <section
      id="catalog"
      className="border-b border-[#34302A] bg-[#111111] py-12 sm:py-14"
      aria-labelledby="catalog-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="catalog-heading"
              className="font-heading text-2xl font-bold text-[#F7F4ED] sm:text-3xl"
            >
              Featured Return Gifts &amp; Bestsellers
            </h2>
            <p className="mt-1 text-xs text-[#A6A6A6] sm:text-sm">
              Showing <strong className="text-[#F7F4ED]">{products.length}</strong> curated
              products
              {activeBudgetLabel && ` • Budget: ${activeBudgetLabel}`}
              {searchQuery.trim() && ` • Matching "${searchQuery.trim()}"`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasFilters && (
              <Button variant="softPink" size="sm" onClick={onClearFilters}>
                <FilterX className="size-3.5" />
                Reset Filters
              </Button>
            )}

            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="h-9 rounded-md border border-[#34302A] bg-[#252525] px-3 text-xs font-medium text-[#F7F4ED] focus:outline-none"
            >
              <option value="featured">Popular &amp; Bestsellers</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>

            {activeCategorySlug !== "all" && (
              <Button
                variant="link"
                size="sm"
                onClick={() => onOpenCategoryPage(activeCategorySlug)}
              >
                Open Full Category Page &rarr;
              </Button>
            )}
          </div>
        </div>

        {/* Exact 13-Category Quick Filter Strip */}
        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => onCategoryChange("all")}
            className={cn(
              "shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
              activeCategorySlug === "all"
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
              onClick={() => onCategoryChange(cat.slug)}
              className={cn(
                "shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                activeCategorySlug === cat.slug
                  ? "border-[#D4AF6A] bg-[#D4AF6A] text-[#111111]"
                  : "border-[#34302A] bg-[#252525] text-[#F7F4ED] hover:bg-[#252525]"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-xl border border-[#34302A] bg-[#252525] p-4"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mt-6 rounded-xl border border-[#34302A] bg-[#252525] p-10 text-center">
            <h3 className="font-heading text-xl font-bold text-[#F7F4ED]">
              No matching products in this filter
            </h3>
            <p className="mt-1.5 text-xs text-[#A6A6A6]">
              Reset your filters or send your requirement directly on WhatsApp (+91 93634 38753).
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <Button variant="whatsapp" onClick={() => onOpenWhatsApp("Custom Return Gift")}>
                <MessageCircle className="size-4" />
                Ask on WhatsApp
              </Button>
              <Button variant="outline" onClick={onClearFilters}>
                Show All Gifts
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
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
                        onClick={() => void handleQuickAdd(product)}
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
                        onClick={() => {
                          if (navigator.clipboard) {
                            void navigator.clipboard.writeText(
                              `${product.name} — ${formatINR(product.price)} at Sabi Return Gifts`
                            );
                          }
                        }}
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
              pageSize={CATALOG_PAGE_SIZE}
              totalItems={products.length}
              onPageChange={(nextPage) => {
                setPage(nextPage);
                document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
              }}
              itemLabel="products"
            />
          </>
        )}
      </div>
    </section>
  );
}
