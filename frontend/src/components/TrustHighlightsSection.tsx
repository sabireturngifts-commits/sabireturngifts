import { motion } from "motion/react";
import type { TrustHighlightItem } from "@/types/catalog";

interface TrustHighlightsSectionProps {
  highlights?: TrustHighlightItem[];
  memberDiscountPercent?: number;
}

export function TrustHighlightsSection({
  highlights,
  memberDiscountPercent = 5,
}: TrustHighlightsSectionProps) {
  const items: TrustHighlightItem[] =
    highlights && highlights.length > 0
      ? highlights
      : [
          { value: "10,000+", label: "Happy Customers" },
          { value: "2–4 Days", label: "Pan-India Dispatch" },
          { value: `${memberDiscountPercent}% Off`, label: "Member Pricing" },
        ];

  return (
    <section
      aria-label="Store highlights"
      className="border-b border-[#EBDCD7] bg-[#FFFFFF] py-6 sm:py-8"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-3 divide-x divide-[#DEC9C2] text-center"
        >
          {items.map((item, idx) => (
            <div key={`${item.value}-${idx}`} className="px-2 sm:px-6">
              <div className="font-heading text-lg font-medium tracking-tight text-[#593C3B] sm:text-2xl lg:text-[26px]">
                {item.value}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[#6F5A56] sm:text-xs">
                {item.label}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
