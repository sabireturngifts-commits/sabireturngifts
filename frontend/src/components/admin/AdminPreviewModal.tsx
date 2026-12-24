import { useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  Heart,
  MessageCircle,
  Monitor,
  Pencil,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Truck,
} from "lucide-react";
import type { MainCategory, Product } from "@/types/catalog";
import { ProductVisual } from "@/components/ProductVisual";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  getStorefrontBaseUrl,
  openOnLiveFrontend,
  setStorefrontBaseUrl,
} from "@/lib/storefrontUrl";
import { cn, formatINR, getMemberPrice } from "@/lib/utils";

const CATEGORY_VISUAL_MAP: Record<string, Product["visualType"]> = {
  "chocolates-sweets": "photocover-chocolate",
  "personalised-gifts": "photo-frame",
  "kids-return-gifts": "kids-kit",
  "stationery-gifts": "stationery-set",
  "bags-and-pouches": "potli-bag",
  "kitchen-and-household-gifts": "steel-gift",
  "traditional-and-religious-gifts": "tamboolam-set",
  "resin-and-handmade-gifts": "resin-frame",
  "jewellery-and-accessories": "jewellery-box",
  "premium-gift-hampers": "gift-hamper",
  "combo-sets": "combo-set",
  "gift-packaging": "gift-packaging",
  "shop-by-occasion": "brass-diya",
};

export type AdminPreviewTarget =
  | { mode: "product"; product: Product }
  | { mode: "category"; category: MainCategory; categoryProducts: Product[] };

interface AdminPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  target: AdminPreviewTarget | null;
  onEditProduct?: (product: Product) => void;
}

function StorefrontProductCardPreview({
  product,
  compact,
}: {
  product: Product;
  compact: boolean;
}) {
  const memberPrice = getMemberPrice(product.price, 5);

  return (
    <article
      className={cn(
        "flex flex-col justify-between rounded-xl border border-[#EBDCD7] bg-[#FFFFFF] shadow-[0_1px_4px_rgba(70,17,51,0.06)]",
        compact ? "w-[172px] p-2.5" : "w-[272px] p-3.5"
      )}
    >
      <div>
        <div className="relative">
          <ProductVisual
            visualType={product.visualType}
            imageUrl={product.imageUrl}
            secondaryImageUrl={product.secondaryImageUrl}
            images={product.images}
            forceMobileCycle={compact}
            alt={product.name}
          />

          {product.badgeText && (
            <Badge
              variant="gold"
              className={cn(
                "absolute top-2 left-2 max-w-[calc(100%-3rem)] truncate",
                compact ? "px-1.5 py-0.5 text-[9px]" : "px-2.5 py-0.5 text-[11px]"
              )}
            >
              {product.badgeText}
            </Badge>
          )}

          <div
            className={cn(
              "absolute top-2 right-2 flex items-center justify-center rounded-full border border-[#EBDCD7] bg-[#FFFFFF]/95 text-[#332725]",
              compact ? "size-7" : "size-8"
            )}
          >
            <Heart className={compact ? "size-3.5" : "size-4"} />
          </div>
        </div>

        <h3
          className={cn(
            "mt-2.5 line-clamp-2 font-heading font-bold leading-snug text-[#332725]",
            compact ? "text-xs" : "text-base"
          )}
        >
          {product.name}
        </h3>
      </div>

      <div className="mt-2.5 space-y-2 pt-1.5">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <div className="flex items-baseline gap-1">
            {product.compareAtPrice && (
              <span className="text-[10px] text-[#6F5A56] line-through">
                {formatINR(product.compareAtPrice)}
              </span>
            )}
            <span className={cn("font-bold text-[#332725]", compact ? "text-xs" : "text-sm")}>
              {formatINR(product.price)}
            </span>
            <span className="text-[10px] text-[#6F5A56]">/pc</span>
          </div>

          <span
            className={cn(
              "rounded bg-[#593C3B]/15 font-bold text-[#593C3B]",
              compact ? "px-1.5 py-0.5 text-[9px]" : "px-2 py-0.5 text-[11px]"
            )}
          >
            Member {formatINR(memberPrice)}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            className={cn("flex-1", compact ? "h-8 px-2 text-[11px]" : "h-8.5 px-3 text-xs")}
          >
            <ShoppingCart className="size-3.5" />
            {compact ? "Add" : "Add to cart"}
          </Button>
          <Button type="button" size="icon-sm" variant="whatsapp" className="size-8 shrink-0">
            <MessageCircle className="size-3.5" />
          </Button>
        </div>
      </div>
    </article>
  );
}

