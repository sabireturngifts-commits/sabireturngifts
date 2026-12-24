import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  Heart,
  MessageCircle,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Star,
  Tag,
  Truck,
} from "lucide-react";
import type { Product } from "@/types/catalog";
import { ProductVisual } from "@/components/ProductVisual";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, formatINR, getMemberPrice, resolveMediaUrl } from "@/lib/utils";

interface ProductDetailViewProps {
  product: Product;
  similarProducts: Product[];
  wishlistIds: string[];
  memberDiscountPercent?: number;
  onBack: () => void;
  onOpenProduct: (slug: string) => void;
  onAddToCart: (product: Product, qty: number, note?: string) => Promise<boolean | void>;
  onToggleWishlist: (productId: string) => void;
  onOpenWhatsApp: (context?: string) => void;
}

export function ProductDetailView({
  product,
  similarProducts,
  wishlistIds,
  memberDiscountPercent = 5,
  onBack,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
  onOpenWhatsApp,
}: ProductDetailViewProps) {
  const [quantity, setQuantity] = useState<number>(product.minOrderQty);
  const [customNote, setCustomNote] = useState<string>("");
  const [activeImageIdx, setActiveImageIdx] = useState<number>(0);
  const [added, setAdded] = useState(false);

  const galleryImages = Array.from(
    new Set(
      [product.imageUrl, ...(product.images ?? []), product.secondaryImageUrl]
        .filter((u): u is string => Boolean(u && u.trim()))
    )
  );

  useEffect(() => {
    setActiveImageIdx(0);
  }, [product.id]);

  useEffect(() => {
    if (galleryImages.length <= 1) return;
    const timer = setInterval(() => {
      if (window.innerWidth < 768) {
        setActiveImageIdx((prev) => (prev + 1) % galleryImages.length);
      }
    }, 2800);
    return () => clearInterval(timer);
  }, [galleryImages.length]);

  const activeDisplayImage = galleryImages[activeImageIdx] ?? product.imageUrl;

  const memberPrice = getMemberPrice(product.price, memberDiscountPercent);
  const isWishlisted = wishlistIds.includes(product.id);

  const slabs =
    product.wholesaleSlabs && product.wholesaleSlabs.length > 0
      ? product.wholesaleSlabs
      : [
          {
            rangeLabel: `${product.minOrderQty} – 250 pcs`,
            rateNote: "Standard wholesale rate",
            price: product.price,
          },
          {
            rangeLabel: "250+ pcs",
            rateNote: "Special bulk rate on request",
          },
        ];

  const handleAdd = async () => {
    const ok = await onAddToCart(product, quantity, customNote);
    if (ok === false) return;
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="bg-[#111111] pb-16">
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#D4AF6A] hover:underline"
        >
          <ArrowLeft className="size-3.5" />
          Back
        </button>

        {/* Main Product 2-Column Layout */}
        <div className="mt-5 grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Left: Product Image Frame */}
          <div className="md:col-span-6">
            <div className="relative overflow-hidden rounded-xl border border-[#34302A] bg-[#252525] p-4 shadow-xs">
              <ProductVisual
                visualType={product.visualType}
                imageUrl={activeDisplayImage}
                alt={product.name}
                className="aspect-[4/3]"
              />
              {galleryImages.length > 1 && (
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {galleryImages.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={cn(
                        "size-16 cursor-pointer overflow-hidden rounded-md border-2 transition-colors",
                        activeImageIdx === idx
                          ? "border-[#D4AF6A]"
                          : "border-[#34302A] hover:border-[#D4AF6A]/50"
                      )}
                    >
                      <img
                        src={resolveMediaUrl(imgUrl)}
                        alt={`${product.name} view ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
              <div className="absolute top-6 right-6 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                  className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#34302A] bg-[#252525] text-[#F7F4ED] shadow-xs hover:bg-[#252525]"
                >
                  <Heart
                    className={cn(
                      "size-4",
                      isWishlisted && "fill-[#5B1842] text-[#D4AF6A]"
                    )}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.clipboard) {
                      void navigator.clipboard.writeText(window.location.href);
                    }
                  }}
                  aria-label="Share product"
                  className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#34302A] bg-[#252525] text-[#F7F4ED] shadow-xs hover:bg-[#252525]"
                >
                  <Share2 className="size-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right: Pricing, Slabs, Customisation & Actions */}
          <div className="md:col-span-6">
            <Badge variant="gold">{product.categorySlug.replace(/-/g, " ")}</Badge>
            <h1 className="mt-2 font-heading text-2xl font-bold text-[#F7F4ED] sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#A6A6A6]">
              <span>SKU: {product.sku}</span>
              <span>|</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#F7F4ED]">
                <Star className="size-3.5 fill-[#EAB308] text-[#EAB308]" />
                {product.rating.toFixed(1)} • {product.reviewCount} reviews
              </span>
            </div>

            {/* Pricing Box */}
            <div className="mt-4 rounded-xl border border-[#34302A] bg-[#252525] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <span className="font-heading text-3xl font-bold text-[#F7F4ED]">
                    {formatINR(product.price)}
                  </span>
                  {product.compareAtPrice && (
                    <span className="text-sm text-[#A6A6A6] line-through">
                      {formatINR(product.compareAtPrice)}
                    </span>
                  )}
                  <span className="text-xs text-[#A6A6A6]">{product.unitLabel}</span>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-md border border-[#D4AF6A]/50 bg-[#D4AF6A]/15 px-3 py-1 text-xs font-bold text-[#E6C98E]">
                  <Tag className="size-3.5" />
                  Member {formatINR(memberPrice)} ({memberDiscountPercent}% Off)
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="text-[#A6A6A6]">Inclusive of standard packaging</span>
                <div className="flex gap-1.5">
                  <Badge variant="outline" className="border-[#1FA855]/40 bg-[#12261C] text-[#4ADE80]">
                    In stock
                  </Badge>
                  <Badge variant="pink">MOQ {product.minOrderQty}/design</Badge>
                </div>
              </div>
            </div>

            {/* Quantity & Customisation Note */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="pd-qty" className="block text-xs font-semibold text-[#F7F4ED]">
                  Quantity
                </label>
                <Input
                  id="pd-qty"
                  type="number"
                  min={product.minOrderQty}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(
                      Math.max(product.minOrderQty, Number(e.target.value) || product.minOrderQty)
                    )
                  }
                  className="mt-1 h-10"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="pd-note" className="block text-xs font-semibold text-[#F7F4ED]">
                  Customisation Details (Photo / Name / Event Date)
                </label>
                <Input
                  id="pd-note"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder={product.customisationOptions[0] ?? "Add names or celebration text"}
                  className="mt-1 h-10"
                />
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              <Button size="lg" className="w-full" onClick={() => void handleAdd()}>
                {added ? (
                  <>
                    <Check className="size-4" />
                    Added {quantity} Pieces to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart className="size-4" />
                    Add to Cart ({formatINR(product.price * quantity)})
                  </>
                )}
              </Button>

              <button
                type="button"
                onClick={() => onOpenWhatsApp(product.name)}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#1FA855]/30 bg-[#F3FAF6] py-2.5 text-xs font-semibold text-[#4ADE80] transition-colors hover:bg-[#e5f6ec]"
              >
                <MessageCircle className="size-4" />
                Have a question? Ask on WhatsApp (+91 93634 38753)
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#A6A6A6]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-[#D4AF6A]" />
                Dispatch in {product.dispatchDays}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="size-4 text-[#D4AF6A]" />
                Courier across Tamil Nadu &amp; India
              </span>
            </div>

            {/* Wholesale Pricing Slabs */}
            <div className="mt-5 rounded-xl border border-[#34302A] bg-[#252525] p-4">
              <div className="text-xs font-bold text-[#F7F4ED]">Wholesale Pricing Slabs</div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-center text-xs">
                {slabs.map((slab) => (
                  <div
                    key={slab.rangeLabel}
                    className="rounded-md border border-[#34302A] bg-[#111111] p-3"
                  >
                    <div className="font-semibold text-[#F7F4ED]">{slab.rangeLabel}</div>
                    <div className="mt-1 font-bold text-[#D4AF6A]">
                      {slab.price ? `${formatINR(slab.price)}/pc` : "Special Rate"}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#A6A6A6]">{slab.rateNote}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Description & Occasion Tags */}
            <div className="mt-5 space-y-3">
              <h2 className="font-heading text-base font-bold text-[#F7F4ED]">Description</h2>
              <p className="text-xs leading-relaxed text-[#DDD8CE] sm:text-sm">
                {product.description}
              </p>

              <ul className="space-y-1">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2 text-xs text-[#DDD8CE]">
                    <Check className="size-3.5 text-[#D4AF6A]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              {product.occasionSlugs.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-2">
                  <span className="text-xs font-semibold text-[#F7F4ED]">Perfect for:</span>
                  {product.occasionSlugs.map((occ) => (
                    <span
                      key={occ}
                      className="rounded-full border border-[#34302A] bg-[#252525] px-2.5 py-0.5 text-[11px] font-medium text-[#F7F4ED]"
                    >
                      {occ.replace(/-/g, " ")}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Similar Favours & Alternatives (Same Category Products) */}
      {similarProducts.length > 0 && (
        <section className="mt-14 border-t border-[#34302A] bg-[#1C1A16] py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading text-2xl font-bold text-[#F7F4ED]">
              Similar Favours &amp; Alternatives
            </h2>
            <p className="mt-1 text-xs text-[#A6A6A6]">
              More curated gifts from the same category
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {similarProducts.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-[#34302A] bg-[#252525] p-3.5 shadow-xs"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenProduct(item.slug)}
                      className="block w-full cursor-pointer"
                    >
                      <ProductVisual
                        visualType={item.visualType}
                        imageUrl={item.imageUrl}
                        secondaryImageUrl={item.secondaryImageUrl}
                        images={item.images}
                        alt={item.name}
                      />
                    </button>
                    <h3 className="mt-3 font-heading text-sm font-bold text-[#F7F4ED]">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(item.slug)}
                        className="cursor-pointer text-left hover:underline"
                      >
                        {item.name}
                      </button>
                    </h3>
                  </div>

                  <div className="mt-3 space-y-2 pt-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#F7F4ED]">
                        {formatINR(item.price)} /pc
                      </span>
                      <span className="rounded bg-[#D4AF6A]/15 px-2 py-0.5 text-[10px] font-bold text-[#E6C98E]">
                        Member {formatINR(getMemberPrice(item.price, memberDiscountPercent))}
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => void onAddToCart(item, item.minOrderQty)}
                      >
                        <ShoppingCart className="size-3.5" />
                        Add to cart
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="whatsapp"
                        onClick={() => onOpenWhatsApp(item.name)}
                        aria-label={`Ask on WhatsApp about ${item.name}`}
                      >
                        <MessageCircle className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
