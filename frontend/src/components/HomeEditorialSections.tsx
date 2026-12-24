import { ArrowRight, Star } from "lucide-react";
import { motion } from "motion/react";
import type { Testimonial } from "@/types/catalog";
import { ChocolateMelt } from "@/components/ChocolateMelt";
import { Button } from "@/components/ui/button";
import { resolveMediaUrl } from "@/lib/utils";

const STEPS = [
  {
    num: "01",
    title: "Select Your Keepsake",
    description:
      "Browse photocover chocolates, traditional tamboolam favours, or mix items inside a custom combo box to match your event.",
  },
  {
    num: "02",
    title: "Approve Your Design Proof",
    description:
      "Share your photo, names, and celebration date on WhatsApp. We send a digital wrapper preview for your approval before printing.",
  },
  {
    num: "03",
    title: "Carefully Packed & Dispatched",
    description:
      "Orders are finished in our studio, cushioned safely for transit, and dispatched across Tamil Nadu and India in 2–4 business days.",
  },
];

const BUDGET_TIERS = [
  { key: "under-50", label: "Under ₹50", note: "Mini chocolates & pouches", max: 50 },
  { key: "50-100", label: "₹50 – ₹100", note: "Photocover bars & potlis", min: 50, max: 100 },
  { key: "100-200", label: "₹100 – ₹200", note: "Tamboolam & kids kits", min: 100, max: 200 },
  { key: "200-500", label: "₹200 – ₹500", note: "Brass diyas & steel sets", min: 200, max: 500 },
  { key: "500-1000", label: "₹500 – ₹1,000", note: "Resin & corporate boxes", min: 500, max: 1000 },
  { key: "above-1000", label: "₹1,000+", note: "Luxury gift hampers", min: 1000 },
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

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-b border-[#EBDCD7] bg-[#F9ECE8] py-14 sm:py-18"
      aria-labelledby="how-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-xl"
        >
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#593C3B] uppercase">
            Simple Process
          </p>
          <h2
            id="how-heading"
            className="mt-1.5 font-heading text-2xl font-medium tracking-tight text-[#332725] sm:text-3xl"
          >
            How Custom Gifting Works
          </h2>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-3">
          {STEPS.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: idx === 1 ? -24 : 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.58, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full flex-col border-t-2 border-[#593C3B] pt-4"
            >
              <span className="font-heading text-2xl font-light tabular-nums text-[#593C3B]">
                {step.num}
              </span>
              <h3 className="mt-2 font-heading text-lg font-medium text-[#332725] sm:text-xl">
                {step.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#564441] sm:text-sm">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

interface BudgetAndComboSectionProps {
  onSelectBudget: (key: string, min?: number, max?: number) => void;
  onOpenComboPage: () => void;
  onOpenSupportPage: () => void;
}

export function BudgetAndComboSection({
  onSelectBudget,
  onOpenComboPage,
  onOpenSupportPage,
}: BudgetAndComboSectionProps) {
  return (
    <section
      id="budget"
      className="border-b border-[#EBDCD7] bg-[#FFFFFF] py-14 sm:py-18"
      aria-labelledby="budget-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#593C3B] uppercase">
              Per Guest Estimate
            </p>
            <h2
              id="budget-heading"
              className="mt-1.5 font-heading text-2xl font-medium tracking-tight text-[#332725] sm:text-3xl"
            >
              Shop by Budget
            </h2>
          </div>
          <p className="text-xs text-[#6F5A56] sm:text-sm">
            Jump straight into filtered return gifts for your celebration budget
          </p>
        </div>

        {/* Glossy melting-chocolate budget cards */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-2.5"
        >
          {BUDGET_TIERS.map((tier) => (
            <button
              key={tier.key}
              type="button"
              onClick={() => onSelectBudget(tier.key, tier.min, tier.max)}
              className="group relative flex h-full cursor-pointer flex-col overflow-visible rounded-lg border border-[#DEC9C2] bg-[#FFF5F2] px-4 pt-20 pb-5 text-left transition-colors hover:border-[#593C3B] hover:bg-[#593C3B] hover:text-[#FFF5F2] sm:px-4 sm:pt-[88px] sm:pb-6"
            >
              <ChocolateMelt drips={4} length={48} cornerRadius={8} />
              <div className="relative z-[3] font-heading text-lg font-medium tracking-tight text-[#332725] transition-colors group-hover:text-[#FFF5F2] sm:text-xl">
                {tier.label}
              </div>
              <div className="relative z-[3] mt-1.5 text-[11px] leading-snug text-[#6F5A56] transition-colors group-hover:text-[#D9A69C]">
                {tier.note}
              </div>
            </button>
          ))}
        </motion.div>

        {/* Flat Cocoa Architectural Combo Studio Callout with Melting Chocolate Crown */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-14 grid grid-cols-1 items-center gap-6 overflow-visible rounded-[10px] bg-[#593C3B] px-6 pt-24 pb-10 text-[#FFF5F2] sm:px-10 sm:pt-[100px] sm:pb-12 lg:grid-cols-12"
        >
          <ChocolateMelt drips={14} length={70} cornerRadius={10} />
          <div className="relative z-[3] lg:col-span-7">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#D9A69C] uppercase">
              Custom Combo Studio &amp; Wholesale
            </p>
            <h3 className="mt-2 font-heading text-2xl font-medium tracking-tight sm:text-3xl">
              Curate your own return gift box
            </h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#F3E4DF]">
              Pick chocolates, keepsakes, and favours into one personalised box—or
              request wholesale slabs for 50 to 500+ guests.
            </p>
          </div>
          <div className="relative z-[3] flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <Button
              className="bg-[#FFF5F2] px-5 text-[#593C3B] hover:bg-[#F9ECE8]"
              onClick={onOpenComboPage}
            >
              Build a Combo
              <ArrowRight className="size-4" />
            </Button>
            <Button
              variant="outline"
              className="border-[#D9A69C] bg-transparent px-5 text-[#FFF5F2] hover:bg-[#432C2B]"
              onClick={onOpenSupportPage}
            >
              Bulk Quote
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

interface HomeReviewsAndDeliveryProps {
  testimonials: Testimonial[];
  onOpenAboutPage: () => void;
  onOpenSupportPage: () => void;
}

export function HomeReviewsAndDelivery({
  testimonials,
  onOpenAboutPage,
  onOpenSupportPage,
}: HomeReviewsAndDeliveryProps) {
  const highlights = testimonials.slice(0, 3);

  return (
    <section
      id="reviews"
      className="border-b border-[#EBDCD7] bg-[#F9ECE8] py-14 sm:py-18"
      aria-labelledby="reviews-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 border-b border-[#D9C0B8] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#593C3B] uppercase">
              Trusted Since June 2024
            </p>
            <h2
              id="reviews-heading"
              className="mt-1.5 font-heading text-2xl font-medium tracking-tight text-[#332725] sm:text-3xl"
            >
              Words from Happy Hosts
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenAboutPage}
            className="inline-flex w-fit cursor-pointer items-center gap-2 border-b border-[#593C3B] pb-0.5 text-xs font-semibold text-[#593C3B] transition-opacity hover:opacity-75"
          >
            Read Our Story
            <ArrowRight className="size-3.5" />
          </button>
        </div>

        {highlights.length > 0 && (
          <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-3">
            {highlights.map((t, idx) => (
              <motion.figure
                key={t.id}
                initial={{ opacity: 0, y: idx % 2 === 0 ? 28 : -22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.58, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex h-full min-h-[210px] flex-col justify-between overflow-visible rounded-md border border-[#EBDCD7] border-l-2 border-l-[#593C3B] bg-[#FFFFFF] px-6 pt-9 pb-6"
              >
                <ChocolateMelt
                  drips={4}
                  length={12}
                  barHeight={8}
                  cornerRadius={6}
                  fallingDrops={false}
                />
                <div className="relative z-[3]">
                  <div className="flex items-center gap-0.5 text-[#593C3B]">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="size-3.5 fill-[#593C3B]" aria-hidden="true" />
                    ))}
                  </div>
                  <blockquote className="mt-3 font-heading text-sm leading-relaxed text-[#332725] sm:text-[15px]">
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                </div>
                <figcaption className="relative z-[3] mt-5 flex items-center gap-3">
                  {t.avatarUrl && (
                    <img
                      src={resolveMediaUrl(t.avatarUrl)}
                      alt={t.author}
                      loading="lazy"
                      decoding="async"
                      className="size-9 shrink-0 rounded-full border border-[#DEC9C2] object-cover"
                    />
                  )}
                  <div>
                    <div className="text-xs font-semibold text-[#332725]">
                      {t.author} · {t.city}
                    </div>
                    <div className="text-[11px] text-[#6F5A56]">{t.occasion}</div>
                  </div>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        )}

        {/* Quiet Delivery Strip */}
        <div className="mt-12 flex flex-col gap-3 border-t border-[#D9C0B8] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-[11px] font-semibold tracking-[0.16em] text-[#593C3B] uppercase">
              Dispatched Across India
            </span>
            <p className="mt-1 text-xs leading-relaxed text-[#564441]">
              {DELIVERY_CITIES.join("  ·  ")}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSupportPage}
            className="inline-flex w-fit shrink-0 cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#593C3B] hover:opacity-75"
          >
            Need Help? Visit Support
            <ArrowRight className="size-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
