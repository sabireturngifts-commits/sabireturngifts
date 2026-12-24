import { useEffect, useState } from "react";
import { ArrowRight, Check, MessageCircle, Share2, ShoppingCart } from "lucide-react";
import { motion } from "motion/react";
import type { MainCategory, Product } from "@/types/catalog";
import { ChocolateMelt } from "@/components/ChocolateMelt";
import { PandaRopeButton } from "@/components/mascot/PandaRopeButton";
import { ProductVisual } from "@/components/ProductVisual";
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

const MAX_HOME_CARDS = 4;

export function PhotocoverSpotlightSection({
  categories,
  products,
  memberDiscountPercent = 5,
  onOpenCategoryPage,
  onOpenProduct,
  onAddToCart,
  onOpenWhatsApp,
}: PhotocoverSpotlightSectionProps) {
  const spotlightCat =
    categories.find(
      (c) =>
        c.slug.includes("photocover") ||
        c.name.toLowerCase().includes("photocover")
    ) ??
    categories.find(
      (c) => c.slug.includes("choco") || c.name.toLowerCase().includes("choco")
    ) ??
    null;

  const subCategories = spotlightCat?.subcategories ?? [];
  const categoryProducts = spotlightCat
    ? products.filter((p) => p.categorySlug === spotlightCat.slug)
    : [];

  const [selectedSlug, setSelectedSlug] = useState<string>("all");
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    if (!spotlightCat) return;
    if (
      selectedSlug !== "all" &&
      !subCategories.some((s) => s.slug === selectedSlug)
    ) {
      setSelectedSlug("all");
    }
  }, [spotlightCat, subCategories, selectedSlug]);

  if (
    !spotlightCat ||
    (subCategories.length === 0 && categoryProducts.length === 0)
  ) {
    return null;
  }

  const activeSub =
    selectedSlug === "all"
      ? null
      : subCategories.find((s) => s.slug === selectedSlug) ?? null;

  const matchingProducts = activeSub
    ? categoryProducts.filter((p) => p.subcategorySlug === activeSub.slug)
    : categoryProducts;

  const visibleProducts = matchingProducts.slice(0, MAX_HOME_CARDS);
  const hasMore = matchingProducts.length > MAX_HOME_CARDS;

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
      className="border-b border-[#EBDCD7] bg-[#FFFFFF] py-14 sm:py-18"
      aria-labelledby="photocover-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-3 border-b border-[#DEC9C2] pb-5 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#593C3B]">
              Signature Studio
            </p>
            <h2
              id="photocover-heading"
              className="mt-1.5 font-heading text-2xl font-medium tracking-tight text-[#332725] sm:text-3xl"
            >
              {spotlightCat.name}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#6F5A56] sm:text-sm">
              {spotlightCat.tagline ||
                "Custom photo-printed wrappers crafted with your family photo, event date, and theme."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenCategoryPage(spotlightCat.slug, activeSub?.slug)}
            className="inline-flex w-fit cursor-pointer items-center gap-2 border-b border-[#593C3B] pb-0.5 text-xs font-semibold text-[#593C3B] transition-opacity hover:opacity-75"
          >
            View All
            <ArrowRight className="size-3.5" />
          </button>
        </motion.div>

        {/* Glossy brown chocolate melt ribbon right below the header dividing line */}
        <div
          aria-hidden="true"
          className="relative mb-5 h-0 w-full overflow-visible sm:mb-6"
        >
          <ChocolateMelt
            drips={16}
            length={20}
            barHeight={10}
            cornerRadius={4}
            fallingDrops={false}
          />
        </div>

        {/* Clean Underline Sub-Category Tabs */}
        {subCategories.length > 0 && (
          <div className="mt-6 flex items-center gap-6 overflow-x-auto border-b border-[#EBDCD7]">
            <button
              type="button"
              onClick={() => setSelectedSlug("all")}
              className={cn(
                "relative shrink-0 cursor-pointer pb-2.5 text-xs font-medium transition-colors sm:text-sm",
                selectedSlug === "all"
                  ? "font-semibold text-[#593C3B]"
                  : "text-[#6F5A56] hover:text-[#332725]"
              )}
            >
              All ({categoryProducts.length})
              {selectedSlug === "all" && (
                <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#593C3B]" />
              )}
            </button>
            {subCategories.slice(0, 6).map((sub) => {
              const isSelected = activeSub?.slug === sub.slug;
              const count = categoryProducts.filter(
                (p) => p.subcategorySlug === sub.slug
              ).length;
              return (
                <button
                  key={sub.slug}
                  type="button"
                  onClick={() => setSelectedSlug(sub.slug)}
                  className={cn(
                    "relative shrink-0 cursor-pointer pb-2.5 text-xs font-medium transition-colors sm:text-sm",
                    isSelected
                      ? "font-semibold text-[#593C3B]"
                      : "text-[#6F5A56] hover:text-[#332725]"
                  )}
                >
                  {sub.name}
                  <span className="ml-1 text-[11px] opacity-65">({count})</span>
                  {isSelected && (
                    <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#593C3B]" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {visibleProducts.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#6F5A56]">
            No products in this sub-category yet.
          </div>
        ) : (
          <>
            {/* Strictly MAX 4 uniform-height Cards in a single balanced row */}
            <div className="mt-8 grid grid-cols-2 items-stretch gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
              {visibleProducts.map((product, idx) => {
                const memberPrice = getMemberPrice(
                  product.price,
                  memberDiscountPercent
                );
                const isAdded = addedId === product.id;

                return (
                  <motion.article
                    key={product.id}
                    initial={{ opacity: 0, y: idx % 2 === 0 ? -28 : 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{
                      duration: 0.6,
                      delay: idx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group flex h-full flex-col justify-between"
                  >
                    <div className="flex flex-col">
                      <div className="relative overflow-visible">
                        <ChocolateMelt
                          drips={4}
                          length={22}
                          barHeight={15}
                          cornerRadius={8}
                          fallingDrops={false}
                        />
                        <button
                          type="button"
                          onClick={() => onOpenProduct(product.slug)}
                          className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-lg border border-[#EBDCD7] bg-[#FFF5F2] focus:outline-none"
                        >
                          <ProductVisual
                            imageUrl={product.imageUrl}
                            secondaryImageUrl={product.secondaryImageUrl}
                            images={product.images}
                            alt={product.name}
                            className="h-full w-full rounded-none border-0 bg-[#F9ECE8]"
                          />
                          {product.badgeText && (
                            <span className="absolute bottom-2.5 left-2.5 z-[3] rounded-sm bg-[#FFFFFF]/95 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#593C3B] sm:text-[10px]">
                              {product.badgeText}
                            </span>
                          )}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenProduct(product.slug)}
                        className="mt-3 block min-h-[2.6rem] cursor-pointer text-left font-heading text-sm font-medium leading-snug text-[#332725] transition-colors group-hover:text-[#593C3B] sm:min-h-[3rem] sm:text-base"
                      >
                        <span className="line-clamp-2">{product.name}</span>
                      </button>
                    </div>

                    <div className="mt-3 border-t border-[#EBDCD7] pt-2.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-1">
                        <div className="flex items-baseline gap-1.5">
                          {product.compareAtPrice &&
                            product.compareAtPrice > product.price && (
                              <span className="text-[11px] text-[#6F5A56] line-through">
                                {formatINR(product.compareAtPrice)}
                              </span>
                            )}
                          <span className="font-heading text-sm font-medium text-[#332725] sm:text-base">
                            {formatINR(product.price)}
                          </span>
                          <span className="text-[10px] text-[#6F5A56]">/pc</span>
                        </div>
                        <span className="text-[10px] font-semibold text-[#593C3B]">
                          Member {formatINR(memberPrice)}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 flex-1 rounded-sm border-[#593C3B]/70 bg-[#FFF5F2] px-2 text-[11px] font-semibold text-[#593C3B] hover:border-[#593C3B] hover:bg-[#FFF5F2] hover:text-[#593C3B]"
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
                          onClick={() =>
                            onOpenWhatsApp(
                              `${product.name} (${formatINR(product.price)} ${product.unitLabel})`
                            )
                          }
                          aria-label={`Order ${product.name} on WhatsApp`}
                          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[#DEC9C2] text-[#593C3B] transition-colors hover:bg-[#F9ECE8]"
                        >
                          <MessageCircle className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleShare(product)}
                          aria-label={`Share ${product.name}`}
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

            {hasMore && (
              <div className="mt-9 flex justify-center">
                <PandaRopeButton
                  label={`View More (${matchingProducts.length - MAX_HOME_CARDS}+)`}
                  onClick={() =>
                    onOpenCategoryPage(spotlightCat.slug, activeSub?.slug)
                  }
                />
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
