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
      className="border-b border-[#E3E6DC] bg-[#FFFFFF] py-14 sm:py-20"
      aria-labelledby="catalog-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#064E3B]">
              Full Catalogue
            </p>
            <h2
              id="catalog-heading"
              className="mt-1.5 font-heading text-2xl font-medium tracking-tight text-[#202820] sm:text-3xl"
            >
              Featured Return Gifts &amp; Bestsellers
            </h2>
            <p className="mt-1 text-xs text-[#5B655B] sm:text-sm">
              Showing{" "}
              <strong className="font-semibold text-[#202820]">
                {products.length}
              </strong>{" "}
              curated products
              {activeBudgetLabel && ` · Budget: ${activeBudgetLabel}`}
              {searchQuery.trim() && ` · Matching "${searchQuery.trim()}"`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasFilters && (
              <Button
                variant="outline"
                size="sm"
                className="rounded-sm border-[#D6DCCF] text-[#202820]"
                onClick={onClearFilters}
              >
                <FilterX className="size-3.5" />
                Reset
              </Button>
            )}

            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="h-9 rounded-sm border border-[#D6DCCF] bg-[#FFFFFF] px-3 text-xs font-medium text-[#202820] focus:border-[#064E3B] focus:outline-none"
            >
              <option value="featured">Popular &amp; Bestsellers</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>

            {activeCategorySlug !== "all" && (
              <button
                type="button"
                onClick={() => onOpenCategoryPage(activeCategorySlug)}
                className="cursor-pointer border-b border-[#064E3B] pb-0.5 text-xs font-semibold text-[#064E3B] hover:opacity-75"
              >
                Full Category &rarr;
              </button>
            )}
          </div>
        </div>

        {/* Clean Underline Category Filter Strip */}
        <div className="mt-7 flex items-center gap-6 overflow-x-auto border-b border-[#E3E6DC]">
          <button
            type="button"
            onClick={() => onCategoryChange("all")}
            className={cn(
              "relative shrink-0 cursor-pointer pb-3 text-xs font-semibold transition-colors sm:text-sm",
              activeCategorySlug === "all"
                ? "text-[#064E3B]"
                : "text-[#5B655B] hover:text-[#202820]"
            )}
          >
            All Categories
            {activeCategorySlug === "all" && (
              <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#064E3B]" />
            )}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => onCategoryChange(cat.slug)}
              className={cn(
                "relative shrink-0 cursor-pointer pb-3 text-xs font-medium transition-colors sm:text-sm",
                activeCategorySlug === cat.slug
                  ? "font-semibold text-[#064E3B]"
                  : "text-[#5B655B] hover:text-[#202820]"
              )}
            >
              {cat.name}
              {activeCategorySlug === cat.slug && (
                <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#064E3B]" />
              )}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[4/5] animate-pulse rounded-sm border border-[#E3E6DC] bg-[#F8F7F0]"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mt-10 border border-[#E3E6DC] bg-[#F8F7F0] p-12 text-center">
            <h3 className="font-heading text-xl font-medium text-[#202820]">
              No matching products in this filter
            </h3>
            <p className="mt-1.5 text-xs text-[#5B655B]">
              Reset your filters or send your requirement directly on WhatsApp
              (+91 93634 38753).
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Button
                className="rounded-sm"
                onClick={() => onOpenWhatsApp("Custom Return Gift")}
              >
                <MessageCircle className="size-4" />
                Ask on WhatsApp
              </Button>
              <Button
                variant="outline"
                className="rounded-sm"
                onClick={onClearFilters}
              >
                Show All Gifts
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Spacious borderless catalog ledger grid */}
            <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
              {paginatedProducts.map((product) => {
                const memberPrice = getMemberPrice(
                  product.price,
                  memberDiscountPercent
                );
                const isWishlisted = wishlistIds.includes(product.id);
                const isAdded = addedId === product.id;

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative overflow-hidden rounded-sm border border-[#E3E6DC] bg-[#F8F7F0]">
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
                            className="aspect-[4/3] rounded-none border-0 bg-[#F8F7F0]"
                          />
                        </button>

                        {product.badgeText && (
                          <span className="absolute top-2.5 left-2.5 max-w-[calc(100%-3rem)] truncate bg-[#FFFFFF]/95 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#064E3B]">
                            {product.badgeText}
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => onToggleWishlist(product.id)}
                          aria-label={`Shortlist ${product.name}`}
                          className="absolute top-2.5 right-2.5 flex size-7.5 cursor-pointer items-center justify-center rounded-full border border-[#E3E6DC] bg-[#FFFFFF]/95 text-[#202820] transition-colors hover:border-[#064E3B] sm:size-8"
                        >
                          <Heart
                            className={cn(
                              "size-3.5",
                              isWishlisted && "fill-[#064E3B] text-[#064E3B]"
                            )}
                          />
                        </button>
                      </div>

                      <h3 className="mt-3 line-clamp-2 font-heading text-sm font-medium leading-snug text-[#202820] sm:text-base">
                        <button
                          type="button"
                          onClick={() => onOpenProduct(product.slug)}
                          className="cursor-pointer text-left transition-colors hover:text-[#064E3B]"
                        >
                          {product.name}
                        </button>
                      </h3>
                    </div>

                    <div className="mt-3 border-t border-[#E3E6DC] pt-2.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-1">
                        <div className="flex items-baseline gap-1.5">
                          {product.compareAtPrice && (
                            <span className="text-[11px] text-[#5B655B] line-through">
                              {formatINR(product.compareAtPrice)}
                            </span>
                          )}
                          <span className="font-heading text-sm font-medium text-[#202820] sm:text-base">
                            {formatINR(product.price)}
                          </span>
                          <span className="text-[10px] text-[#5B655B]">
                            /pc
                          </span>
                        </div>

                        <span className="text-[10px] font-semibold text-[#064E3B]">
                          Member {formatINR(memberPrice)}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center gap-1.5">
                        <Button
                          size="sm"
                          className="h-8 flex-1 rounded-sm px-2 text-[11px] sm:text-xs"
                          onClick={() => void handleQuickAdd(product)}
                        >
                          {isAdded ? (
                            <>
                              <Check className="size-3.5" />
                              Added
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="size-3.5" />
                              <span>Add</span>
                              <span className="hidden sm:inline">to cart</span>
                            </>
                          )}
                        </Button>

                        <button
                          type="button"
                          aria-label={`Ask on WhatsApp about ${product.name}`}
                          onClick={() => onOpenWhatsApp(product.name)}
                          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[#D6DCCF] text-[#064E3B] transition-colors hover:bg-[#EFF3EA]"
                        >
                          <MessageCircle className="size-3.5" />
                        </button>

                        <button
                          type="button"
                          aria-label={`Share ${product.name}`}
                          onClick={() => {
                            if (navigator.clipboard) {
                              void navigator.clipboard.writeText(
                                `${product.name} — ${formatINR(product.price)} at Sabi Return Gifts`
                              );
                            }
                          }}
                          className="hidden size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[#D6DCCF] text-[#5B655B] transition-colors hover:border-[#064E3B] hover:text-[#064E3B] sm:inline-flex"
                        >
                          <Share2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="mt-10">
              <PaginationBar
                page={safePage}
                pageSize={CATALOG_PAGE_SIZE}
                totalItems={products.length}
                onPageChange={(nextPage) => {
                  setPage(nextPage);
                  document
                    .getElementById("catalog")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                itemLabel="products"
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
