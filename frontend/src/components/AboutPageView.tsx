import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { motion } from "motion/react";
import type { StoreInfo, Testimonial } from "@/types/catalog";
import { ChocolateMelt } from "@/components/ChocolateMelt";
import { Button } from "@/components/ui/button";
import { resolveMediaUrl } from "@/lib/utils";

interface AboutPageViewProps {
  storeInfo: StoreInfo;
  testimonials: Testimonial[];
  onBackHome: () => void;
  onBrowseCategories: () => void;
  onOpenSupport: () => void;
}

export function AboutPageView({
  storeInfo,
  testimonials,
  onBackHome,
  onBrowseCategories,
  onOpenSupport,
}: AboutPageViewProps) {
  return (
    <div className="bg-[#FFF5F2] pb-20">
      {/* Editorial Hero Header */}
      <section className="border-b border-[#EBDCD7] bg-[#FFFFFF] py-12 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#6F5A56] transition-colors hover:text-[#593C3B]"
          >
            <ArrowLeft className="size-3.5" />
            Home / About
          </button>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="mt-6 grid grid-cols-1 items-end gap-8 lg:grid-cols-12"
          >
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#593C3B] uppercase">
                About Sabi Return Gifts
              </p>
              <h1 className="mt-2.5 font-heading text-3xl font-semibold leading-[1.12] text-[#332725] sm:text-5xl">
                {storeInfo.storyHeadline}
              </h1>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-[#564441] sm:text-[15px]">
                {storeInfo.aboutSummary}
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Quiet Key Milestones with Melting Chocolate Crown */}
      <section className="relative overflow-x-clip border-b border-[#EBDCD7] bg-[#F9ECE8] pt-16 pb-10 sm:pt-20">
        <ChocolateMelt
          drips={18}
          length={28}
          barHeight={12}
          cornerRadius={0}
          fallingDrops={true}
        />
        <div className="relative z-[3] mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <div className="font-heading text-2xl font-semibold text-[#593C3B] sm:text-3xl">
              June 2024
            </div>
            <div className="mt-1 text-xs text-[#6F5A56]">Studio Founded</div>
          </div>
          <div>
            <div className="font-heading text-2xl font-semibold text-[#593C3B] sm:text-3xl">
              10,000+
            </div>
            <div className="mt-1 text-xs text-[#6F5A56]">Happy Families &amp; Hosts</div>
          </div>
          <div>
            <div className="font-heading text-2xl font-semibold text-[#593C3B] sm:text-3xl">
              2–4 Days
            </div>
            <div className="mt-1 text-xs text-[#6F5A56]">Dispatch After Proof</div>
          </div>
          <div>
            <div className="font-heading text-2xl font-semibold text-[#593C3B] sm:text-3xl">
              Pan-India
            </div>
            <div className="mt-1 text-xs text-[#6F5A56]">Protective Courier Delivery</div>
          </div>
        </div>
      </section>

      {/* Story + Offerings Ledger */}
      <section className="border-b border-[#EBDCD7] py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.45 }}
            className="space-y-4 text-sm leading-relaxed text-[#564441] sm:text-[15px] lg:col-span-6"
          >
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#593C3B] uppercase">
              Our Craft
            </p>
            {storeInfo.storyParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#593C3B] uppercase">
              What We Offer
            </p>
            <ul className="mt-4 grid grid-cols-1 divide-y divide-[#DEC9C2] border-y border-[#DEC9C2] sm:grid-cols-2 sm:divide-y-0">
              {storeInfo.offerings.map((item, idx) => (
                <li
                  key={item}
                  className="flex items-baseline gap-3 border-b border-[#EBDCD7] py-3.5 text-sm text-[#332725] sm:pr-5"
                >
                  <span className="font-heading text-xs tabular-nums text-[#593C3B]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </section>

      {/* Promise Pillars */}
      <section className="border-b border-[#EBDCD7] bg-[#FFFFFF] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#593C3B] uppercase">
              Standards
            </p>
            <h2 className="mt-1.5 font-heading text-2xl font-medium tracking-tight text-[#332725] sm:text-3xl">
              The Sabi Return Gifts Promise
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {storeInfo.promisePillars.map((pillar, idx) => (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className="border-t-2 border-[#593C3B] pt-4"
              >
                <span className="text-[11px] font-semibold tabular-nums text-[#6F5A56]">
                  0{idx + 1}
                </span>
                <h3 className="mt-2 font-heading text-lg font-medium text-[#332725]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#6F5A56] sm:text-sm">
                  {pillar.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews Grid */}
      {testimonials.length > 0 && (
        <section className="border-b border-[#EBDCD7] bg-[#FFF5F2] py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-2 border-b border-[#DEC9C2] pb-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.18em] text-[#593C3B] uppercase">
                  Customer Stories
                </p>
                <h2 className="mt-1.5 font-heading text-2xl font-medium text-[#332725] sm:text-3xl">
                  Trusted by Families &amp; Organisations
                </h2>
              </div>
              <span className="text-xs text-[#6F5A56]">
                Verified Orders Across India
              </span>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t) => (
                <figure
                  key={t.id}
                  className="relative flex flex-col justify-between overflow-visible rounded-md border border-[#EBDCD7] border-l-2 border-l-[#593C3B] bg-[#FFFFFF] px-6 pt-9 pb-6"
                >
                  <ChocolateMelt
                    drips={4}
                    length={10}
                    barHeight={8}
                    cornerRadius={6}
                    fallingDrops={false}
                  />
                  <div className="relative z-[3]">
                    <div className="flex items-center gap-0.5 text-[#593C3B]">
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star key={idx} className="size-3.5 fill-[#593C3B]" aria-hidden="true" />
                      ))}
                    </div>
                    <blockquote className="mt-3 font-heading text-sm leading-relaxed text-[#332725] sm:text-[15px]">
                      &ldquo;{t.quote}&rdquo;
                    </blockquote>
                  </div>
                  <figcaption className="relative z-[3] mt-5 flex items-center gap-3 border-t border-[#EBDCD7] pt-3.5">
                    {t.avatarUrl && (
                      <img
                        src={resolveMediaUrl(t.avatarUrl)}
                        alt={t.author}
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
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Quiet Call to Action */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 bg-[#593C3B] px-6 py-10 text-[#FFF5F2] sm:flex-row sm:items-center sm:px-10">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#D9A69C] uppercase">
              Ready to plan your event?
            </p>
            <h2 className="mt-1.5 font-heading text-2xl font-medium text-[#FFF5F2] sm:text-3xl">
              Explore our curated return gift collections
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              className="bg-[#FFF5F2] text-[#593C3B] hover:bg-[#F9ECE8]"
              onClick={onBrowseCategories}
            >
              Browse Categories
              <ArrowRight className="size-4" />
            </Button>
            <Button
              variant="outline"
              className="border-[#D9A69C] bg-transparent text-[#FFF5F2] hover:bg-[#432C2B]"
              onClick={onOpenSupport}
            >
              Contact Support
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
