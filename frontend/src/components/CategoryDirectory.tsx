import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import type { MainCategory } from "@/types/catalog";
import { ChocolateMelt } from "@/components/ChocolateMelt";
import { PandaRopeButton } from "@/components/mascot/PandaRopeButton";
import { ProductVisual } from "@/components/ProductVisual";
import { cn } from "@/lib/utils";

interface CategoryDirectoryProps {
  categories: MainCategory[];
  activeCategorySlug: string;
  onOpenCategoryPage: (categorySlug: string) => void;
}

const MAX_HOME_CATEGORIES = 4;

export function CategoryDirectory({
  categories,
  activeCategorySlug,
  onOpenCategoryPage,
}: CategoryDirectoryProps) {
  const orderedCategories = [...categories].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );

  // Strictly MAX 4 category cards on Home page
  const visibleCategories = orderedCategories.slice(0, MAX_HOME_CATEGORIES);
  const hasMore = orderedCategories.length > MAX_HOME_CATEGORIES;

  return (
    <section
      id="categories"
      className="border-b border-[#EBDCD7] bg-[#FFF5F2] py-14 sm:py-18"
      aria-labelledby="categories-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-3 border-b border-[#DEC9C2] pb-5 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#593C3B]">
              Collections
            </p>
            <h2
              id="categories-heading"
              className="mt-1.5 font-heading text-2xl font-medium tracking-tight text-[#332725] sm:text-3xl"
            >
              Shop by Category
            </h2>
          </div>

          {orderedCategories.length > 0 && (
            <button
              type="button"
              onClick={() => onOpenCategoryPage("all")}
              className="inline-flex w-fit cursor-pointer items-center gap-2 border-b border-[#593C3B] pb-0.5 text-xs font-semibold text-[#593C3B] transition-opacity hover:opacity-75"
            >
              Explore All Categories
              <ArrowRight className="size-3.5" />
            </button>
          )}
        </motion.div>

        {/* Uniform 4-column editorial lookbook row */}
        <div className="mt-8 grid grid-cols-2 items-stretch gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
          {visibleCategories.map((cat, idx) => {
            const isActive = activeCategorySlug === cat.slug;
            return (
              <motion.button
                key={cat.slug}
                type="button"
                initial={{ opacity: 0, y: idx % 2 === 0 ? 30 : -26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => onOpenCategoryPage(cat.slug)}
                className="group flex h-full cursor-pointer flex-col justify-between text-left focus:outline-none"
              >
                <div className="w-full">
                  <div className="relative overflow-visible">
                    <ChocolateMelt
                      drips={4}
                      length={20}
                      barHeight={14}
                      cornerRadius={8}
                      fallingDrops={false}
                    />
                    <div
                      className={cn(
                        "aspect-[4/3] w-full overflow-hidden rounded-lg border bg-[#F9ECE8] transition-colors",
                        isActive
                          ? "border-[#593C3B]"
                          : "border-[#EBDCD7] group-hover:border-[#593C3B]/50"
                      )}
                    >
                      <ProductVisual
                        imageUrl={cat.imageUrl}
                        alt={cat.name}
                        className="h-full w-full rounded-none border-0 bg-[#F9ECE8]"
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex min-h-[2.6rem] items-start justify-between gap-2 border-b border-[#EBDCD7] pb-2.5 sm:min-h-[3rem]">
                    <h3 className="line-clamp-2 font-heading text-sm font-medium leading-snug text-[#332725] transition-colors group-hover:text-[#593C3B] sm:text-base">
                      {cat.name}
                    </h3>
                    <span className="shrink-0 pt-0.5 text-[11px] font-medium tabular-nums text-[#6F5A56]">
                      0{idx + 1}
                    </span>
                  </div>
                </div>

                <div className="mt-1.5 flex w-full items-center justify-between text-xs text-[#6F5A56]">
                  <span>{cat.subcategoryCount} styles</span>
                  <ArrowRight className="size-3.5 text-[#593C3B] opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" />
                </div>
              </motion.button>
            );
          })}
        </div>

        {hasMore && (
          <div className="mt-9 flex justify-center">
            <PandaRopeButton
              label={`View More Categories (${orderedCategories.length - MAX_HOME_CATEGORIES}+)`}
              onClick={() => onOpenCategoryPage("all")}
            />
          </div>
        )}
      </div>
    </section>
  );
}
