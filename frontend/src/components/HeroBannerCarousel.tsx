import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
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

  const activeBanner = activeSlides[safeIndex];
  const hasAnyImage = Boolean(
    activeBanner?.desktopImageUrl ||
      activeBanner?.tabletImageUrl ||
      activeBanner?.mobileImageUrl
  );
  const showText = activeBanner?.showTextOverlay !== false;
  const isMemberSlide =
    activeBanner?.navigationTarget === "action:signin" ||
    Boolean(activeBanner?.title.toLowerCase().includes("5%"));

  const desktopSrc = activeBanner
    ? resolveMediaUrl(
        activeBanner.desktopImageUrl ||
          activeBanner.tabletImageUrl ||
          activeBanner.mobileImageUrl
      )
    : undefined;
  const tabletSrc = activeBanner
    ? resolveMediaUrl(
        activeBanner.tabletImageUrl ||
          activeBanner.desktopImageUrl ||
          activeBanner.mobileImageUrl
      )
    : undefined;
  const mobileSrc = activeBanner
    ? resolveMediaUrl(
        activeBanner.mobileImageUrl ||
          activeBanner.tabletImageUrl ||
          activeBanner.desktopImageUrl
      )
    : undefined;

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
        {activeBanner ? (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeBanner.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              {hasAnyImage ? (
                <div className="relative block w-full overflow-hidden">
                  {/* Render exact uploaded resolution edge-to-edge with zero letterboxing or cropping */}
                  <picture className="block w-full">
                    {mobileSrc && (
                      <source media="(max-width: 767px)" srcSet={mobileSrc} />
                    )}
                    {tabletSrc && (
                      <source
                        media="(min-width: 768px) and (max-width: 1023px)"
                        srcSet={tabletSrc}
                      />
                    )}
                    <img
                      src={desktopSrc || tabletSrc || mobileSrc}
                      alt={activeBanner.title}
                      decoding="async"
                      className="block h-auto w-full select-none"
                    />
                  </picture>

                  {showText ? (
                    <div className="absolute inset-0 flex items-center bg-[#593C3B]/55 px-6 py-5 sm:px-14 lg:px-16">
                      <div className="mx-auto w-full max-w-7xl">
                        <div className="max-w-xl">
                          {activeBanner.badgeText && (
                            <p className="text-[10px] font-semibold tracking-[0.18em] text-[#D9A69C] uppercase sm:text-[11px]">
                              {activeBanner.badgeText}
                            </p>
                          )}
                          <h1 className="mt-1.5 font-heading text-xl font-semibold leading-[1.15] text-[#FFF5F2] sm:mt-2 sm:text-4xl lg:text-[46px]">
                            {activeBanner.title}
                          </h1>
                          {activeBanner.subtitle && (
                            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#FFF5F2]/90 sm:mt-3 sm:line-clamp-none sm:text-sm">
                              {activeBanner.subtitle}
                            </p>
                          )}
                          <div className="mt-4 flex flex-wrap items-center gap-4 sm:mt-5">
                            <Button
                              size="sm"
                              className="bg-[#FFF5F2] text-[#593C3B] hover:bg-white sm:h-10 sm:px-6"
                              onClick={() =>
                                isMemberSlide
                                  ? onOpenSignIn()
                                  : onNavigateTarget(activeBanner.navigationTarget)
                              }
                            >
                              {activeBanner.ctaLabel || "Explore Collection"}
                              <ArrowRight className="size-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      data-no-choco="true"
                      onClick={() => onNavigateTarget(activeBanner.navigationTarget)}
                      className="absolute inset-0 cursor-pointer focus:outline-none"
                      aria-label={activeBanner.title}
                    >
                      {activeBanner.ctaLabel && (
                        <span className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-sm bg-[#593C3B] px-3.5 py-2 text-[11px] font-medium text-[#FFF5F2] shadow-sm sm:right-6 sm:bottom-6 sm:px-4 sm:text-xs">
                          {activeBanner.ctaLabel}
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
                      {activeBanner.badgeText || "Customised Return Gifts · Since 2024"}
                      <span className="h-px w-6 bg-[#D9A69C]" />
                    </motion.p>

                    <motion.h1
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.08 }}
                      className="mt-5 font-heading text-3xl font-medium leading-[1.12] tracking-tight text-[#332725] sm:text-5xl lg:text-[56px]"
                    >
                      {activeBanner.title}
                    </motion.h1>

                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.16 }}
                      className="mt-5 max-w-2xl text-sm leading-relaxed text-[#6F5A56] sm:text-base"
                    >
                      {activeBanner.subtitle ||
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
                        variant="outline"
                        className="border-[#593C3B]/80 bg-[#FFF5F2] px-7 font-semibold text-[#593C3B] hover:border-[#593C3B] hover:bg-[#FFF5F2] hover:text-[#593C3B]"
                        onClick={() =>
                          isMemberSlide
                            ? onOpenSignIn()
                            : onNavigateTarget(activeBanner.navigationTarget)
                        }
                      >
                        {activeBanner.ctaLabel ||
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
            </motion.div>
          </AnimatePresence>
        ) : null}

        {activeSlides.length > 1 && (
          <>
            <button
              type="button"
              data-no-choco="true"
              onClick={goPrev}
              aria-label="Previous slide"
              className="absolute top-1/2 left-3 z-20 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#DEC9C2] bg-white/90 text-[#332725] shadow-xs transition-colors hover:border-[#593C3B] hover:text-[#593C3B]"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              data-no-choco="true"
              onClick={goNext}
              aria-label="Next slide"
              className="absolute top-1/2 right-3 z-20 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#DEC9C2] bg-white/90 text-[#332725] shadow-xs transition-colors hover:border-[#593C3B] hover:text-[#593C3B]"
            >
              <ChevronRight className="size-4" />
            </button>

            <div className="absolute right-0 bottom-3 left-0 z-20 flex justify-center gap-2">
              {activeSlides.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  data-no-choco="true"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={cn(
                    "h-1.5 cursor-pointer rounded-full shadow-xs transition-all",
                    idx === safeIndex
                      ? "w-6 bg-[#593C3B]"
                      : "w-1.5 bg-[#FFFFFF]/80 ring-1 ring-[#593C3B]/25"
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
