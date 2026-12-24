import { useState } from "react";
import {
  ArrowRight,
  Check,
  Heart,
  LayoutGrid,
  MessageCircle,
  Share2,
  ShoppingCart,
} from "lucide-react";
import type { MainCategory, Product } from "@/types/catalog";
import { ProductVisual } from "@/components/ProductVisual";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatINR, getMemberPrice } from "@/lib/utils";

interface CategoryFeaturedSectionsProps {
  categories: MainCategory[];
  allFeaturedProducts: Product[];
  wishlistIds: string[];
  memberDiscountPercent?: number;
  onOpenCategoryPage: (categorySlug: string) => void;
  onOpenProduct: (productSlug: string) => void;
  onAddToCart: (product: Product, qty: number) => Promise<boolean | void>;
  onToggleWishlist: (productId: string) => void;
  onOpenWhatsApp: (context?: string) => void;
}

export function CategoryFeaturedSections({
  categories,
  allFeaturedProducts,
  wishlistIds,
  memberDiscountPercent = 5,
  onOpenCategoryPage,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
  onOpenWhatsApp,
}: CategoryFeaturedSectionsProps) {
  const [addedId, setAddedId] = useState<string | null>(null);

  const orderedCategories = [...categories].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );

  // Build only the first 2 populated category sections to avoid excessive home page scrolling on all devices
  const populatedCategories = orderedCategories
    .map((cat) => {
      const items =
        cat.slug === "shop-by-occasion"
          ? allFeaturedProducts
              .filter((p) => p.featured && p.occasionSlugs.length > 0)
              .slice(0, 2)
          : allFeaturedProducts
              .filter((p) => p.featured && p.categorySlug === cat.slug)
              .slice(0, 2);
      return { category: cat, items };
    })
    .filter((entry) => entry.items.length > 0);

  if (populatedCategories.length === 0) return null;

  const visibleTwoSections = populatedCategories.slice(0, 2);

  const handleQuickAdd = async (p: Product) => {
    const added = await onAddToCart(p, p.minOrderQty);
    if (added === false) return;
    setAddedId(p.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  const renderProductCard = (keyPrefix: string, product: Product) => {
    const memberPrice = getMemberPrice(product.price, memberDiscountPercent);
    const isWishlisted = wishlistIds.includes(product.id);
    const isAdded = addedId === product.id;

    return (
      <article
        key={`${keyPrefix}-${product.id}`}
        className="group flex flex-col justify-between rounded-xl border border-[#34302A] bg-[#252525] p-2.5 shadow-[0_1px_4px_rgba(70,17,51,0.04)] transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-3"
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
                className="absolute top-1.5 left-1.5 max-w-[calc(100%-2.75rem)] truncate px-1.5 py-0.5 text-[9px] sm:top-2 sm:left-2 sm:max-w-[calc(100%-3rem)] sm:px-2 sm:text-[10px]"
              >
                {product.badgeText}
              </Badge>
            )}

            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label={`Shortlist ${product.name}`}
              className="absolute top-1.5 right-1.5 flex size-7 cursor-pointer items-center justify-center rounded-full border border-[#34302A] bg-[#181818]/95 text-[#F7F4ED] shadow-xs transition-colors hover:bg-[#252525] sm:top-2 sm:right-2 sm:size-7.5"
            >
              <Heart
                className={cn(
                  "size-3.5",
                  isWishlisted && "fill-[#5B1842] text-[#D4AF6A]"
                )}
              />
            </button>
          </div>

          <h3 className="mt-2.5 line-clamp-2 font-heading text-xs font-bold leading-snug text-[#F7F4ED] sm:text-sm">
            <button
              type="button"
              onClick={() => onOpenProduct(product.slug)}
              className="cursor-pointer text-left hover:underline"
            >
              {product.name}
            </button>
          </h3>
        </div>

        <div className="mt-2.5 space-y-2 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <div className="flex items-baseline gap-1">
              {product.compareAtPrice && (
                <span className="text-[10px] text-[#A6A6A6] line-through">
                  {formatINR(product.compareAtPrice)}
                </span>
              )}
              <span className="text-xs font-bold text-[#F7F4ED] sm:text-sm">
                {formatINR(product.price)}
              </span>
              <span className="text-[10px] text-[#A6A6A6]">/pc</span>
            </div>

            <span className="rounded bg-[#D4AF6A]/15 px-1.5 py-0.5 text-[9px] font-bold text-[#E6C98E] sm:text-[10px]">
              Member {formatINR(memberPrice)}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <Button
              size="sm"
              className="h-8 flex-1 px-2 text-[11px] sm:text-xs"
              onClick={() => void handleQuickAdd(product)}
            >
              {isAdded ? (
                <>
                  <Check className="size-3" />
                  Added
                </>
              ) : (
                <>
                  <ShoppingCart className="size-3" />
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
  };

  return (
    <div className="border-b border-[#34302A] bg-[#111111]">
      {/* Desktop & Tablet: Show Only 2 Featured Category Sections + View More Navigation */}
      <div className="hidden md:block">
        <section className="py-10">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 md:grid-cols-2 lg:gap-10 lg:px-8">
            {visibleTwoSections.map(({ category, items }) => (
              <div
                key={category.slug}
                className="flex flex-col justify-between rounded-xl border border-[#34302A] bg-[#252525]/80 p-5 shadow-[0_1px_4px_rgba(70,17,51,0.03)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 border-b border-[#34302A] pb-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-heading text-xl font-bold text-[#F7F4ED]">
                        {category.name}
                      </h2>
                      <p className="mt-0.5 truncate text-xs text-[#A6A6A6]">
                        {category.tagline}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenCategoryPage(category.slug)}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[#34302A] bg-[#252525] px-3 py-1 text-xs font-semibold text-[#D4AF6A] transition-colors hover:bg-[#252525]"
                    >
                      View all
                      <ArrowRight className="size-3" />
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3.5">
                    {items.map((product) => renderProductCard(category.slug, product))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-center px-6">
            <Button
              size="lg"
              variant="outline"
              className="rounded-full border-[#D4AF6A]/40 px-8 font-semibold text-[#F7F4ED] hover:bg-[#252525]"
              onClick={() => onOpenCategoryPage("all")}
            >
              <LayoutGrid className="size-4" />
              View All Categories &amp; Collections
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </section>
      </div>

      {/* Mobile View: Show Only 2 Category Sections + "View All Categories" Navigation */}
      <div className="divide-y divide-[#34302A] md:hidden">
        {visibleTwoSections.map(({ category, items }, idx) => (
          <section
            key={`mob-${category.slug}`}
            className={cn("py-7", idx % 2 === 1 ? "bg-[#252525]/40" : "bg-[#111111]")}
          >
            <div className="px-3">
              <div className="flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="truncate font-heading text-lg font-bold text-[#F7F4ED]">
                    {category.name}
                  </h2>
                  <p className="truncate text-[11px] text-[#A6A6A6]">{category.tagline}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenCategoryPage(category.slug)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-xs font-semibold text-[#D4AF6A] hover:underline"
                >
                  View all
                  <ArrowRight className="size-3.5" />
                </button>
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-3">
                {items.map((product) => renderProductCard(`mob-${category.slug}`, product))}
              </div>
            </div>
          </section>
        ))}

        {/* Mobile View-All Categories CTA */}
        <div className="bg-[#252525]/55 px-4 py-6 text-center">
          <Button
            size="lg"
            className="w-full"
            onClick={() => onOpenCategoryPage("all")}
          >
            <LayoutGrid className="size-4" />
            View All Gift Categories &amp; Products
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
