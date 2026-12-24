import { ArrowRight, Calculator, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ShopByBudgetAndGuidesProps {
  activeBudgetRange: string;
  onSelectBudget: (rangeKey: string, min?: number, max?: number) => void;
  onOpenWhatsApp: (context?: string) => void;
  onOpenBulkQuote: (occasion?: string) => void;
  onOpenComboBuilder?: () => void;
  onSelectCategory: (slug: string) => void;
}

const BUDGET_BANDS = [
  { key: "under-50", label: "Under ₹50", subtitle: "Mini chocolates & pouches", max: 50 },
  { key: "50-100", label: "₹50 – ₹100", subtitle: "Photocover bars & potlis", min: 50, max: 100 },
  { key: "100-200", label: "₹100 – ₹200", subtitle: "Tamboolam & kids kits", min: 100, max: 200 },
  { key: "200-500", label: "₹200 – ₹500", subtitle: "Brass diyas & steel sets", min: 200, max: 500 },
  { key: "500-1000", label: "₹500 – ₹1,000", subtitle: "Resin & corporate boxes", min: 500, max: 1000 },
  { key: "above-1000", label: "₹1,000+", subtitle: "Luxury gift hampers", min: 1000 },
];

const DELIVERY_CITIES = [
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Trichy",
  "Bengaluru",
  "Hyderabad",
  "Mumbai",
  "Pune",
  "Delhi NCR",
  "All India Courier",
];

const GUIDES = [
  {
    index: "01",
    title: "Baby Shower & Seemantham Guide",
    summary:
      "Traditional valaikappu and seemantham tamboolam ideas pairing brass kumkum sets, silk potlis, and photocover chocolates.",
    targetCategory: "traditional-and-religious-gifts",
  },
  {
    index: "02",
    title: "Photocover Chocolate Sizing",
    summary:
      "How to pick photo resolution, wrapper borders, and quantity slabs for birthdays, weddings, and milestone events.",
    targetCategory: "chocolates-sweets",
  },
  {
    index: "03",
    title: "Kids Birthday Return Gifts",
    summary:
      "Practical, screen-free 7-in-1 stationery kits, DIY craft packs, and chocolate combos parents and children appreciate.",
    targetCategory: "kids-return-gifts",
  },
  {
    index: "04",
    title: "Corporate Gifting & Budgets",
    summary:
      "Plan bulk corporate onboarding, dealer meets, and festive hampers with GST billing and custom logo engraving.",
    targetCategory: "premium-gift-hampers",
  },
];

export function ShopByBudgetAndGuides({
  activeBudgetRange,
  onSelectBudget,
  onOpenWhatsApp,
  onOpenBulkQuote,
  onOpenComboBuilder,
  onSelectCategory,
}: ShopByBudgetAndGuidesProps) {
  return (
    <>
      {/* Typographic Price-Tier Index Strip */}
      <section className="border-b border-[#E3E6DC] bg-[#F8F7F0] py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#064E3B]">
                Per Guest Estimate
              </p>
              <h2 className="mt-1.5 font-heading text-2xl font-medium tracking-tight text-[#202820] sm:text-3xl">
                Shop by Budget
              </h2>
            </div>
            <p className="text-xs text-[#5B655B] sm:text-sm">
              Select a tier to filter return gifts across all departments
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 divide-y divide-[#D6DCCF] border-y border-[#D6DCCF] bg-[#FFFFFF] sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0">
            {BUDGET_BANDS.map((band) => {
              const active = activeBudgetRange === band.key;
              return (
                <button
                  key={band.key}
                  type="button"
                  onClick={() => onSelectBudget(band.key, band.min, band.max)}
                  className={cn(
                    "cursor-pointer px-4 py-6 text-left transition-colors sm:px-5",
                    active
                      ? "bg-[#064E3B] text-[#F8F7F0]"
                      : "text-[#202820] hover:bg-[#EFF3EA]"
                  )}
                >
                  <div className="font-heading text-lg font-medium tracking-tight sm:text-xl">
                    {band.label}
                  </div>
                  <div
                    className={cn(
                      "mt-1.5 text-[11px] leading-snug",
                      active ? "text-[#B6C9A8]" : "text-[#5B655B]"
                    )}
                  >
                    {band.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Flat Deep-Emerald Wholesale Architectural Band */}
          <div className="mt-12 grid grid-cols-1 items-center gap-6 bg-[#064E3B] px-6 py-10 text-[#F8F7F0] sm:px-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B6C9A8]">
                Direct Wholesale &amp; Custom Combos
              </p>
              <h3 className="mt-2 font-heading text-2xl font-medium tracking-tight sm:text-3xl">
                Planning 50 to 500+ return gifts?
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#E3EAE0]">
                Receive wholesale pricing slabs, wrapper mockups, and curated
                combo estimates directly on WhatsApp (+91 93634 38753).
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <Button
                className="rounded-sm bg-[#F8F7F0] px-5 text-[#064E3B] hover:bg-[#EFF3EA]"
                onClick={() => onOpenWhatsApp("Wholesale Catalogue Request")}
              >
                <MessageCircle className="size-4" />
                Get Catalogue
              </Button>
              <Button
                variant="outline"
                className="rounded-sm border-[#B6C9A8] bg-transparent px-5 text-[#F8F7F0] hover:bg-[#04392B]"
                onClick={() => {
                  if (onOpenComboBuilder) {
                    onOpenComboBuilder();
                  } else {
                    onOpenBulkQuote("Custom Combo Set");
                  }
                }}
              >
                <Calculator className="size-4" />
                Build a Combo
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Soft Sage Band — Delivery Index & Numbered Gift Buying Guides */}
      <section
        id="guides"
        className="border-b border-[#D6DCCF] bg-[#EFF3EA] py-14 sm:py-20"
        aria-labelledby="guides-heading"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 border-b border-[#C9D3C1] pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#064E3B]">
                Planning Journal
              </p>
              <h2
                id="guides-heading"
                className="mt-1.5 font-heading text-2xl font-medium tracking-tight text-[#202820] sm:text-3xl"
              >
                Gift Buying Guides
              </h2>
            </div>
            <p className="max-w-md text-xs text-[#5B655B] sm:text-right sm:text-sm">
              Practical advice on budget planning, traditional ceremonies, and
              custom photocover wrappers.
            </p>
          </div>

          {/* 01 / 02 / 03 / 04 Numbered Editorial List (no icon boxes or cards) */}
          <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {GUIDES.map((g) => (
              <div
                key={g.title}
                className="flex flex-col justify-between border-t border-[#064E3B]/30 pt-4"
              >
                <div>
                  <span className="font-heading text-2xl font-light tabular-nums text-[#064E3B]">
                    {g.index}
                  </span>
                  <h3 className="mt-2 font-heading text-lg font-medium leading-snug text-[#202820]">
                    {g.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#4C564C]">
                    {g.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectCategory(g.targetCategory)}
                  className="mt-5 inline-flex w-fit cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#064E3B] transition-opacity hover:opacity-75"
                >
                  Explore collection
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Quiet Delivery Directory Line */}
          <div className="mt-14 border-t border-[#C9D3C1] pt-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#064E3B]">
                Dispatched Across India
              </span>
              <p className="text-xs leading-relaxed text-[#4C564C]">
                {DELIVERY_CITIES.join("  ·  ")}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
