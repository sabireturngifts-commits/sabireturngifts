import { useState } from "react";
import {
  ArrowRight,
  Check,
  Heart,
  MessageCircle,
  ShoppingCart,
} from "lucide-react";
import type { MainCategory, Product } from "@/types/catalog";
import { ProductVisual } from "@/components/ProductVisual";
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

  // Max 2 curated category bands on Home page to maintain editorial pacing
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

  const bandOne = populatedCategories[0];
  const bandTwo = populatedCategories[1] ?? null;

  const handleQuickAdd = async (p: Product) => {
    const added = await onAddToCart(p, p.minOrderQty);
    if (added === false) return;
    setAddedId(p.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  const renderEditorialTile = (keyPrefix: string, product: Product) => {
    const memberPrice = getMemberPrice(product.price, memberDiscountPercent);
    const isWishlisted = wishlistIds.includes(product.id);
    const isAdded = addedId === product.id;

    return (
      <article
        key={`${keyPrefix}-${product.id}`}
        className="group flex flex-col justify-between"
      >
        <div>
          <div className="relative overflow-hidden rounded-sm border border-[#E3E6DC] bg-[#FFFFFF]">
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
                className="aspect-[4/3] rounded-none border-0 bg-[#FFFFFF]"
              />
            </button>

            {product.badgeText && (
              <span className="absolute top-2.5 left-2.5 bg-[#FFFFFF]/95 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#064E3B]">
                {product.badgeText}
              </span>
            )}

            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label={`Shortlist ${product.name}`}
              className="absolute top-2.5 right-2.5 flex size-8 cursor-pointer items-center justify-center rounded-full border border-[#E3E6DC] bg-[#FFFFFF]/95 text-[#202820] transition-colors hover:border-[#064E3B]"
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
              <span className="text-[10px] text-[#5B655B]">/pc</span>
            </div>

            <span className="text-[10px] font-semibold text-[#064E3B]">
              Member {formatINR(memberPrice)}
            </span>
          </div>

          <div className="mt-2.5 flex items-center gap-1.5">
            <Button
              size="sm"
              className="h-8 flex-1 rounded-sm px-2 text-[11px]"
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
                  Add to cart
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
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="border-b border-[#E3E6DC] bg-[#F8F7F0]">
      {/* Band 1: Asymmetric Editorial Split (Left sticky intro, right 2-column gallery) */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-between lg:col-span-4 lg:py-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#064E3B]">
                  Curated Edit 01
                </p>
                <h2 className="mt-2 font-heading text-2xl font-medium tracking-tight text-[#202820] sm:text-3xl">
                  {bandOne.category.name}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5B655B]">
                  {bandOne.category.tagline}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenCategoryPage(bandOne.category.slug)}
                  className="mt-5 inline-flex cursor-pointer items-center gap-2 border-b border-[#064E3B] pb-0.5 text-xs font-semibold text-[#064E3B] transition-opacity hover:opacity-75"
                >
                  Explore {bandOne.category.name}
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
              <p className="mt-6 hidden border-t border-[#D6DCCF] pt-4 text-xs text-[#5B655B] lg:block">
                Available in bulk quantities with custom tags, ribbons, and
                event branding.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:col-span-8">
              {bandOne.items.map((product) =>
                renderEditorialTile(bandOne.category.slug, product)
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Alternate Horizontal Editorial Cards on subtle Ivory-Sage shift */}
      {bandTwo && (
        <section className="border-t border-[#E3E6DC] bg-[#FFFFFF] py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 border-b border-[#D6DCCF] pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#064E3B]">
                  Curated Edit 02
                </p>
                <h2 className="mt-1.5 font-heading text-2xl font-medium tracking-tight text-[#202820] sm:text-3xl">
                  {bandTwo.category.name}
                </h2>
                <p className="mt-1 text-sm text-[#5B655B]">
                  {bandTwo.category.tagline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenCategoryPage(bandTwo.category.slug)}
                className="inline-flex w-fit cursor-pointer items-center gap-2 border-b border-[#064E3B] pb-0.5 text-xs font-semibold text-[#064E3B] transition-opacity hover:opacity-75"
              >
                View {bandTwo.category.name}
                <ArrowRight className="size-3.5" />
              </button>
            </div>

            {/* Horizontal 2-up showcase on desktop, clean 2-col on mobile */}
            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
              {bandTwo.items.map((product) => {
                const memberPrice = getMemberPrice(
                  product.price,
                  memberDiscountPercent
                );
                const isAdded = addedId === product.id;

                return (
                  <article
                    key={`b2-${product.id}`}
                    className="group grid grid-cols-1 items-center gap-5 border-b border-[#E3E6DC] pb-8 sm:grid-cols-5 md:border-b-0 md:pb-0"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product.slug)}
                      className="block w-full cursor-pointer overflow-hidden rounded-sm border border-[#E3E6DC] bg-[#F8F7F0] sm:col-span-3 focus:outline-none"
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

                    <div className="flex flex-col justify-center sm:col-span-2">
                      {product.badgeText && (
                        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#064E3B]">
                          {product.badgeText}
                        </span>
                      )}
                      <h3 className="mt-1.5 font-heading text-lg font-medium leading-snug text-[#202820]">
                        <button
                          type="button"
                          onClick={() => onOpenProduct(product.slug)}
                          className="cursor-pointer text-left transition-colors hover:text-[#064E3B]"
                        >
                          {product.name}
                        </button>
                      </h3>
                      <div className="mt-2.5 flex items-baseline gap-1.5">
                        <span className="font-heading text-lg font-medium text-[#202820]">
                          {formatINR(product.price)}
                        </span>
                        <span className="text-xs text-[#5B655B]">/pc</span>
                      </div>
                      <p className="mt-0.5 text-[11px] font-semibold text-[#064E3B]">
                        Member {formatINR(memberPrice)}
                      </p>

                      <div className="mt-4 flex items-center gap-2">
                        <Button
                          size="sm"
                          className="h-8 rounded-sm px-4 text-xs"
                          onClick={() => void handleQuickAdd(product)}
                        >
                          {isAdded ? (
                            <>
                              <Check className="size-3.5" />
                              Added
                            </>
                          ) : (
                            "Add to cart"
                          )}
                        </Button>
                        <button
                          type="button"
                          aria-label={`Ask on WhatsApp about ${product.name}`}
                          onClick={() => onOpenWhatsApp(product.name)}
                          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-sm border border-[#D6DCCF] text-[#064E3B] transition-colors hover:bg-[#EFF3EA]"
                        >
                          <MessageCircle className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-12 flex justify-center border-t border-[#E3E6DC] pt-8">
              <button
                type="button"
                onClick={() => onOpenCategoryPage("all")}
                className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-[#064E3B] px-7 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#064E3B] transition-colors hover:bg-[#064E3B] hover:text-[#F8F7F0]"
              >
                Browse All Categories
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
