import { useEffect, useState } from "react";
import { ArrowRight, Check, MessageCircle, Share2, ShoppingCart } from "lucide-react";
import type { MainCategory, Product } from "@/types/catalog";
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

export function PhotocoverSpotlightSection({
  categories,
  products,
  memberDiscountPercent = 5,
  onOpenCategoryPage,
  onOpenProduct,
  onAddToCart,
  onOpenWhatsApp,
}: PhotocoverSpotlightSectionProps) {
  // Bind automatically to the normal Photocover / Chocolate main category managed in Admin -> Categories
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

  const [selectedSlug, setSelectedSlug] = useState<string>(
    subCategories[0]?.slug ?? "all"
  );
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

  if (
    !spotlightCat ||
    (subCategories.length === 0 && categoryProducts.length === 0)
  ) {
    return null;
  }

  const activeSub =
    selectedSlug === "all"
      ? null
      : subCategories.find((s) => s.slug === selectedSlug) ??
        subCategories[0] ??
        null;

  const visibleProducts = activeSub
    ? categoryProducts.filter((p) => p.subcategorySlug === activeSub.slug)
    : categoryProducts;

  const leadProduct = visibleProducts[0] ?? null;
  const secondaryProducts = visibleProducts.slice(1);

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
      className="border-b border-[#EBDCD7] bg-[#FFFFFF] py-14 sm:py-20"
      aria-labelledby="photocover-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header & Editorial Split */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#593C3B]">
              Signature Studio
            </p>
            <h2
              id="photocover-heading"
              className="mt-1.5 font-heading text-3xl font-medium tracking-tight text-[#332725] sm:text-4xl"
            >
              {spotlightCat.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#6F5A56]">
              {spotlightCat.tagline ||
                "Custom photo-printed chocolate wrappers crafted with your family photo, event date, and celebration theme."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenCategoryPage(spotlightCat.slug, activeSub?.slug)}
            className="inline-flex w-fit cursor-pointer items-center gap-2 border-b border-[#593C3B] pb-0.5 text-xs font-semibold text-[#593C3B] transition-opacity hover:opacity-75"
          >
            View Full Collection
            <ArrowRight className="size-3.5" />
          </button>
        </div>

        {/* Clean Underline Sub-Category Tabs */}
        {subCategories.length > 0 && (
          <div className="mt-8 flex items-center gap-6 overflow-x-auto border-b border-[#EBDCD7]">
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
                    "relative shrink-0 cursor-pointer pb-3 text-sm font-medium transition-colors",
                    isSelected
                      ? "text-[#593C3B]"
                      : "text-[#6F5A56] hover:text-[#332725]"
                  )}
                >
                  <span>{sub.name}</span>
                  <span className="ml-1.5 text-[11px] tabular-nums opacity-70">
                    ({count})
                  </span>
                  {isSelected && (
                    <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#593C3B]" />
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setSelectedSlug("all")}
              className={cn(
                "relative shrink-0 cursor-pointer pb-3 text-sm font-medium transition-colors",
                selectedSlug === "all"
                  ? "text-[#593C3B]"
                  : "text-[#6F5A56] hover:text-[#332725]"
              )}
            >
              All ({categoryProducts.length})
              {selectedSlug === "all" && (
                <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#593C3B]" />
              )}
            </button>
          </div>
        )}

        {visibleProducts.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#6F5A56]">
            No products in this sub-category yet. Add products under{" "}
            <strong className="text-[#332725]">{spotlightCat.name}</strong> in
            Admin &rarr; Products &amp; Uploads.
          </div>
        ) : (
          <div className="mt-10 space-y-12">
            {/* Lead Feature Product — Horizontal Asymmetric Editorial Split */}
            {leadProduct && (
              <div className="grid grid-cols-1 items-center gap-8 border-b border-[#EBDCD7] pb-12 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-7">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(leadProduct.slug)}
                    className="block w-full cursor-pointer overflow-hidden rounded-sm border border-[#EBDCD7] bg-[#F9ECE8] p-2 sm:p-3 focus:outline-none"
                  >
                    <ProductVisual
                      visualType={leadProduct.visualType}
                      imageUrl={leadProduct.imageUrl}
                      secondaryImageUrl={leadProduct.secondaryImageUrl}
                      images={leadProduct.images}
                      alt={leadProduct.name}
                      className="aspect-[4/3] rounded-none border-0 bg-[#F9ECE8]"
                    />
                  </button>
                </div>

                <div className="lg:col-span-5">
                  <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#593C3B]">
                    <span>{leadProduct.badgeText || "Featured Edit"}</span>
                    <span className="text-[#DEC9C2]">•</span>
                    <span className="text-[#6F5A56]">
                      Min {leadProduct.minOrderQty} pcs
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenProduct(leadProduct.slug)}
                    className="mt-3 block cursor-pointer text-left font-heading text-2xl font-medium leading-snug text-[#332725] transition-colors hover:text-[#593C3B] sm:text-3xl"
                  >
                    {leadProduct.name}
                  </button>

                  {leadProduct.shortDescription && (
                    <p className="mt-3 text-sm leading-relaxed text-[#6F5A56]">
                      {leadProduct.shortDescription}
                    </p>
                  )}

                  <div className="mt-6 flex flex-wrap items-baseline gap-3 border-t border-[#EBDCD7] pt-5">
                    {leadProduct.compareAtPrice &&
                      leadProduct.compareAtPrice > leadProduct.price && (
                        <span className="text-sm text-[#6F5A56] line-through">
                          {formatINR(leadProduct.compareAtPrice)}
                        </span>
                      )}
                    <span className="font-heading text-2xl font-medium text-[#332725]">
                      {formatINR(leadProduct.price)}
                    </span>
                    <span className="text-xs text-[#6F5A56]">/ pc</span>
                    <span className="ml-auto bg-[#F9ECE8] px-2.5 py-1 text-[11px] font-semibold text-[#593C3B]">
                      Member{" "}
                      {formatINR(
                        getMemberPrice(leadProduct.price, memberDiscountPercent)
                      )}
                    </span>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-2.5">
                    <Button
                      type="button"
                      size="default"
                      className="rounded-sm px-6"
                      onClick={() => void handleAdd(leadProduct)}
                    >
                      {addedId === leadProduct.id ? (
                        <>
                          <Check className="size-4" />
                          Added to Cart
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="size-4" />
                          Add to Cart
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="default"
                      className="rounded-sm border-[#593C3B]/30 text-[#593C3B] hover:bg-[#F9ECE8]"
                      onClick={() =>
                        onOpenWhatsApp(
                          `${leadProduct.name} (${formatINR(leadProduct.price)} ${leadProduct.unitLabel})`
                        )
                      }
                    >
                      <MessageCircle className="size-4" />
                      Enquire
                    </Button>
                    <button
                      type="button"
                      onClick={() => void handleShare(leadProduct)}
                      aria-label={`Share ${leadProduct.name}`}
                      className="inline-flex size-10 cursor-pointer items-center justify-center rounded-sm border border-[#DEC9C2] text-[#332725] transition-colors hover:border-[#593C3B] hover:text-[#593C3B]"
                    >
                      <Share2 className="size-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Remaining Products — Borderless Spacious Catalog Tiles */}
            {secondaryProducts.length > 0 && (
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
                {secondaryProducts.map((product) => {
                  const memberPrice = getMemberPrice(
                    product.price,
                    memberDiscountPercent
                  );
                  const isAdded = addedId === product.id;

                  return (
                    <article
                      key={product.id}
                      className="group flex flex-col justify-between"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => onOpenProduct(product.slug)}
                          className="relative block w-full cursor-pointer overflow-hidden rounded-sm border border-[#EBDCD7] bg-[#FFF5F2] focus:outline-none"
                        >
                          <ProductVisual
                            visualType={product.visualType}
                            imageUrl={product.imageUrl}
                            secondaryImageUrl={product.secondaryImageUrl}
                            images={product.images}
                            alt={product.name}
                            className="aspect-[4/3] rounded-none border-0 bg-[#FFF5F2]"
                          />
                          {product.badgeText && (
                            <span className="absolute top-2.5 left-2.5 bg-[#FFFFFF]/95 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#593C3B]">
                              {product.badgeText}
                            </span>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenProduct(product.slug)}
                          className="mt-3 block cursor-pointer text-left font-heading text-sm font-medium leading-snug text-[#332725] transition-colors group-hover:text-[#593C3B] sm:text-base"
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
                            <span className="text-[10px] text-[#6F5A56]">
                              /pc
                            </span>
                          </div>
                          <span className="text-[10px] font-semibold text-[#593C3B]">
                            Member {formatINR(memberPrice)}
                          </span>
                        </div>

                        <div className="mt-2.5 flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            className="h-8 flex-1 rounded-sm px-2 text-[11px]"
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
                                Add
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
                            className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[#DEC9C2] bg-transparent text-[#593C3B] transition-colors hover:bg-[#F9ECE8]"
                          >
                            <MessageCircle className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleShare(product)}
                            aria-label={`Share ${product.name}`}
                            className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[#DEC9C2] bg-transparent text-[#6F5A56] transition-colors hover:border-[#593C3B] hover:text-[#593C3B]"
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
        )}
      </div>
    </section>
  );
}
