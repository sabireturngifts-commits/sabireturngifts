import { useState } from "react";
import { ArrowRight, CalendarDays } from "lucide-react";
import type { SubCategoryNode } from "@/types/catalog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface OccasionShowcaseProps {
  occasionGroups: SubCategoryNode[];
  activeOccasionSlug: string;
  onSelectOccasion: (occasionSlug: string) => void;
  onOpenBulkQuote: (occasionName: string) => void;
}

export function OccasionShowcase({
  occasionGroups,
  activeOccasionSlug,
  onSelectOccasion,
  onOpenBulkQuote,
}: OccasionShowcaseProps) {
  const [selectedGroupSlug, setSelectedGroupSlug] = useState<string>(
    occasionGroups[0]?.slug ?? "birthday-celebrations"
  );

  const activeGroup =
    occasionGroups.find((g) => g.slug === selectedGroupSlug) ?? occasionGroups[0];

  const handleOccasionClick = (slug: string) => {
    onSelectOccasion(slug);
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="occasions"
      className="border-b border-[#EBDCD7] bg-[#F9ECE8]/65 py-14 sm:py-16"
      aria-labelledby="occasions-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <Badge variant="pink">Shop by Occasion</Badge>
            <h2
              id="occasions-heading"
              className="mt-2.5 font-heading text-2xl font-bold text-[#332725] sm:text-3xl"
            >
              Tailored Gifting for Every Indian Celebration
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-[#6F5A56] sm:text-base">
              Pick the moment you are celebrating—from birthdays and seemantham to traditional
              Tamil ceremonies, festivals, school annual days, and corporate events.
            </p>
          </div>

          {activeGroup && (
            <Button
              variant="default"
              size="sm"
              onClick={() => onOpenBulkQuote(activeGroup.name)}
            >
              Plan {activeGroup.name} Order
              <ArrowRight className="size-3.5" />
            </Button>
          )}
        </div>

        {/* 9 Occasion Group Tabs (Horizontal scroll on mobile/tablet, sidebar on desktop) */}
        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
          <div className="flex gap-2 overflow-x-auto pb-2 lg:col-span-4 lg:block lg:space-y-1.5 lg:overflow-visible lg:pb-0">
            {occasionGroups.map((group) => {
              const isSelected = activeGroup?.slug === group.slug;
              return (
                <button
                  key={group.slug}
                  type="button"
                  onClick={() => setSelectedGroupSlug(group.slug)}
                  className={cn(
                    "flex shrink-0 cursor-pointer items-center justify-between gap-2 rounded-md border px-3.5 py-2.5 text-left text-xs font-semibold transition-all sm:text-sm lg:w-full lg:px-4 lg:py-3",
                    isSelected
                      ? "border-[#593C3B] bg-[#593C3B] text-[#FFF5F2] shadow-xs"
                      : "border-[#EBDCD7] bg-[#FFFFFF] text-[#332725] hover:border-[#593C3B]/35 hover:bg-[#FFF5F2]"
                  )}
                >
                  <span className="flex items-center gap-2 whitespace-nowrap lg:gap-2.5 lg:whitespace-normal">
                    <CalendarDays
                      className={cn(
                        "size-4 shrink-0",
                        isSelected ? "text-[#593C3B]" : "text-[#593C3B]"
                      )}
                      aria-hidden="true"
                    />
                    {group.name}
                  </span>
                  <span
                    className={cn(
                      "rounded-sm px-2 py-0.5 text-[11px] font-semibold",
                      isSelected
                        ? "bg-[#FFF5F2]/20 text-[#FFF5F2]"
                        : "bg-[#FFFFFF] text-[#332725]"
                    )}
                  >
                    {group.children?.length ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Sub-Occasions Grid */}
          {activeGroup && (
            <div className="flex flex-col justify-between rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-6 lg:col-span-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EBDCD7] pb-4">
                  <div>
                    <h3 className="font-heading text-xl font-bold text-[#332725]">
                      {activeGroup.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#6F5A56]">
                      Select any specific ceremony or celebration below to filter matching return
                      gifts.
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOccasionClick(activeGroup.slug)}
                  >
                    View {activeGroup.name} Gifts
                  </Button>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {activeGroup.children?.map((occ) => {
                    const isActive = activeOccasionSlug === occ.slug;
                    return (
                      <button
                        key={occ.slug}
                        type="button"
                        onClick={() => handleOccasionClick(occ.slug)}
                        className={cn(
                          "cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
                          isActive
                            ? "border-[#593C3B] bg-[#593C3B] text-[#FFF5F2]"
                            : "border-[#EBDCD7] bg-[#FFF5F2] text-[#564441] hover:border-[#593C3B]/35 hover:bg-[#FFFFFF] hover:text-[#332725]"
                        )}
                      >
                        {occ.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex flex-col justify-between gap-3 rounded-md border border-[#EBDCD7] bg-[#FFFFFF] p-4 sm:flex-row sm:items-center">
                <div>
                  <div className="font-heading text-sm font-bold text-[#332725]">
                    Custom Artwork &amp; Quantity Tiering for {activeGroup.name}
                  </div>
                  <p className="mt-0.5 text-xs text-[#564441]">
                    Share your guest count and event date to receive curated gift recommendations
                    within your budget.
                  </p>
                </div>
                <Button
                  size="sm"
                  className="shrink-0"
                  onClick={() => onOpenBulkQuote(activeGroup.name)}
                >
                  Request Quote
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
