import { ArrowRight } from "lucide-react";
import type { MainCategory, Product } from "@/types/catalog";
import { ProductVisual } from "@/components/ProductVisual";
import { Button } from "@/components/ui/button";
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

  // Show a single crisp row of 4 categories on the Home page to keep scrolling compact
  const visibleCategories = orderedCategories.slice(0, 4);

  return (
    <section
      id="categories"
      className="border-b border-[#34302A] bg-[#111111] py-10 sm:py-12"
      aria-labelledby="categories-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2
            id="categories-heading"
            className="font-heading text-2xl font-bold text-[#F7F4ED] sm:text-3xl"
          >
            Shop by Category
          </h2>
          <p className="mt-1 text-xs text-[#A6A6A6] sm:text-sm">
            Tap a category to open its collection across all gift departments
          </p>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {visibleCategories.map((cat) => {
            const isActive = activeCategorySlug === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => onOpenCategoryPage(cat.slug)}
                className={cn(
                  "group flex cursor-pointer flex-col items-center rounded-xl border bg-[#252525] p-3 text-center shadow-[0_1px_3px_rgba(70,17,51,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4AF6A]/50 hover:shadow-md",
                  isActive ? "border-[#D4AF6A] ring-1 ring-[#D4AF6A]/35" : "border-[#34302A]"
                )}
              >
                <div className="w-full overflow-hidden rounded-lg">
                  <ProductVisual
                    visualType={VISUAL_MAP[cat.slug] ?? "combo-set"}
                    imageUrl={cat.imageUrl}
                    alt={cat.name}
                    className="aspect-[4/3] border-0 bg-[#1C1A16]"
                  />
                </div>
                <h3 className="mt-2.5 font-heading text-sm font-bold text-[#F7F4ED] group-hover:text-[#D4AF6A]">
                  {cat.name}
                </h3>
                <span className="mt-0.5 text-[11px] text-[#A6A6A6]">
                  {cat.subcategoryCount} styles
                </span>
              </button>
            );
          })}
        </div>

        {orderedCategories.length > 4 && (
          <div className="mt-6 flex justify-center">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenCategoryPage("all")}
              className="rounded-full border-[#D4AF6A]/30 px-6 text-xs font-semibold text-[#F7F4ED] hover:border-[#D4AF6A] hover:bg-[#252525]"
            >
              View More Categories
              <ArrowRight className="size-3.5" />
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
