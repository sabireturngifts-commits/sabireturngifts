import { useEffect, useState } from "react";
import type { Product } from "@/types/catalog";
import { cn, resolveMediaUrl } from "@/lib/utils";

interface ProductVisualProps {
  visualType?: Product["visualType"];
  imageUrl?: string;
  secondaryImageUrl?: string;
  images?: string[];
  alt?: string;
  className?: string;
  customTitle?: string;
  customSubtitle?: string;
  forceMobileCycle?: boolean;
}

export function ProductVisual({
  imageUrl,
  secondaryImageUrl,
  images,
  alt = "Product image",
  className,
  forceMobileCycle = false,
}: ProductVisualProps) {
  const galleryImages = Array.from(
    new Set(
      [imageUrl, ...(images ?? []), secondaryImageUrl]
        .map((url) => resolveMediaUrl(url))
        .filter((url): url is string => Boolean(url))
    )
  );
  const resolvedPrimary = galleryImages[0];
  const resolvedHover =
    resolveMediaUrl(secondaryImageUrl) ??
    (galleryImages.length > 1 ? galleryImages[1] : undefined);

  const [mobileIdx, setMobileIdx] = useState(0);

  useEffect(() => {
    setMobileIdx(0);
  }, [resolvedPrimary, galleryImages.length]);

  useEffect(() => {
    if (galleryImages.length <= 1) return;
    const timer = setInterval(() => {
      if (forceMobileCycle || window.innerWidth < 768) {
        setMobileIdx((prev) => (prev + 1) % galleryImages.length);
      } else {
        setMobileIdx(0);
      }
    }, 2400);
    return () => clearInterval(timer);
  }, [forceMobileCycle, galleryImages.length]);

  if (resolvedPrimary) {
    const activeMobileSrc =
      galleryImages[mobileIdx % galleryImages.length] ?? resolvedPrimary;

    return (
      <div
        className={cn(
          "relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-sm border border-[#EBDCD7] bg-[#F9ECE8]",
          className
        )}
      >
        {/* Mobile view: circulates automatically across all uploaded images */}
        <div
          className={cn(
            "relative h-full w-full",
            !forceMobileCycle && "md:hidden"
          )}
        >
          {galleryImages.map((src, idx) => (
            <img
              key={`${src}-${idx}`}
              src={src}
              alt={idx === 0 ? alt : `${alt} view ${idx + 1}`}
              loading="lazy"
              decoding="async"
              className={cn(
                "absolute inset-0 h-full w-full object-cover transition-opacity duration-500",
                src === activeMobileSrc ? "opacity-100" : "opacity-0"
              )}
            />
          ))}
          {galleryImages.length > 1 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-2 z-10 flex justify-center gap-1">
              {galleryImages.map((src, idx) => (
                <span
                  key={`dot-${src}-${idx}`}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    idx === mobileIdx % galleryImages.length
                      ? "w-4 bg-[#593C3B]"
                      : "w-1.5 bg-[#FFFFFF]/80"
                  )}
                />
              ))}
            </div>
          )}
        </div>

        {/* Desktop view: Main image + ticked 2nd Hover image on cursor hover */}
        {!forceMobileCycle && (
          <div className="relative hidden h-full w-full md:block">
            <img
              src={resolvedPrimary}
              alt={alt}
              loading="lazy"
              decoding="async"
              className={cn(
                "h-full w-full object-cover transition-all duration-500",
                resolvedHover
                  ? "opacity-100 group-hover:opacity-0"
                  : "group-hover:scale-[1.03]"
              )}
            />
            {resolvedHover && (
              <img
                src={resolvedHover}
                alt={`${alt} hover preview`}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
            )}
          </div>
        )}
      </div>
    );
  }

  // Minimal clean typographic placeholder (zero cartoon SVGs, zero dotted grids, zero fake icons)
  const label = alt && alt !== "Product image" && alt !== "Product preview" ? alt : "Sabi Return Gifts";
  return (
    <div
      className={cn(
        "relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-sm border border-[#EBDCD7] bg-[#F9ECE8] px-5 text-center",
        className
      )}
    >
      <span className="font-heading text-xs font-medium tracking-[0.2em] text-[#593C3B]/70 uppercase">
        Sabi
      </span>
      <span className="mt-1.5 line-clamp-2 max-w-[180px] font-heading text-sm font-normal leading-snug text-[#564441]/85">
        {label}
      </span>
      <span className="mt-2 h-px w-8 bg-[#D9A69C]" />
    </div>
  );
}
