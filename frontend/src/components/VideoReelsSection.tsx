import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MessageCircle,
  Play,
  Video,
} from "lucide-react";
import { motion } from "motion/react";
import type { Product, VideoReel } from "@/types/catalog";
import { ProductVisual } from "@/components/ProductVisual";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn, resolveMediaUrl } from "@/lib/utils";

interface VideoReelsSectionProps {
  videos: VideoReel[];
  products: Product[];
  onOpenProduct: (slug: string) => void;
  onSelectCategory: (slug: string) => void;
  onOpenWhatsApp: (title: string) => void;
}

export function VideoReelsSection({
  videos,
  products,
  onOpenProduct,
  onSelectCategory,
  onOpenWhatsApp,
}: VideoReelsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [popupReel, setPopupReel] = useState<VideoReel | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (videos.length <= 1 || paused || popupReel) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % videos.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [videos.length, paused, popupReel]);

  if (videos.length === 0) return null;

  const safeIdx = activeIndex % videos.length;
  const activeReel = videos[safeIdx];

  const getVisualForReel = (reel: VideoReel): Product["visualType"] => {
    const matched = products.find((p) => p.slug === reel.linkedProductSlug);
    return matched?.visualType ?? "photocover-chocolate";
  };

  const handleViewGift = (reel: VideoReel) => {
    setPopupReel(null);
    if (reel.linkedProductSlug) {
      onOpenProduct(reel.linkedProductSlug);
      return;
    }
    if (reel.linkedCategorySlug) {
      onSelectCategory(reel.linkedCategorySlug);
      return;
    }
    if (reel.instagramUrl) {
      window.open(reel.instagramUrl, "_blank", "noopener,noreferrer");
    }
  };

  const getWrappedOffset = (idx: number) => {
    const total = videos.length;
    let diff = idx - safeIdx;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const xStep = isMobile ? 102 : 168;

  return (
    <section
      id="videos"
      className="overflow-hidden border-b border-[#E3E6DC] bg-[#F8F7F0] py-14 sm:py-20"
      aria-labelledby="videos-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#D6DCCF] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#064E3B]">
              Studio Dispatch
            </p>
            <h2
              id="videos-heading"
              className="mt-1.5 font-heading text-2xl font-medium tracking-tight text-[#202820] sm:text-3xl"
            >
              See Our Return Gifts in Motion
            </h2>
            <p className="mt-1 text-xs text-[#5B655B] sm:text-sm">
              Real products filmed inside our studio before dispatch across Tamil
              Nadu &amp; India.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-fit rounded-sm border-[#064E3B] text-[#064E3B] hover:bg-[#064E3B] hover:text-[#F8F7F0]"
            onClick={() => onOpenWhatsApp("Custom Video Reel Inquiry")}
          >
            <Video className="size-3.5" />
            Request Live Video Demo
          </Button>
        </div>

        {/* Circular Story Thumbnails Strip */}
        <div className="mt-7 flex items-center justify-start gap-4 overflow-x-auto pb-2 sm:justify-center">
          {videos.map((reel, idx) => {
            const isSelected = idx === safeIdx;
            return (
              <button
                key={reel.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="flex w-18 shrink-0 cursor-pointer flex-col items-center gap-1.5 text-center focus:outline-none sm:w-20"
              >
                <div
                  className={cn(
                    "size-13 overflow-hidden rounded-full border p-0.5 transition-all sm:size-14",
                    isSelected
                      ? "scale-105 border-[#064E3B] ring-2 ring-[#B6C9A8]"
                      : "border-[#D6DCCF] opacity-80 hover:opacity-100"
                  )}
                >
                  {reel.thumbnailUrl ? (
                    <img
                      src={resolveMediaUrl(reel.thumbnailUrl)}
                      alt={reel.title}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-[#EFF3EA]">
                      <ProductVisual
                        visualType={getVisualForReel(reel)}
                        className="aspect-square border-0 p-1"
                      />
                    </div>
                  )}
                </div>
                <span
                  className={cn(
                    "line-clamp-1 w-full text-[11px]",
                    isSelected
                      ? "font-semibold text-[#064E3B]"
                      : "font-medium text-[#5B655B]"
                  )}
                >
                  {reel.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Flowing Smooth Overlapping 5-Card Carousel */}
        <div
          className="relative mt-6 flex h-[320px] items-center justify-center sm:h-[395px]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <button
            type="button"
            onClick={() =>
              setActiveIndex((prev) => (prev - 1 + videos.length) % videos.length)
            }
            aria-label="Previous video"
            className="absolute left-1 z-40 flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#D6DCCF] bg-[#FFFFFF] text-[#202820] shadow-xs transition-colors hover:border-[#064E3B] hover:bg-[#064E3B] hover:text-[#F8F7F0] sm:left-8 sm:size-10"
          >
            <ChevronLeft className="size-4" />
          </button>

          <div className="relative flex h-full w-full items-center justify-center">
            {videos.map((reel, idx) => {
              const offset = getWrappedOffset(idx);
              const abs = Math.abs(offset);
              const isVisible = isMobile ? abs <= 1 : abs <= 2;
              const isCenter = offset === 0;
              const scale = abs === 0 ? 1 : abs === 1 ? 0.86 : 0.74;
              const zIndex = abs === 0 ? 30 : abs === 1 ? 20 : 10;

              return (
                <motion.div
                  key={reel.id}
                  initial={false}
                  animate={{
                    x: offset * xStep,
                    scale,
                    opacity: isVisible ? 1 : 0,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 230,
                    damping: 26,
                  }}
                  style={{ zIndex }}
                  onClick={() => {
                    if (!isVisible) return;
                    if (isCenter) {
                      setPopupReel(reel);
                    } else {
                      setActiveIndex(idx);
                    }
                  }}
                  className={cn(
                    "absolute h-[290px] w-[180px] cursor-pointer overflow-hidden rounded-md border bg-[#064E3B] shadow-md sm:h-[370px] sm:w-[228px]",
                    isCenter ? "border-[#064E3B]" : "border-[#D6DCCF]",
                    !isVisible && "pointer-events-none"
                  )}
                >
                  {reel.thumbnailUrl ? (
                    <img
                      src={resolveMediaUrl(reel.thumbnailUrl)}
                      alt={reel.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[#EFF3EA] p-4">
                      <div className="w-full overflow-hidden rounded-sm border border-[#D6DCCF] bg-[#FFFFFF] p-2">
                        <ProductVisual
                          visualType={getVisualForReel(reel)}
                          className="aspect-[4/3] border-0"
                        />
                      </div>
                    </div>
                  )}

                  <div
                    className={cn(
                      "absolute inset-0 transition-colors duration-300",
                      isCenter
                        ? "bg-gradient-to-t from-[#202820]/75 via-transparent to-transparent"
                        : "bg-[#202820]/35"
                    )}
                  />

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isCenter) {
                        setActiveIndex(idx);
                      } else {
                        setPopupReel(reel);
                      }
                    }}
                    aria-label={`Play ${reel.title}`}
                    className={cn(
                      "absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#FFFFFF] text-[#064E3B] shadow-md transition-transform hover:scale-105",
                      isCenter ? "size-12" : "size-10"
                    )}
                  >
                    <Play
                      className={cn(
                        "ml-0.5 fill-[#064E3B]",
                        isCenter ? "size-5" : "size-4"
                      )}
                    />
                  </button>

                  {isCenter && (
                    <div className="absolute top-3 right-3 left-3 h-0.5 overflow-hidden bg-white/35">
                      <div className="h-full w-2/3 bg-white" />
                    </div>
                  )}

                  <div className="absolute right-3 bottom-3.5 left-3 text-center text-white">
                    <div className="line-clamp-1 font-heading text-xs font-medium sm:text-sm">
                      {reel.title}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev + 1) % videos.length)}
            aria-label="Next video"
            className="absolute right-1 z-40 flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#D6DCCF] bg-[#FFFFFF] text-[#202820] shadow-xs transition-colors hover:border-[#064E3B] hover:bg-[#064E3B] hover:text-[#F8F7F0] sm:right-8 sm:size-10"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        {/* Active Reel Action Row */}
        {activeReel && (
          <div className="mt-6 flex flex-col items-center justify-center gap-3 border-t border-[#E3E6DC] pt-6 text-center sm:flex-row sm:text-left">
            <div>
              <div className="font-heading text-base font-medium text-[#202820]">
                {activeReel.title}
              </div>
              <p className="text-xs text-[#5B655B]">{activeReel.subtitle}</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:ml-4">
              <Button
                size="sm"
                className="rounded-sm"
                onClick={() => setPopupReel(activeReel)}
              >
                <Play className="size-3.5" />
                Watch Reel
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="rounded-sm border-[#D6DCCF]"
                onClick={() => handleViewGift(activeReel)}
              >
                View Gift
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="rounded-sm border-[#064E3B]/30 text-[#064E3B] hover:bg-[#EFF3EA]"
                onClick={() => onOpenWhatsApp(activeReel.title)}
              >
                <MessageCircle className="size-3.5" />
                WhatsApp
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Popup Video Player Modal */}
      <Dialog
        open={Boolean(popupReel)}
        onOpenChange={(open) => !open && setPopupReel(null)}
      >
        <DialogContent className="max-w-md border-[#D6DCCF] bg-[#FFFFFF] p-4 sm:p-5">
          {popupReel && (
            <div>
              <DialogTitle className="pr-6 font-heading text-lg font-medium text-[#202820]">
                {popupReel.title}
              </DialogTitle>
              <DialogDescription className="mt-0.5 text-xs text-[#5B655B]">
                {popupReel.subtitle}
              </DialogDescription>

              <div className="mt-3 aspect-[9/14] max-h-[62vh] w-full overflow-hidden rounded-sm border border-[#E3E6DC] bg-[#202820]">
                {popupReel.videoUrl ? (
                  <video
                    src={resolveMediaUrl(popupReel.videoUrl)}
                    poster={resolveMediaUrl(popupReel.thumbnailUrl)}
                    controls
                    autoPlay
                    playsInline
                    className="h-full w-full object-contain"
                  />
                ) : popupReel.thumbnailUrl ? (
                  <img
                    src={resolveMediaUrl(popupReel.thumbnailUrl)}
                    alt={popupReel.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-4 bg-[#EFF3EA] p-6 text-center text-[#202820]">
                    <div className="w-56 rounded-sm border border-[#D6DCCF] bg-[#FFFFFF] p-3">
                      <ProductVisual
                        visualType={getVisualForReel(popupReel)}
                        className="aspect-[4/3] border-0"
                      />
                    </div>
                    <p className="text-xs text-[#5B655B]">
                      Upload an MP4/WEBM studio reel in Admin Dashboard &rarr;
                      Video Reels to play directly here.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  className="flex-1 rounded-sm"
                  onClick={() => handleViewGift(popupReel)}
                >
                  View this gift
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 rounded-sm border-[#064E3B]/30 text-[#064E3B] hover:bg-[#EFF3EA]"
                  onClick={() => {
                    const title = popupReel.title;
                    setPopupReel(null);
                    onOpenWhatsApp(title);
                  }}
                >
                  <MessageCircle className="size-3.5" />
                  WhatsApp
                </Button>
                {popupReel.instagramUrl && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-sm"
                    onClick={() =>
                      window.open(
                        popupReel.instagramUrl,
                        "_blank",
                        "noopener,noreferrer"
                      )
                    }
                  >
                    <ExternalLink className="size-3.5" />
                    Instagram
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