export function AdminPreviewModal({
  open,
  onOpenChange,
  target,
  onEditProduct,
}: AdminPreviewModalProps) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [promptingUrl, setPromptingUrl] = useState(false);
  const [draftUrl, setDraftUrl] = useState(() => getStorefrontBaseUrl());
  const isMobile = viewport === "mobile";

  if (!target) return null;

  const livePath =
    target.mode === "product"
      ? `/products/${target.product.slug}`
      : `/category/${target.category.slug}`;

  const handleOpenLivePage = () => {
    if (!openOnLiveFrontend(livePath)) {
      setPromptingUrl(true);
    }
  };

  const handleSaveUrlAndOpen = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = setStorefrontBaseUrl(draftUrl);
    if (!saved) return;
    setPromptingUrl(false);
    openOnLiveFrontend(livePath);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <div className="flex flex-wrap items-start justify-between gap-3 pr-8">
          <div>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="size-4 text-[#593C3B]" />
              {target.mode === "product"
                ? `Product Preview — ${target.product.name}`
                : `Category Preview — ${target.category.name}`}
            </DialogTitle>
            <DialogDescription className="mt-1">
              Live storefront appearance preview (hover card images to test secondary photo
              cycle).
            </DialogDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-[#EBDCD7] bg-[#FFF5F2] p-1">
              <button
                type="button"
                onClick={() => setViewport("desktop")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                  viewport === "desktop"
                    ? "bg-[#593C3B] text-[#FFF5F2]"
                    : "text-[#6F5A56] hover:text-[#332725]"
                )}
              >
                <Monitor className="size-3.5" />
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setViewport("mobile")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                  viewport === "mobile"
                    ? "bg-[#593C3B] text-[#FFF5F2]"
                    : "text-[#6F5A56] hover:text-[#332725]"
                )}
              >
                <Smartphone className="size-3.5" />
                Mobile
              </button>
            </div>
            <Button type="button" size="sm" onClick={handleOpenLivePage}>
              <ExternalLink className="size-3.5" />
              Open on Frontend
            </Button>
          </div>
        </div>

        {promptingUrl && (
          <form
            onSubmit={handleSaveUrlAndOpen}
            className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-[#593C3B]/45 bg-[#FFF5F2] p-3"
          >
            <Input
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              placeholder="Paste your Cloudflare Frontend URL (e.g., https://sabireturngifts.pages.dev)"
              className="h-9 flex-1 text-xs"
            />
            <Button type="submit" size="sm">
              Save &amp; Redirect
            </Button>
          </form>
        )}

        {target.mode === "product" && (
          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[auto_1fr]">
            {/* Storefront Card Stage */}
            <div className="flex flex-col items-center justify-center rounded-xl border border-[#EBDCD7] bg-[#FFF5F2] p-5">
              <div className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#6F5A56]">
                {isMobile ? "Mobile Grid Card (2-Col)" : "Desktop Grid Card"}
              </div>
              <StorefrontProductCardPreview product={target.product} compact={isMobile} />
              {target.product.secondaryImageUrl && (
                <p className="mt-3 text-[11px] text-[#593C3B]">
                  Hover over image to preview Image 2 transition
                </p>
              )}
            </div>

            {/* Product Detail Summary */}
            <div className="space-y-4 rounded-xl border border-[#EBDCD7] bg-[#FFFFFF] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="secondary">{target.product.categorySlug}</Badge>
                  <Badge variant="outline">{target.product.subcategorySlug}</Badge>
                  {target.product.bestseller && <Badge variant="pink">Bestseller</Badge>}
                  <Badge variant={target.product.inStock ? "default" : "outline"}>
                    {target.product.inStock ? "In Stock" : "Out of Stock"}
                  </Badge>
                </div>
                <span className="font-mono text-xs text-[#6F5A56]">
                  SKU: {target.product.sku}
                </span>
              </div>

              <div>
                <h3 className="font-heading text-xl font-bold text-[#332725]">
                  {target.product.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
                  {target.product.description || target.product.shortDescription}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-lg bg-[#FFF5F2] p-3.5 text-xs">
                <div>
                  <span className="text-[#6F5A56]">Unit Price</span>
                  <div className="mt-0.5 font-bold text-[#332725]">
                    {formatINR(target.product.price)} ({target.product.unitLabel})
                  </div>
                </div>
                <div>
                  <span className="text-[#6F5A56]">Minimum Order</span>
                  <div className="mt-0.5 font-bold text-[#332725]">
                    {target.product.minOrderQty} pcs
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Truck className="size-3.5 text-[#593C3B]" />
                  <span>{target.product.dispatchDays}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-[#593C3B]" />
                  <span>
                    {target.product.customisable ? "Customisable Gift" : "Ready Stock"}
                  </span>
                </div>
              </div>

              {target.product.customisationOptions.length > 0 && (
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6F5A56]">
                    Customisation Options
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {target.product.customisationOptions.map((opt) => (
                      <span
                        key={opt}
                        className="inline-flex items-center gap-1 rounded-full bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-medium text-[#332725]"
                      >
                        <CheckCircle2 className="size-3 text-[#593C3B]" />
                        {opt}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-[#EBDCD7] pt-3">
                {onEditProduct && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      onOpenChange(false);
                      onEditProduct(target.product);
                    }}
                  >
                    <Pencil className="size-3.5" />
                    Edit Product
                  </Button>
                )}
                <Button type="button" size="sm" onClick={() => onOpenChange(false)}>
                  Close Preview
                </Button>
              </div>
            </div>
          </div>
        )}

        {target.mode === "category" && (
          <div className="mt-5 space-y-6">
            {/* 1. Category Directory Card Preview */}
            <div className="rounded-xl border border-[#EBDCD7] bg-[#FFF5F2] p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6F5A56]">
                  Shop by Category Card ({isMobile ? "Mobile View" : "Desktop View"})
                </span>
                <Badge variant="secondary">Order #{target.category.displayOrder}</Badge>
              </div>

              <div className="flex justify-center">
                <div
                  className={cn(
                    "flex flex-col items-center rounded-xl border border-[#EBDCD7] bg-[#FFFFFF] p-3 text-center shadow-xs",
                    isMobile ? "w-[170px]" : "w-[230px]"
                  )}
                >
                  <div className="w-full overflow-hidden rounded-lg">
                    <ProductVisual
                      visualType={CATEGORY_VISUAL_MAP[target.category.slug] ?? "combo-set"}
                      imageUrl={target.category.imageUrl}
                      alt={target.category.name}
                      className="aspect-[4/3] border-0 bg-[#F9ECE8]"
                    />
                  </div>
                  <h3 className="mt-2.5 font-heading text-sm font-bold text-[#332725]">
                    {target.category.name}
                  </h3>
                  <span className="mt-0.5 text-[11px] text-[#6F5A56]">
                    {target.category.subcategoryCount} styles
                  </span>
                </div>
              </div>
            </div>

            {/* 2. Category Section & Products Preview */}
            <div className="rounded-xl border border-[#EBDCD7] bg-[#FFFFFF] p-5">
              <div className="border-b border-[#EBDCD7] pb-3">
                <h3 className="font-heading text-lg font-bold text-[#332725]">
                  {target.category.name}
                </h3>
                <p className="mt-0.5 text-xs text-[#6F5A56]">{target.category.tagline}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {target.category.subcategories.map((sub) => (
                    <span
                      key={sub.slug}
                      className="rounded-full border border-[#EBDCD7] bg-[#FFF5F2] px-2.5 py-0.5 text-[11px] font-medium text-[#332725]"
                    >
                      {sub.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <div className="mb-3 text-xs font-semibold text-[#6F5A56]">
                  Products shown in this category ({target.categoryProducts.length})
                </div>

                {target.categoryProducts.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-[#EBDCD7] py-8 text-center text-xs text-[#6F5A56]">
                    No products assigned to this category yet.
                  </p>
                ) : (
                  <div
                    className={cn(
                      "flex flex-wrap gap-4",
                      isMobile && "mx-auto max-w-[368px]"
                    )}
                  >
                    {target.categoryProducts.slice(0, 6).map((prod) => (
                      <StorefrontProductCardPreview
                        key={prod.id}
                        product={prod}
                        compact={isMobile}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
