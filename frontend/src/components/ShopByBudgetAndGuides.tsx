import { BookOpen, Calculator, MapPin, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
  { key: "under-50", label: "Under Rs. 50", subtitle: "Mini chocolates & pouches", max: 50 },
  { key: "50-100", label: "Rs. 50 – Rs. 100", subtitle: "Photocover bars & potlis", min: 50, max: 100 },
  { key: "100-200", label: "Rs. 100 – Rs. 200", subtitle: "Tamboolam & kids kits", min: 100, max: 200 },
  { key: "200-500", label: "Rs. 200 – Rs. 500", subtitle: "Brass diyas & steel sets", min: 200, max: 500 },
  { key: "500-1000", label: "Rs. 500 – Rs. 1,000", subtitle: "Resin & corporate boxes", min: 500, max: 1000 },
  { key: "above-1000", label: "Above Rs. 1,000", subtitle: "Luxury gift hampers", min: 1000 },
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
    title: "Baby Shower & Seemantham Guide",
    summary:
      "Traditional valaikappu and seemantham tamboolam ideas pairing brass kumkum sets, silk potlis, and photocover chocolates.",
    targetCategory: "traditional-and-religious-gifts",
  },
  {
    title: "Photocover Chocolate Sizing Guide",
    summary:
      "How to pick photo resolution, wrapper borders, and quantity slabs for birthdays, weddings, and milestone events.",
    targetCategory: "chocolates-sweets",
  },
  {
    title: "Kids Birthday Return Gift Guide",
    summary:
      "Practical, screen-free 7-in-1 stationery kits, DIY craft packs, and chocolate combos parents and children appreciate.",
    targetCategory: "kids-return-gifts",
  },
  {
    title: "Corporate Gifting & Budget Guide",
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
      {/* Shop by Budget */}
      <section className="border-b border-[#34302A] bg-[#111111] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-heading text-2xl font-bold text-[#F7F4ED] sm:text-3xl">
              Shop by Budget
            </h2>
            <p className="mt-1 text-xs text-[#A6A6A6] sm:text-sm">
              Filter return gifts tailored to your per-guest celebration budget
            </p>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
            {BUDGET_BANDS.map((band) => {
              const active = activeBudgetRange === band.key;
              return (
                <button
                  key={band.key}
                  type="button"
                  onClick={() => onSelectBudget(band.key, band.min, band.max)}
                  className={cn(
                    "cursor-pointer rounded-lg border p-4 text-center transition-all hover:border-[#D4AF6A] hover:shadow-sm",
                    active
                      ? "border-[#D4AF6A] bg-[#D4AF6A] text-[#111111]"
                      : "border-[#34302A] bg-[#252525] text-[#F7F4ED]"
                  )}
                >
                  <div className="font-heading text-base font-bold">{band.label}</div>
                  <div
                    className={cn(
                      "mt-1 text-[11px]",
                      active ? "text-[#F7F4ED]" : "text-[#A6A6A6]"
                    )}
                  >
                    {band.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Direct Wholesale CTA Card */}
          <div className="mt-10 flex flex-col justify-between gap-4 rounded-lg border border-[#D1E7DD] bg-[#F3FAF6] p-6 sm:flex-row sm:items-center">
            <div>
              <Badge variant="outline" className="border-[#1FA855]/30 bg-[#252525] text-[#4ADE80]">
                Direct Wholesale Pricing
              </Badge>
              <h3 className="mt-2 font-heading text-xl font-bold text-[#F7F4ED]">
                Wholesale Catalogue &amp; Custom Combo Quote
              </h3>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#DDD8CE]">
                Planning an order of 50 to 500+ pieces? Get our complete product catalogue with
                wholesale slabs sent directly to your WhatsApp (+91 93634 38753).
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2.5">
              <Button
                variant="whatsapp"
                onClick={() => onOpenWhatsApp("Wholesale Catalogue Request")}
              >
                <MessageCircle className="size-4" />
                Get Catalogue on WhatsApp
              </Button>
              <Button
                onClick={() => {
                  if (onOpenComboBuilder) {
                    onOpenComboBuilder();
                  } else {
                    onOpenBulkQuote("Custom Combo Set");
                  }
                }}
              >
                <Calculator className="size-4" />
                Build a Custom Combo
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Delivery Cities & Gift Buying Guides */}
      <section
        id="guides"
        className="border-b border-[#34302A] bg-[#111111] py-12"
        aria-labelledby="guides-heading"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="font-heading text-xl font-bold text-[#F7F4ED] sm:text-2xl">
              Return Gifts Delivered Across Tamil Nadu &amp; India
            </h3>
            <p className="mt-1 text-xs text-[#A6A6A6]">
              Carefully packed at our studio and shipped reliably across major cities and towns.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {DELIVERY_CITIES.map((city) => (
                <span
                  key={city}
                  className="inline-flex items-center gap-1 rounded-full border border-[#D4AF6A]/25 bg-[#252525] px-3.5 py-1 text-xs font-medium text-[#F7F4ED]"
                >
                  <MapPin className="size-3 text-[#D4AF6A]" aria-hidden="true" />
                  {city}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-12">
            <div className="text-center">
              <h2
                id="guides-heading"
                className="font-heading text-2xl font-bold text-[#F7F4ED]"
              >
                Gift Buying Guides
              </h2>
              <p className="mt-1 text-xs text-[#A6A6A6]">
                Practical guidance on budget planning, traditional ceremonies, and photocover
                customisation.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {GUIDES.map((g) => (
                <div
                  key={g.title}
                  className="flex flex-col justify-between rounded-lg border border-[#34302A] bg-[#252525] p-5 shadow-xs"
                >
                  <div>
                    <BookOpen className="size-4 text-[#D4AF6A]" aria-hidden="true" />
                    <h3 className="mt-2.5 font-heading text-base font-bold text-[#F7F4ED]">
                      {g.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#A6A6A6]">
                      {g.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(g.targetCategory)}
                    className="mt-4 cursor-pointer text-left text-xs font-semibold text-[#D4AF6A] hover:underline"
                  >
                    Explore Guide Collection &rarr;
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
