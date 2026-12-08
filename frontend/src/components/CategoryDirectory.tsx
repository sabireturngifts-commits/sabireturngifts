import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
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

function useTwoRowLimit(): number {
  const getLimit = () => {
    if (typeof window === "undefined") return 10;
    const w = window.innerWidth;
    if (w >= 1280) return 10; // xl: 5 cols * 2 rows = 10
    if (w >= 1024) return 8; // lg: 4 cols * 2 rows = 8
    return 4; // mobile/tablet: 2 cols * 2 rows = 4
  };

  const [limit, setLimit] = useState<number>(getLimit);

  useEffect(() => {
    const onResize = () => setLimit(getLimit());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return limit;
}

export function CategoryDirectory({
  categories,
  activeCategorySlug,
  onOpenCategoryPage,
}: CategoryDirectoryProps) {
  const [showAllCategories, setShowAllCategories] = useState(false);
  const twoRowLimit = useTwoRowLimit();

  const orderedCategories = [...categories].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );

  const visibleCategories = showAllCategories
    ? orderedCategories
    : orderedCategories.slice(0, twoRowLimit);
  const hiddenCount = Math.max(0, orderedCategories.length - twoRowLimit);

  return (
    <section
      id="categories"
      className="border-b border-[#E8DDD7] bg-[#FDFBF7] py-12 sm:py-14"
      aria-labelledby="categories-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2
            id="categories-heading"
            className="font-heading text-2xl font-bold text-[#461133] sm:text-3xl"
          >
            Shop by Category
          </h2>
          <p className="mt-1 text-xs text-[#6B7280] sm:text-sm">
            Tap a category to open its complete collection across all gift departments
          </p>
        </div>

        {/* 2 Rows Initially in Exact 13-Category Order */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {visibleCategories.map((cat) => {
            const isActive = activeCategorySlug === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => onOpenCategoryPage(cat.slug)}
                className={cn(
                  "group flex cursor-pointer flex-col items-center rounded-xl border bg-white p-3 text-center shadow-[0_1px_3px_rgba(70,17,51,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5B1842]/50 hover:shadow-md",
                  isActive ? "border-[#5B1842] ring-1 ring-[#5B1842]/25" : "border-[#E8DDD7]"
                )}
              >
                <div className="w-full overflow-hidden rounded-lg">
                  <ProductVisual
                    visualType={VISUAL_MAP[cat.slug] ?? "combo-set"}
                    imageUrl={cat.imageUrl}
                    alt={cat.name}
                    className="aspect-[4/3] border-0 bg-[#F8ECE8]/50"
                  />
                </div>
                <h3 className="mt-2.5 font-heading text-sm font-bold text-[#461133] group-hover:text-[#5B1842]">
                  {cat.name}
                </h3>
                <span className="mt-0.5 text-[11px] text-[#6B7280]">
                  {cat.subcategoryCount} styles
                </span>
              </button>
            );
          })}
        </div>

        {hiddenCount > 0 && (
          <div className="mt-7 flex justify-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAllCategories((prev) => !prev)}
              className="rounded-full border-[#5B1842]/30 px-6 font-semibold text-[#461133] hover:bg-[#F8ECE8]"
            >
              {showAllCategories ? (
                <>
                  Show Fewer Categories
                  <ChevronUp className="size-4" />
                </>
              ) : (
                <>
                  Show More Categories (+{hiddenCount})
                  <ChevronDown className="size-4" />
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
