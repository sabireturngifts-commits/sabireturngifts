import { ArrowRight } from "lucide-react";
import type { MainCategory, Product } from "@/types/catalog";
import { ProductVisual } from "@/components/ProductVisual";
import { cn } from "@/lib/utils";

interface CategoryDirectoryProps {
  categories: MainCategory[];
  activeCategorySlug: string;
  onOpenCategoryPage: (categorySlug: string) => void;
}

const VISUAL_MAP: Record<string, Product["visualType"]> = {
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

export function CategoryDirectory({
  categories,
  activeCategorySlug,
  onOpenCategoryPage,
}: CategoryDirectoryProps) {
  const orderedCategories = [...categories].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );

  // Single compact lookbook row of 4 categories on Home page
  const visibleCategories = orderedCategories.slice(0, 4);

  return (
    <section
      id="categories"
      className="border-b border-[#E3E6DC] bg-[#F8F7F0] py-14 sm:py-18"
      aria-labelledby="categories-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 border-b border-[#D6DCCF] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#064E3B]">
              Collections
            </p>
            <h2
              id="categories-heading"
              className="mt-1.5 font-heading text-2xl font-medium tracking-tight text-[#202820] sm:text-3xl"
            >
              Shop by Category
            </h2>
          </div>

          {orderedCategories.length > 0 && (
            <button
              type="button"
              onClick={() => onOpenCategoryPage("all")}
              className="inline-flex w-fit cursor-pointer items-center gap-2 border-b border-[#064E3B] pb-0.5 text-xs font-semibold text-[#064E3B] transition-opacity hover:opacity-75"
            >
              Explore All Categories
              <ArrowRight className="size-3.5" />
            </button>
          )}
        </div>

        {/* Borderless 4-column editorial lookbook row */}
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
          {visibleCategories.map((cat, idx) => {
            const isActive = activeCategorySlug === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => onOpenCategoryPage(cat.slug)}
                className="group flex cursor-pointer flex-col text-left focus:outline-none"
              >
                <div
                  className={cn(
                    "w-full overflow-hidden rounded-sm border bg-[#EFF3EA] transition-colors",
                    isActive
                      ? "border-[#064E3B]"
                      : "border-[#E3E6DC] group-hover:border-[#064E3B]/50"
                  )}
                >
                  <ProductVisual
                    visualType={VISUAL_MAP[cat.slug] ?? "combo-set"}
                    imageUrl={cat.imageUrl}
                    alt={cat.name}
                    className="aspect-[4/3] rounded-none border-0 bg-[#EFF3EA]"
                  />
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-2 border-b border-[#E3E6DC] pb-2.5">
                  <h3 className="font-heading text-base font-medium text-[#202820] transition-colors group-hover:text-[#064E3B] sm:text-lg">
                    {cat.name}
                  </h3>
                  <span className="shrink-0 text-[11px] font-medium tabular-nums text-[#5B655B]">
                    0{idx + 1}
                  </span>
                </div>

                <div className="mt-1.5 flex items-center justify-between text-xs text-[#5B655B]">
                  <span>{cat.subcategoryCount} styles</span>
                  <ArrowRight className="size-3.5 text-[#064E3B] opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" />
                </div>
              </button>
            );
          })}
        </div>

        {orderedCategories.length > 4 && (
          <div className="mt-8 flex justify-center sm:hidden">
            <button
              type="button"
              onClick={() => onOpenCategoryPage("all")}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#064E3B] bg-transparent px-6 py-2.5 text-xs font-semibold text-[#064E3B] transition-colors hover:bg-[#064E3B] hover:text-[#F8F7F0]"
            >
              View All Gift Categories
              <ArrowRight className="size-3.5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
