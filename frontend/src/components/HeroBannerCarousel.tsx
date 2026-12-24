import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import type { Banner, Product } from "@/types/catalog";
import { Button } from "@/components/ui/button";
import { cn, resolveMediaUrl } from "@/lib/utils";

interface HeroBannerCarouselProps {
  banners: Banner[];
  signatureProduct?: Product;
  memberDiscountPercent?: number;
  onNavigateTarget: (target: string) => void;
  onOpenSignIn: () => void;
}

export function HeroBannerCarousel({
  banners,
  memberDiscountPercent = 5,
  onNavigateTarget,
  onOpenSignIn,
}: HeroBannerCarouselProps) {
  const activeSlides = banners.length > 0 ? banners : [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (activeSlides.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [activeSlides.length, paused]);

  const safeIndex = activeSlides.length > 0 ? currentIndex % activeSlides.length : 0;
  const goPrev = () =>
    setCurrentIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  const goNext = () =>
    setCurrentIndex((prev) => (prev + 1) % activeSlides.length);

  return (
    <section
      id="top"
      className="w-full border-b border-[#EBDCD7] bg-[#FFF5F2]"
      aria-label="Featured return gift banners"
    >
      <div
        className="relative w-full overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {activeSlides.length > 0 ? (
          <div
            className="flex w-full items-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(-${safeIndex * 100}%)` }}
          >
            {activeSlides.map((banner) => {
              const hasAnyImage = Boolean(
                banner.desktopImageUrl || banner.tabletImageUrl || banner.mobileImageUrl
              );
              const showText = banner.showTextOverlay !== false;
              const isMemberSlide =
                banner.navigationTarget === "action:signin" ||
                banner.title.toLowerCase().includes("5%");

              return (
                <div key={banner.id} className="w-full shrink-0">
                  {hasAnyImage ? (
                    <div className="relative flex w-full items-center justify-center overflow-hidden bg-[#F9ECE8]">
                      <img
                        src={resolveMediaUrl(
                          banner.desktopImageUrl ||
                            banner.tabletImageUrl ||
                            banner.mobileImageUrl
                        )}
                        alt={banner.title}
                        className="mx-auto hidden h-auto max-h-[620px] w-full object-contain lg:block"
                      />
                      <img
                        src={resolveMediaUrl(
                          banner.tabletImageUrl ||
                            banner.desktopImageUrl ||
                            banner.mobileImageUrl
                        )}
                        alt={banner.title}
                        className="mx-auto hidden h-auto max-h-[500px] w-full object-contain md:block lg:hidden"
                      />
                      <img
                        src={resolveMediaUrl(
                          banner.mobileImageUrl ||
                            banner.tabletImageUrl ||
                            banner.desktopImageUrl
                        )}
                        alt={banner.title}
                        className="mx-auto block h-auto max-h-[420px] w-full object-contain md:hidden"
                      />

                      {showText ? (
                        <div className="absolute inset-0 flex items-center bg-[#593C3B]/55 px-8 py-6 sm:px-14 lg:px-16">
                          <div className="mx-auto w-full max-w-7xl">
                            <div className="max-w-xl">
                              {banner.badgeText && (
                                <p className="text-[11px] font-semibold tracking-[0.18em] text-[#D9A69C] uppercase">
                                  {banner.badgeText}
                                </p>
                              )}
                              <h1 className="mt-2 font-heading text-2xl font-semibold leading-[1.15] text-[#FFF5F2] sm:text-4xl lg:text-[46px]">
                                {banner.title}
                              </h1>
                              {banner.subtitle && (
                                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#FFF5F2]/90 sm:line-clamp-none sm:text-sm">
                                  {banner.subtitle}
                                </p>
                              )}
                              <div className="mt-5 flex flex-wrap items-center gap-4">
                                <Button
                                  size="sm"
                                  className="bg-[#FFF5F2] text-[#593C3B] hover:bg-white sm:h-10 sm:px-6"
                                  onClick={() =>
                                    isMemberSlide
                                      ? onOpenSignIn()
                                      : onNavigateTarget(banner.navigationTarget)
                                  }
                                >
                                  {banner.ctaLabel || "Explore Collection"}
                                  <ArrowRight className="size-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNavigateTarget(banner.navigationTarget)}
                          className="absolute inset-0 cursor-pointer focus:outline-none"
                          aria-label={banner.title}
                        >
                          {banner.ctaLabel && (
                            <span className="absolute right-6 bottom-6 inline-flex items-center gap-1.5 rounded-sm bg-[#593C3B] px-4 py-2 text-xs font-medium text-[#FFF5F2] shadow-sm">
                              {banner.ctaLabel}
                              <ArrowRight className="size-3.5" />
                            </span>
                          )}
                        </button>
                      )}
                    </div>
                  ) : (
                    /* Clean Centered Editorial Typographic Hero (No Raw Product Card) */
                    <div className="bg-[#FFF5F2]">
                      <div className="mx-auto flex max-w-4xl flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-22 lg:py-26">
                        <motion.p
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.45 }}
                          className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] text-[#593C3B] uppercase"
                        >
                          <span className="h-px w-6 bg-[#D9A69C]" />
                          {banner.badgeText || "Customised Return Gifts · Since 2024"}
                          <span className="h-px w-6 bg-[#D9A69C]" />
                        </motion.p>

                        <motion.h1
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.5, delay: 0.08 }}
                          className="mt-5 font-heading text-3xl font-medium leading-[1.12] tracking-tight text-[#332725] sm:text-5xl lg:text-[56px]"
                        >
                          {banner.title}
                        </motion.h1>

                        <motion.p
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.5, delay: 0.16 }}
                          className="mt-5 max-w-2xl text-sm leading-relaxed text-[#6F5A56] sm:text-base"
                        >
                          {banner.subtitle ||
                            "Thoughtfully personalised photocover chocolates, traditional tamboolam favours, and curated celebration boxes crafted to order and delivered across India."}
                        </motion.p>

                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.5, delay: 0.24 }}
                          className="mt-8 flex flex-wrap items-center justify-center gap-5"
                        >
                          <Button
                            size="lg"
                            className="px-7"
                            onClick={() =>
                              isMemberSlide
                                ? onOpenSignIn()
                                : onNavigateTarget(banner.navigationTarget)
                            }
                          >
                            {banner.ctaLabel ||
                              (isMemberSlide
                                ? `Sign In & Save ${memberDiscountPercent}%`
                                : "Explore Categories")}
                            <ArrowRight className="size-4" />
                          </Button>

                          <button
                            type="button"
                            onClick={() => onNavigateTarget("#choco-photocover")}
                            className="cursor-pointer border-b border-[#593C3B] pb-0.5 text-sm font-medium text-[#593C3B] transition-opacity hover:opacity-75"
                          >
                            View Photocover Chocolates
                          </button>
                        </motion.div>

                        {/* Quiet Ruled Trust Metrics */}
                        <div className="mt-12 grid w-full max-w-2xl grid-cols-3 gap-4 border-t border-[#DEC9C2] pt-6">
                          <div>
                            <div className="font-heading text-xl font-medium text-[#593C3B] sm:text-2xl">
                              10,000+
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#6F5A56]">
                              Happy Customers
                            </div>
                          </div>
                          <div className="border-x border-[#EBDCD7] px-2">
                            <div className="font-heading text-xl font-medium text-[#593C3B] sm:text-2xl">
                              2–4 Days
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#6F5A56]">
                              Pan-India Dispatch
                            </div>
                          </div>
                          <div>
                            <div className="font-heading text-xl font-medium text-[#593C3B] sm:text-2xl">
                              {memberDiscountPercent}% Off
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#6F5A56]">
                              Member Pricing
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : null}

        {activeSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="absolute top-1/2 left-3 z-20 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#DEC9C2] bg-white/90 text-[#332725] shadow-xs transition-colors hover:border-[#593C3B] hover:text-[#593C3B]"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="absolute top-1/2 right-3 z-20 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#DEC9C2] bg-white/90 text-[#332725] shadow-xs transition-colors hover:border-[#593C3B] hover:text-[#593C3B]"
            >
              <ChevronRight className="size-4" />
            </button>

            <div className="flex justify-center gap-2 py-3 lg:absolute lg:right-0 lg:bottom-3 lg:left-0 lg:py-0">
              {activeSlides.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={cn(
                    "h-1.5 cursor-pointer rounded-full transition-all",
                    idx === safeIndex ? "w-6 bg-[#593C3B]" : "w-1.5 bg-[#D9A69C]"
                  )}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
