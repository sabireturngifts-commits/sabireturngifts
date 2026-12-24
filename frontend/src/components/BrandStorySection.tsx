import { Star } from "lucide-react";
import type { StoreInfo, Testimonial } from "@/types/catalog";
import { BlurFade } from "@/components/ui/blur-fade";
import { Marquee } from "@/components/ui/marquee";
import { resolveMediaUrl } from "@/lib/utils";

interface BrandStorySectionProps {
  storeInfo: StoreInfo;
  testimonials: Testimonial[];
}

export function BrandStorySection({
  storeInfo,
  testimonials,
}: BrandStorySectionProps) {
  return (
    <section
      id="about"
      className="bg-[#F8F7F0]"
      aria-labelledby="about-heading"
    >
      {/* Asymmetric Editorial Brand Story & Ruled Offerings Index */}
      <div className="border-b border-[#E3E6DC] py-16 sm:py-22">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
          <div className="lg:col-span-6">
            <BlurFade>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#064E3B]">
                Our Story
              </p>
              <h2
                id="about-heading"
                className="mt-2 font-heading text-3xl font-medium tracking-tight text-[#202820] sm:text-4xl"
              >
                {storeInfo.storyHeadline}
              </h2>
              <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#4C564C] sm:text-[15px]">
                {storeInfo.storyParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </BlurFade>
          </div>

          <div className="lg:col-span-6">
            <BlurFade delay={0.1}>
              <div className="lg:pt-7">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#064E3B]">
                  What We Offer
                </h3>
                <ul className="mt-4 grid grid-cols-1 divide-y divide-[#D6DCCF] border-y border-[#D6DCCF] sm:grid-cols-2 sm:divide-y-0">
                  {storeInfo.offerings.map((item, idx) => (
                    <li
                      key={item}
                      className="flex items-baseline gap-3 border-b border-[#E3E6DC] py-3.5 text-sm text-[#202820] sm:pr-5"
                    >
                      <span className="font-heading text-xs tabular-nums text-[#064E3B]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </BlurFade>
          </div>
        </div>
      </div>

      {/* Our Promise Pillars — Open Typographic Strip with Emerald Top Rules */}
      <div className="border-b border-[#E3E6DC] bg-[#FFFFFF] py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#064E3B]">
              Standards
            </p>
            <h3 className="mt-1.5 font-heading text-2xl font-medium tracking-tight text-[#202820] sm:text-3xl">
              The Sabi Return Gifts Promise
            </h3>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {storeInfo.promisePillars.map((pillar, idx) => (
              <div
                key={pillar.title}
                className="border-t-2 border-[#064E3B] pt-4"
              >
                <span className="text-[11px] font-semibold tabular-nums text-[#5B655B]">
                  0{idx + 1}
                </span>
                <h4 className="mt-2 font-heading text-lg font-medium text-[#202820]">
                  {pillar.title}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[#5B655B] sm:text-sm">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Customer Reviews Marquee — Left-Bordered Typographic Quotes */}
      <div className="border-b border-[#E3E6DC] bg-[#F8F7F0] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#064E3B]">
                10,000+ Happy Customers
              </p>
              <h3 className="mt-1.5 font-heading text-2xl font-medium tracking-tight text-[#202820] sm:text-3xl">
                Trusted by Families &amp; Organisations
              </h3>
            </div>
            <span className="text-xs text-[#5B655B]">
              Verified Celebration Orders Since June 2024
            </span>
          </div>
        </div>

        <div className="relative mt-10 overflow-hidden">
          <Marquee pauseOnHover className="[--duration:44s]">
            {testimonials.map((t) => (
              <figure
                key={t.id}
                className="w-80 shrink-0 border-l-2 border-[#064E3B] bg-[#FFFFFF] py-5 pr-6 pl-5 sm:w-96"
              >
                <div className="flex items-center gap-0.5 text-[#064E3B]">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="size-3.5 fill-[#064E3B]"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <blockquote className="mt-3 font-heading text-sm leading-relaxed text-[#202820] sm:text-[15px]">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  {t.avatarUrl && (
                    <img
                      src={resolveMediaUrl(t.avatarUrl)}
                      alt={t.author}
                      className="size-9 shrink-0 rounded-full border border-[#D6DCCF] object-cover"
                    />
                  )}
                  <div>
                    <div className="text-xs font-semibold text-[#202820]">
                      {t.author} · {t.city}
                    </div>
                    <div className="text-[11px] text-[#5B655B]">
                      {t.occasion}
                    </div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </Marquee>
        </div>
      </div>
    </section>
  );
}
