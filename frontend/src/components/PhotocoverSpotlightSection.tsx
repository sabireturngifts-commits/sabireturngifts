import { useEffect, useState } from "react";
import { MessageCircle, Share2, Sparkles } from "lucide-react";
import type { PhotocoverPayload, PhotocoverProduct } from "@/types/catalog";
import { ProductVisual } from "@/components/ProductVisual";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatINR, getMemberPrice } from "@/lib/utils";

interface PhotocoverSpotlightSectionProps {
  photocover?: PhotocoverPayload;
  memberDiscountPercent?: number;
  onOpenWhatsApp: (context?: string) => void;
}

export function PhotocoverSpotlightSection({
  photocover,
  memberDiscountPercent = 5,
  onOpenWhatsApp,
}: PhotocoverSpotlightSectionProps) {
  const categories = photocover?.categories ?? [];
  const allProducts = photocover?.products ?? [];
  const [selectedSlug, setSelectedSlug] = useState<string>(categories[0]?.slug ?? "all");

  useEffect(() => {
    if (categories.length === 0) return;
    if (
      selectedSlug !== "all" &&
      !categories.some((c) => c.slug === selectedSlug)
    ) {
      setSelectedSlug(categories[0].slug);
    }
  }, [categories, selectedSlug]);

  if (categories.length === 0) return null;

  const activeCategory =
    selectedSlug === "all"
      ? null
      : categories.find((c) => c.slug === selectedSlug) ?? categories[0];

  const visibleProducts =
    selectedSlug === "all"
      ? allProducts
      : allProducts.filter((p) => p.subcategorySlug === activeCategory?.slug);

  const handleShare = async (p: PhotocoverProduct) => {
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
      className="border-b border-[#E8DDD7] bg-gradient-to-b from-[#F8ECE8]/70 via-[#FDFBF7] to-[#FDFBF7] py-12 sm:py-14"
      aria-labelledby="photocover-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Flagship Section Title */}
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D4A437]/60 bg-[#FEF3C7] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#78350F]">
            <Sparkles className="size-3.5" />
            Our Signature Specialty
          </div>
          <h2
            id="photocover-heading"
            className="mt-2.5 font-heading text-2xl font-bold text-[#461133] sm:text-3xl"
          >
            Choco Photocover Collections
          </h2>
          <p className="mx-auto mt-1.5 max-w-2xl text-xs text-[#6B7280] sm:text-sm">
            Custom photo-printed wrappers with your name, event date &amp; theme — choose a
            chocolate category below to explore its designs and prices.
          </p>
        </div>

        {/* 3 Sub-Category Cards */}
        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {categories.map((cat) => {
            const isSelected = activeCategory?.slug === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedSlug(cat.slug)}
                className={cn(
                  "group flex cursor-pointer items-center gap-3 rounded-xl border bg-white p-3 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#5B1842]/60 hover:shadow-md sm:flex-col sm:items-center sm:p-4 sm:text-center",
                  isSelected
                    ? "border-[#5B1842] ring-2 ring-[#5B1842]/20"
                    : "border-[#E8DDD7]"
                )}
              >
                <div className="w-24 shrink-0 overflow-hidden rounded-lg sm:w-full">
                  <ProductVisual
                    visualType="photocover-chocolate"
                    imageUrl={cat.imageUrl}
                    alt={cat.name}
                    className="aspect-[4/3] border-0 bg-[#F8ECE8]/50"
                  />
                </div>
                <div className="min-w-0 flex-1 sm:w-full">
                  <div className="flex flex-wrap items-center justify-between gap-1 sm:justify-center">
                    <h3 className="font-heading text-sm font-bold text-[#461133] group-hover:text-[#5B1842] sm:text-base">
                      {cat.name}
                    </h3>
                    <Badge
                      variant={isSelected ? "default" : "secondary"}
                      className="text-[10px]"
                    >
                      {cat.productCount} items
                    </Badge>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] text-[#6B7280]">
                    {cat.tagline}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Sub-Category Products Underneath */}
        <div className="mt-7 rounded-2xl border border-[#E8DDD7] bg-white p-4 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3EAE5] pb-3">
            <div>
              <h3 className="font-heading text-lg font-bold text-[#461133]">
                {activeCategory ? activeCategory.name : "All Choco Photocover"}
              </h3>
              {activeCategory?.description && (
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  {activeCategory.description}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                setSelectedSlug(
                  selectedSlug === "all" ? categories[0].slug : "all"
                )
              }
              className="cursor-pointer rounded-full border border-[#E8DDD7] bg-[#FDFBF7] px-3.5 py-1.5 text-xs font-semibold text-[#461133] transition-colors hover:border-[#5B1842] hover:bg-[#F8ECE8]"
            >
              {selectedSlug === "all"
                ? `Show ${categories[0].name}`
                : `View All (${allProducts.length})`}
            </button>
          </div>

          {visibleProducts.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#6B7280]">
              No products added under this sub-category yet. Add them from Admin → Choco Photocover.
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {visibleProducts.map((product) => {
                const memberPrice = getMemberPrice(product.price, memberDiscountPercent);
                return (
                  <article
                    key={product.id}
                    className="group flex flex-col justify-between rounded-xl border border-[#E8DDD7] bg-[#FDFBF7]/60 p-2.5 shadow-[0_1px_4px_rgba(70,17,51,0.04)] transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md sm:p-3.5"
                  >
                    <div>
                      <div className="relative">
                        <ProductVisual
                          visualType="photocover-chocolate"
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
                      </div>

                      <h4 className="mt-2.5 line-clamp-2 font-heading text-xs font-bold leading-snug text-[#461133] sm:text-sm">
                        {product.name}
                      </h4>
                      <p className="mt-1 line-clamp-2 text-[11px] text-[#6B7280]">
                        {product.shortDescription}
                      </p>
                    </div>

                    <div className="mt-3 border-t border-[#F3EAE5] pt-2.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-1">
                        <div className="flex items-baseline gap-1.5">
                          {product.compareAtPrice && product.compareAtPrice > product.price && (
                            <span className="text-[11px] text-[#9CA3AF] line-through">
                              {formatINR(product.compareAtPrice)}
                            </span>
                          )}
                          <span className="font-heading text-sm font-bold text-[#461133] sm:text-base">
                            {formatINR(product.price)}
                          </span>
                          <span className="text-[10px] text-[#6B7280]">
                            {product.unitLabel}
                          </span>
                        </div>
                        <span className="rounded bg-[#FEF3C7] px-1.5 py-0.5 text-[10px] font-bold text-[#78350F]">
                          Member {formatINR(memberPrice)}
                        </span>
                      </div>

                      <div className="mt-1 text-[10px] font-medium text-[#6B7280]">
                        Min Order: {product.minOrderQty} pcs
                      </div>

                      <div className="mt-2.5 flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="whatsapp"
                          size="sm"
                          className="h-8 flex-1 px-2 text-[11px]"
                          onClick={() =>
                            onOpenWhatsApp(
                              `Choco Photocover: ${product.name} (${formatINR(product.price)} ${product.unitLabel}, Min ${product.minOrderQty} pcs)`
                            )
                          }
                        >
                          <MessageCircle className="size-3.5" />
                          Order / Customise
                        </Button>
                        <button
                          type="button"
                          onClick={() => void handleShare(product)}
                          aria-label={`Share ${product.name}`}
                          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#E8DDD7] bg-white text-[#461133] hover:bg-[#F8ECE8]"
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
