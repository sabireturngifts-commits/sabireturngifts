import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { Banner, Product } from "@/types/catalog";
import { ProductVisual } from "@/components/ProductVisual";
import { Button } from "@/components/ui/button";
import { cn, formatINR, getMemberPrice, resolveMediaUrl } from "@/lib/utils";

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
    }, 2800);
    return () => clearInterval(timer);
  }, [activeSlides.length, paused]);

  const safeIndex = activeSlides.length > 0 ? currentIndex % activeSlides.length : 0;

  const goPrev = () => {
    if (activeSlides.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  };

  const goNext = () => {
    if (activeSlides.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
  };

  return (
    <section
      id="top"
      className="w-full border-b border-[#34302A] bg-[#111111]"
      aria-label="Featured return gift banners"
    >
      <div
        className="relative w-full overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {activeSlides.length > 0 && (
          <div
            className="flex w-full items-start transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(-${safeIndex * 100}%)` }}
          >
            {activeSlides.map((banner, idx) => {
              const isCurrent = idx === safeIndex;
              const hasAnyImage = Boolean(
                banner.desktopImageUrl || banner.tabletImageUrl || banner.mobileImageUrl
              );
              const showText = banner.showTextOverlay !== false;
              const isMemberSlide =
                banner.navigationTarget === "action:signin" ||
                banner.title.toLowerCase().includes("5%");

              return (
                <div
                  key={banner.id}
                  className={cn(
                    "w-full shrink-0",
                    !isCurrent && "overflow-hidden"
                  )}
                >
                  {hasAnyImage ? (
                    <div className="relative w-full overflow-hidden bg-[#14120F]">
                      {/* Responsive Uploaded Background Images matching exact crop aspect ratios */}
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
                        /* Clean Scrim + Visible Headline, Subtitle, Badge & CTA Over Image */
                        <div className="absolute inset-0 flex items-center bg-gradient-to-r from-[#0B0B0B]/88 via-[#1A1610]/68 to-[#0B0B0B]/25 px-10 py-6 sm:px-14 lg:px-16">
                          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-6 md:grid-cols-12">
                            <div className="md:col-span-9">
                              {banner.badgeText && (
                                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF6A] px-3 py-0.5 text-[10px] font-bold tracking-wider text-[#111111] uppercase sm:text-xs">
                                  <Sparkles className="size-3" aria-hidden="true" />
                                  <span>{banner.badgeText}</span>
                                </div>
                              )}
                              <h1 className="mt-2 font-heading text-xl font-bold leading-tight text-[#F7F4ED] drop-shadow-sm sm:text-3xl lg:text-[42px]">
                                {banner.title}
                              </h1>
                              {banner.subtitle && (
                                <p className="mt-1.5 line-clamp-2 max-w-2xl text-xs leading-relaxed text-[#E3DFD6] sm:line-clamp-none sm:text-sm">
                                  {banner.subtitle}
                                </p>
                              )}
                              <div className="mt-4 flex flex-wrap items-center gap-3">
                                <Button
                                  variant="gold"
                                  size="sm"
                                  className="shadow-md sm:h-10 sm:px-6"
                                  onClick={() =>
                                    isMemberSlide
                                      ? onOpenSignIn()
                                      : onNavigateTarget(banner.navigationTarget)
                                  }
                                >
                                  {banner.ctaLabel || "Explore Offer"}
                                  <ArrowRight className="size-4" />
                                </Button>
                              </div>
                            </div>

                            {isMemberSlide && (
                              <div className="hidden justify-center md:col-span-3 md:flex">
                                <div className="flex size-28 flex-col items-center justify-center rounded-full border-4 border-[#E6C98E]/60 bg-gradient-to-br from-[#E6C98E] to-[#B9924A] text-[#111111] shadow-xl lg:size-32">
                                  <span className="font-heading text-3xl font-extrabold leading-none lg:text-4xl">
                                    {memberDiscountPercent}%
                                  </span>
                                  <span className="mt-1 text-[10px] font-bold tracking-widest uppercase">
                                    Member Off
                                  </span>
                                </div>
                              </div>
                            )}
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
                            <span className="absolute right-4 bottom-8 inline-flex items-center gap-1.5 rounded-md bg-[#1A1814]/95 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md">
                              {banner.ctaLabel}
                              <ArrowRight className="size-3.5" />
                            </span>
                          )}
                        </button>
                      )}
                    </div>
                  ) : isMemberSlide ? (
                    <div className="relative w-full border-y border-[#D4AF6A]/20 bg-gradient-to-r from-[#141310] via-[#221D15] to-[#12110E] py-8 text-[#F7F4ED] sm:py-11">
                      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 px-5 sm:px-10 md:grid-cols-12">
                        <div className="text-center md:col-span-9 md:text-left">
                          <div className="text-[11px] font-semibold tracking-[0.18em] text-[#D4AF6A] uppercase">
                            {banner.badgeText || "FOR SIGNED-IN CUSTOMERS"}
                          </div>
                          <h1 className="mt-2 font-heading text-2xl font-bold text-[#F7F4ED] sm:text-4xl">
                            {banner.title}
                          </h1>
                          <div className="mt-2.5 inline-flex items-center gap-2 rounded-full bg-[#D4AF6A] px-3 py-1 text-[11px] font-bold text-[#111111] sm:text-xs">
                            <Sparkles className="size-3.5" aria-hidden="true" />
                            <span>
                              Extra {memberDiscountPercent}% Member Savings on Every Order
                            </span>
                          </div>
                          <div className="mt-4 hidden flex-wrap items-center gap-4 text-xs text-[#DDD8CE] sm:flex">
                            <span className="inline-flex items-center gap-1.5">
                              <span className="inline-flex size-5 items-center justify-center rounded-full bg-[#D4AF6A] text-[11px] font-bold text-[#111111]">
                                1
                              </span>
                              Sign in with your account
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="inline-flex size-5 items-center justify-center rounded-full bg-[#D4AF6A] text-[11px] font-bold text-[#111111]">
                                2
                              </span>
                              Add return gifts to cart
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="inline-flex size-5 items-center justify-center rounded-full bg-[#D4AF6A] text-[11px] font-bold text-[#111111]">
                                3
                              </span>
                              {memberDiscountPercent}% off automatically in cart
                            </span>
                          </div>
                          <div className="mt-5 flex justify-center md:justify-start">
                            <Button
                              variant="gold"
                              size="sm"
                              onClick={onOpenSignIn}
                              className="sm:h-10 sm:px-6"
                            >
                              {banner.ctaLabel || `Sign in & Save ${memberDiscountPercent}%`}
                              <ArrowRight className="size-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="hidden justify-center md:col-span-3 md:flex">
                          <div className="flex size-32 flex-col items-center justify-center rounded-full border-4 border-[#E6C98E]/50 bg-gradient-to-br from-[#E6C98E] to-[#B9924A] text-[#111111] shadow-xl">
                            <span className="font-heading text-4xl font-extrabold leading-none">
                              {memberDiscountPercent}%
                            </span>
                            <span className="mt-1 text-[10px] font-bold tracking-widest uppercase">
                              Member Off
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={cn(
                        "w-full py-8 sm:py-10",
                        idx % 2 === 1 ? "bg-[#252525]" : "bg-[#111111]"
                      )}
                    >
                      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 px-5 sm:px-10 md:grid-cols-12">
                        <div className="md:col-span-7 lg:col-span-8">
                          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF6A]/20 bg-[#252525] px-3 py-1 text-[11px] font-semibold text-[#F7F4ED]">
                            <Sparkles className="size-3.5 text-[#D4AF6A]" aria-hidden="true" />
                            <span>{banner.badgeText || "Sabi Return Gifts Special"}</span>
                          </div>

                          <h2 className="mt-3 font-heading text-2xl font-bold leading-tight text-[#F7F4ED] sm:text-3xl lg:text-4xl">
                            {banner.title}
                          </h2>

                          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#DDD8CE] sm:text-sm">
                            {banner.subtitle}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center gap-3">
                            <Button
                              size="sm"
                              className="sm:h-10 sm:px-6"
                              onClick={() => onNavigateTarget(banner.navigationTarget)}
                            >
                              {banner.ctaLabel || "Explore Collection"}
                              <ArrowRight className="size-4" />
                            </Button>
                            <span className="rounded-md border border-[#D4AF6A]/40 bg-[#D4AF6A]/15 px-2.5 py-1 text-[11px] font-semibold text-[#E6C98E]">
                              Member Price from{" "}
                              {formatINR(
                                getMemberPrice(signatureProduct.price, memberDiscountPercent)
                              )}
                            </span>
                          </div>
                        </div>

                        <div className="hidden md:col-span-5 md:block lg:col-span-4">
                          <div className="rounded-lg border border-[#34302A] bg-[#252525] p-3 shadow-sm">
                            <ProductVisual
                              visualType={
                                idx === 2
                                  ? "tamboolam-set"
                                  : idx === 3
                                    ? "gift-hamper"
                                    : "photocover-chocolate"
                              }
                              customTitle="Sabi Return Gifts"
                              customSubtitle="Customised Edition"
                              className="border-0 bg-[#111111] p-2"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous offer banner"
              className="absolute top-1/2 left-2.5 z-20 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#34302A] bg-[#181818]/95 text-[#F7F4ED] shadow-sm transition-colors hover:bg-[#D4AF6A] hover:text-[#111111] sm:left-4 sm:size-9"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next offer banner"
              className="absolute top-1/2 right-2.5 z-20 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#34302A] bg-[#181818]/95 text-[#F7F4ED] shadow-sm transition-colors hover:bg-[#D4AF6A] hover:text-[#111111] sm:right-4 sm:size-9"
            >
              <ChevronRight className="size-4" />
            </button>

            <div className="absolute bottom-2.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/30 px-2.5 py-1 backdrop-blur-xs">
              {activeSlides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`View banner ${idx + 1}: ${slide.title}`}
                  className={cn(
                    "h-1.5 rounded-full transition-all sm:h-2",
                    idx === safeIndex ? "w-5 bg-[#D4AF6A]" : "w-1.5 bg-[#F7F4ED]/35"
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
