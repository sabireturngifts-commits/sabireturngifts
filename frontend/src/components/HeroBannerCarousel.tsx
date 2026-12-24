import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner, Product } from "@/types/catalog";
import { ProductVisual } from "@/components/ProductVisual";
import { Button } from "@/components/ui/button";
import { cn, formatINR, resolveMediaUrl } from "@/lib/utils";

interface HeroBannerCarouselProps {
  banners: Banner[];
  signatureProduct: Product;
  memberDiscountPercent?: number;
  onNavigateTarget: (target: string) => void;
  onOpenSignIn: () => void;
}

export function HeroBannerCarousel({
  banners,
  signatureProduct,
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
    }, 4200);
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
      className="w-full border-b border-[#E3E6DC] bg-[#F8F7F0]"
      aria-label="Featured return gift banners"
    >
      <div
        className="relative w-full overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {activeSlides.length > 0 ? (
          <div
            className="flex w-full items-stretch transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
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
                    <div className="relative w-full overflow-hidden bg-[#EFF3EA]">
                      <img
                        src={resolveMediaUrl(
                          banner.desktopImageUrl ||
                            banner.tabletImageUrl ||
                            banner.mobileImageUrl
                        )}
                        alt={banner.title}
                        className="hidden aspect-[3/1] w-full object-cover lg:block"
                      />
                      <img
                        src={resolveMediaUrl(
                          banner.tabletImageUrl ||
                            banner.desktopImageUrl ||
                            banner.mobileImageUrl
                        )}
                        alt={banner.title}
                        className="hidden aspect-[1024/440] w-full object-cover md:block lg:hidden"
                      />
                      <img
                        src={resolveMediaUrl(
                          banner.mobileImageUrl ||
                            banner.tabletImageUrl ||
                            banner.desktopImageUrl
                        )}
                        alt={banner.title}
                        className="block aspect-[5/4] w-full object-cover md:hidden"
                      />

                      {showText ? (
                        <div className="absolute inset-0 flex items-center bg-[#064E3B]/55 px-8 py-6 sm:px-14 lg:px-16">
                          <div className="mx-auto w-full max-w-7xl">
                            <div className="max-w-xl">
                              {banner.badgeText && (
                                <p className="text-[11px] font-semibold tracking-[0.18em] text-[#B6C9A8] uppercase">
                                  {banner.badgeText}
                                </p>
                              )}
                              <h1 className="mt-2 font-heading text-2xl font-semibold leading-[1.15] text-[#F8F7F0] sm:text-4xl lg:text-[46px]">
                                {banner.title}
                              </h1>
                              {banner.subtitle && (
                                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#F8F7F0]/90 sm:line-clamp-none sm:text-sm">
                                  {banner.subtitle}
                                </p>
                              )}
                              <div className="mt-5 flex flex-wrap items-center gap-4">
                                <Button
                                  size="sm"
                                  className="bg-[#F8F7F0] text-[#064E3B] hover:bg-white sm:h-10 sm:px-6"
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
                            <span className="absolute right-6 bottom-6 inline-flex items-center gap-1.5 rounded-sm bg-[#064E3B] px-4 py-2 text-xs font-medium text-[#F8F7F0] shadow-sm">
                              {banner.ctaLabel}
                              <ArrowRight className="size-3.5" />
                            </span>
                          )}
                        </button>
                      )}
                    </div>
                  ) : (
                    /* Authentic Asymmetric Editorial Split Hero (No Generic Banner Template) */
                    <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
                      <div className="lg:col-span-7">
                        <p className="text-[11px] font-semibold tracking-[0.2em] text-[#064E3B] uppercase">
                          {banner.badgeText || "Est. June 2024 • Pan-India Delivery"}
                        </p>
                        <h1 className="mt-3 font-heading text-3xl font-semibold leading-[1.1] text-[#202820] sm:text-5xl lg:text-[54px]">
                          {banner.title}
                        </h1>
                        <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#5B655B] sm:text-base">
                          {banner.subtitle ||
                            "Thoughtfully customised photocover chocolates, traditional tamboolam favours, and curated celebration boxes crafted to order."}
                        </p>

                        <div className="mt-7 flex flex-wrap items-center gap-5">
                          <Button
                            size="lg"
                            onClick={() =>
                              isMemberSlide
                                ? onOpenSignIn()
                                : onNavigateTarget(banner.navigationTarget)
                            }
                          >
                            {banner.ctaLabel ||
                              (isMemberSlide
                                ? `Sign In & Save ${memberDiscountPercent}%`
                                : "Explore Collection")}
                            <ArrowRight className="size-4" />
                          </Button>

                          <button
                            type="button"
                            onClick={() => onNavigateTarget("#choco-photocover")}
                            className="cursor-pointer border-b border-[#064E3B] pb-0.5 text-sm font-medium text-[#064E3B] transition-colors hover:text-[#04392B]"
                          >
                            View Photocover Chocolates
                          </button>
                        </div>

                        {/* Quiet Ruled Trust Metrics */}
                        <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-[#D6DCCF] pt-5">
                          <div>
                            <div className="font-heading text-xl font-semibold text-[#064E3B] sm:text-2xl">
                              10,000+
                            </div>
                            <div className="text-[11px] text-[#5B655B]">Happy Customers</div>
                          </div>
                          <div>
                            <div className="font-heading text-xl font-semibold text-[#064E3B] sm:text-2xl">
                              2–4 Days
                            </div>
                            <div className="text-[11px] text-[#5B655B]">Pan-India Dispatch</div>
                          </div>
                          <div>
                            <div className="font-heading text-xl font-semibold text-[#064E3B] sm:text-2xl">
                              {memberDiscountPercent}% Off
                            </div>
                            <div className="text-[11px] text-[#5B655B]">Member Pricing</div>
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-5">
                        <div className="bg-[#EFF3EA] p-4 sm:p-5">
                          <ProductVisual
                            visualType={signatureProduct?.visualType ?? "photocover-chocolate"}
                            imageUrl={signatureProduct?.imageUrl}
                            alt={signatureProduct?.name ?? "Featured Return Gift"}
                            className="aspect-[4/3] rounded-none border-0 bg-white"
                          />
                          {signatureProduct && (
                            <div className="mt-3 flex items-baseline justify-between gap-2 text-xs">
                              <span className="truncate font-heading text-sm font-medium text-[#202820]">
                                {signatureProduct.name}
                              </span>
                              <span className="shrink-0 font-semibold text-[#064E3B]">
                                {formatINR(signatureProduct.price)}
                              </span>
                            </div>
                          )}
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
              className="absolute top-1/2 left-3 z-20 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#D6DCCF] bg-white/90 text-[#202820] shadow-xs transition-colors hover:border-[#064E3B] hover:text-[#064E3B]"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="absolute top-1/2 right-3 z-20 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#D6DCCF] bg-white/90 text-[#202820] shadow-xs transition-colors hover:border-[#064E3B] hover:text-[#064E3B]"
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
                    idx === safeIndex ? "w-6 bg-[#064E3B]" : "w-1.5 bg-[#B6C9A8]"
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
