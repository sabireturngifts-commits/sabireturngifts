import { CheckCircle2, Quote, Star } from "lucide-react";
import type { StoreInfo, Testimonial } from "@/types/catalog";
import { CategoryIcon } from "@/components/CategoryIcon";
import { Badge } from "@/components/ui/badge";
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
    <section id="about" className="bg-[#111111]" aria-labelledby="about-heading">
      {/* Brand Story & Offerings */}
      <div className="border-b border-[#34302A] py-14 sm:py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <BlurFade>
              <Badge variant="pink">About Sabi Return Gifts</Badge>
              <h2
                id="about-heading"
                className="mt-3 font-heading text-2xl font-bold text-[#F7F4ED] sm:text-3xl"
              >
                {storeInfo.storyHeadline}
              </h2>
              <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-[#DDD8CE] sm:text-base">
                {storeInfo.storyParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </BlurFade>
          </div>

          <div className="lg:col-span-6">
            <BlurFade delay={0.1}>
              <div className="rounded-lg border border-[#34302A] bg-[#252525] p-6 shadow-xs">
                <h3 className="font-heading text-xl font-bold text-[#F7F4ED]">
                  What We Offer
                </h3>
                <p className="mt-1 text-xs text-[#A6A6A6]">
                  Thoughtfully designed collections built for every celebration scale and budget.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {storeInfo.offerings.map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-2.5 rounded-md border border-[#34302A] bg-[#111111] px-3 py-2.5 text-xs font-medium text-[#F7F4ED]"
                    >
                      <CheckCircle2
                        className="mt-0.5 size-4 shrink-0 text-[#D4AF6A]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </BlurFade>
          </div>
        </div>
      </div>

      {/* Our Promise Pillars */}
      <div className="border-b border-[#34302A] bg-[#252525] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="font-heading text-2xl font-bold text-[#F7F4ED]">
              The Sabi Return Gifts Promise
            </h3>
            <p className="mt-1 text-sm text-[#DDD8CE]">
              Quality products, creative customisation, affordable pricing, and customer happiness.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {storeInfo.promisePillars.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-lg border border-[#34302A] bg-[#252525] p-5 shadow-xs"
              >
                <div className="flex size-10 items-center justify-center rounded-md bg-[#D4AF6A] text-[#111111]">
                  <CategoryIcon iconKey={pillar.iconKey} className="size-5" />
                </div>
                <h4 className="mt-3.5 font-heading text-lg font-bold text-[#F7F4ED]">
                  {pillar.title}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A6A6A6]">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Customer Reviews Marquee */}
      <div className="border-b border-[#34302A] bg-[#111111] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <Badge variant="gold">10,000+ Happy Customers</Badge>
              <h3 className="mt-2 font-heading text-2xl font-bold text-[#F7F4ED]">
                Trusted by Families &amp; Organisations Across India
              </h3>
            </div>
            <span className="text-xs font-medium text-[#A6A6A6]">
              Verified Celebration Orders Since June 2024
            </span>
          </div>
        </div>

        <div className="relative mt-8 overflow-hidden">
          <Marquee pauseOnHover className="[--duration:42s]">
            {testimonials.map((t) => (
              <figure
                key={t.id}
                className="w-80 shrink-0 rounded-lg border border-[#34302A] bg-[#252525] p-5 shadow-xs sm:w-96"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-[#EAB308]">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="size-3.5 fill-[#EAB308]" aria-hidden="true" />
                    ))}
                  </div>
                  <Quote className="size-4 text-[#D4AF6A]/40" aria-hidden="true" />
                </div>
                <blockquote className="mt-3 text-xs leading-relaxed text-[#DDD8CE] sm:text-sm">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-4 flex items-center gap-3 border-t border-[#34302A] pt-3">
                  {t.avatarUrl && (
                    <img
                      src={resolveMediaUrl(t.avatarUrl)}
                      alt={t.author}
                      className="size-9 shrink-0 rounded-full border border-[#34302A] object-cover"
                    />
                  )}
                  <div>
                    <div className="font-heading text-sm font-bold text-[#F7F4ED]">
                      {t.author} • {t.city}
                    </div>
                    <div className="text-[11px] font-medium text-[#A6A6A6]">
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
