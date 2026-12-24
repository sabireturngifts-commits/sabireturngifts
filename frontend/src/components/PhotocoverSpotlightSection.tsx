import { useEffect, useState } from "react";
import { ArrowRight, Check, MessageCircle, Share2, ShoppingCart, Sparkles } from "lucide-react";
import type { MainCategory, Product } from "@/types/catalog";
import { ProductVisual } from "@/components/ProductVisual";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatINR, getMemberPrice } from "@/lib/utils";

interface PhotocoverSpotlightSectionProps {
  categories: MainCategory[];
  products: Product[];
  memberDiscountPercent?: number;
  onOpenCategoryPage: (categorySlug: string, subcategorySlug?: string) => void;
  onOpenProduct: (slug: string) => void;
  onAddToCart: (product: Product, qty: number) => Promise<boolean | void>;
  onOpenWhatsApp: (context?: string) => void;
}

export function PhotocoverSpotlightSection({
  categories,
  products,
  memberDiscountPercent = 5,
  onOpenCategoryPage,
  onOpenProduct,
  onAddToCart,
  onOpenWhatsApp,
}: PhotocoverSpotlightSectionProps) {
  // Automatically bind to the normal Photocover / Chocolate main category managed in Admin -> Categories
  const spotlightCat =
    categories.find((c) => c.slug.includes("photocover") || c.name.toLowerCase().includes("photocover")) ??
    categories.find((c) => c.slug.includes("choco") || c.name.toLowerCase().includes("choco")) ??
    null;

  const subCategories = spotlightCat?.subcategories ?? [];
  const categoryProducts = spotlightCat
    ? products.filter((p) => p.categorySlug === spotlightCat.slug)
    : [];

  const [selectedSlug, setSelectedSlug] = useState<string>(subCategories[0]?.slug ?? "all");
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    if (!spotlightCat) return;
    if (subCategories.length === 0) {
      setSelectedSlug("all");
      return;
    }
    if (
      selectedSlug !== "all" &&
      !subCategories.some((s) => s.slug === selectedSlug)
    ) {
      setSelectedSlug(subCategories[0].slug);
    }
  }, [spotlightCat, subCategories, selectedSlug]);

  if (!spotlightCat || (subCategories.length === 0 && categoryProducts.length === 0)) {
    return null;
  }

  const activeSub =
    selectedSlug === "all"
      ? null
      : subCategories.find((s) => s.slug === selectedSlug) ?? subCategories[0] ?? null;

  const visibleProducts = activeSub
    ? categoryProducts.filter((p) => p.subcategorySlug === activeSub.slug)
    : categoryProducts;

  const handleAdd = async (product: Product) => {
    const ok = await onAddToCart(product, product.minOrderQty);
    if (ok === false) return;
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  const handleShare = async (p: Product) => {
    const shareText = `${p.name} — ${formatINR(p.price)} ${p.unitLabel} (Min ${p.minOrderQty} pcs) at Sabi Return Gifts`;
    if (navigator.share) {
      await navigator
        .share({ title: p.name, text: shareText, url: window.location.href })
        .catch(() => {});
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareText).catch(() => {});
    }
  };

  return (
    <section
      id="choco-photocover"
      className="border-b border-[#34302A] bg-gradient-to-b from-[#1A1712] via-[#151515] to-[#111111] py-12 sm:py-14"
      aria-labelledby="photocover-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF6A]/60 bg-[#D4AF6A]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E6C98E]">
            <Sparkles className="size-3.5" />
            Our Signature Specialty
          </div>
          <h2
            id="photocover-heading"
            className="mt-2.5 font-heading text-2xl font-bold text-[#F7F4ED] sm:text-3xl"
          >
            {spotlightCat.name}
          </h2>
          <p className="mx-auto mt-1.5 max-w-2xl text-xs text-[#A6A6A6] sm:text-sm">
            {spotlightCat.tagline ||
              "Custom photo-printed wrappers with your name, event date & theme."}
          </p>
        </div>

        {/* Sub-Category Cards from Admin -> Categories */}
        {subCategories.length > 0 && (
          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            {subCategories.slice(0, 3).map((sub) => {
              const isSelected = activeSub?.slug === sub.slug;
              const subProducts = categoryProducts.filter((p) => p.subcategorySlug === sub.slug);
              const previewImg = subProducts[0]?.imageUrl ?? spotlightCat.imageUrl;

              return (
                <button
                  key={sub.slug}
                  type="button"
                  onClick={() => setSelectedSlug(sub.slug)}
                  className={cn(
                    "group flex cursor-pointer items-center gap-3 rounded-xl border bg-[#252525] p-3 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#D4AF6A]/60 hover:shadow-md sm:flex-col sm:items-center sm:p-4 sm:text-center",
                    isSelected
                      ? "border-[#D4AF6A] ring-2 ring-[#D4AF6A]/30"
                      : "border-[#34302A]"
                  )}
                >
                  <div className="w-24 shrink-0 overflow-hidden rounded-lg sm:w-full">
                    <ProductVisual
                      visualType="photocover-chocolate"
                      imageUrl={previewImg}
                      alt={sub.name}
                      className="aspect-[4/3] border-0 bg-[#1C1A16]"
                    />
                  </div>
                  <div className="min-w-0 flex-1 sm:w-full">
                    <div className="flex flex-wrap items-center justify-between gap-1 sm:justify-center">
                      <h3 className="font-heading text-sm font-bold text-[#F7F4ED] group-hover:text-[#D4AF6A] sm:text-base">
                        {sub.name}
                      </h3>
                      <Badge
                        variant={isSelected ? "default" : "secondary"}
                        className="text-[10px]"
                      >
                        {subProducts.length} items
                      </Badge>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Active Sub-Category Products Underneath */}
        <div className="mt-7 rounded-2xl border border-[#34302A] bg-[#252525] p-4 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2D2A24] pb-3">
            <div>
              <h3 className="font-heading text-lg font-bold text-[#F7F4ED]">
                {activeSub ? activeSub.name : spotlightCat.name}
              </h3>
              <p className="mt-0.5 text-xs text-[#A6A6A6]">
                Showing {visibleProducts.length} product{visibleProducts.length === 1 ? "" : "s"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {subCategories.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedSlug(
                      selectedSlug === "all" ? subCategories[0].slug : "all"
                    )
                  }
                  className="cursor-pointer rounded-full border border-[#34302A] bg-[#111111] px-3.5 py-1.5 text-xs font-semibold text-[#F7F4ED] transition-colors hover:border-[#D4AF6A] hover:bg-[#252525]"
                >
                  {selectedSlug === "all"
                    ? `Filter: ${subCategories[0].name}`
                    : `Show All (${categoryProducts.length})`}
                </button>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenCategoryPage(spotlightCat.slug, activeSub?.slug)}
              >
                View Full Page
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </div>

          {visibleProducts.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#A6A6A6]">
              No products in this sub-category yet. Add products under{" "}
              <strong>{spotlightCat.name}</strong> in Admin → Products &amp; Uploads.
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {visibleProducts.map((product) => {
                const memberPrice = getMemberPrice(product.price, memberDiscountPercent);
                const isAdded = addedId === product.id;

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col justify-between rounded-xl border border-[#34302A] bg-[#1E1E1E] p-2.5 shadow-[0_1px_4px_rgba(70,17,51,0.04)] transition-all hover:-translate-y-0.5 hover:bg-[#252525] hover:shadow-md sm:p-3.5"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product.slug)}
                        className="relative block w-full cursor-pointer text-left focus:outline-none"
                      >
                        <ProductVisual
                          visualType={product.visualType}
                          imageUrl={product.imageUrl}
                          secondaryImageUrl={product.secondaryImageUrl}
                          images={product.images}
                          alt={product.name}
                        />
                        {product.badgeText && (
                          <Badge
                            variant="gold"
                            className="absolute top-2 left-2 px-1.5 py-0.5 text-[9px] sm:text-[10px]"
                          >
                            {product.badgeText}
                          </Badge>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenProduct(product.slug)}
                        className="mt-2.5 block cursor-pointer text-left font-heading text-xs font-bold leading-snug text-[#F7F4ED] hover:text-[#D4AF6A] sm:text-sm"
                      >
                        <span className="line-clamp-2">{product.name}</span>
                      </button>
                    </div>

                    <div className="mt-3 border-t border-[#2D2A24] pt-2.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-1">
                        <div className="flex items-baseline gap-1.5">
                          {product.compareAtPrice && product.compareAtPrice > product.price && (
                            <span className="text-[11px] text-[#7A7A7A] line-through">
                              {formatINR(product.compareAtPrice)}
                            </span>
                          )}
                          <span className="font-heading text-sm font-bold text-[#F7F4ED] sm:text-base">
                            {formatINR(product.price)}
                          </span>
                          <span className="text-[10px] text-[#A6A6A6]">
                            /pc
                          </span>
                        </div>
                        <span className="rounded bg-[#D4AF6A]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#E6C98E]">
                          Member {formatINR(memberPrice)}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          className="h-8 flex-1 px-2 text-[11px]"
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
                              Add to cart
                            </>
                          )}
                        </Button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenWhatsApp(
                              `${product.name} (${formatINR(product.price)} ${product.unitLabel})`
                            )
                          }
                          aria-label={`Order ${product.name} on WhatsApp`}
                          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md bg-[#1FA855] text-white hover:bg-[#178E46]"
                        >
                          <MessageCircle className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleShare(product)}
                          aria-label={`Share ${product.name}`}
                          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#34302A] bg-[#252525] text-[#F7F4ED] hover:bg-[#252525]"
                        >
                          <Share2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
