import { useEffect, useState } from "react";
import type { Product } from "@/types/catalog";
import { cn, resolveMediaUrl } from "@/lib/utils";

interface ProductVisualProps {
  visualType: Product["visualType"];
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
  visualType,
  imageUrl,
  secondaryImageUrl,
  images,
  alt = "Product preview",
  className,
  customTitle = "Aarav & Diya",
  customSubtitle = "Celebration Keepsake",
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
    const activeMobileSrc = galleryImages[mobileIdx % galleryImages.length] ?? resolvedPrimary;

    return (
      <div
        className={cn(
          "relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-md border border-[#E8DDD7] bg-[#FDFBF7]",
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
              className={cn(
                "absolute inset-0 h-full w-full object-cover transition-opacity duration-500",
                src === activeMobileSrc ? "opacity-100" : "opacity-0"
              )}
            />
          ))}
          {galleryImages.length > 1 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-1.5 z-10 flex justify-center gap-1">
              {galleryImages.map((src, idx) => (
                <span
                  key={`dot-${src}-${idx}`}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    idx === mobileIdx % galleryImages.length
                      ? "w-3.5 bg-white shadow-xs"
                      : "w-1.5 bg-white/60"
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
              className={cn(
                "h-full w-full object-cover transition-all duration-500",
                resolvedHover ? "opacity-100 group-hover:opacity-0" : "group-hover:scale-[1.03]"
              )}
            />
            {resolvedHover && (
              <img
                src={resolvedHover}
                alt={`${alt} hover preview`}
                className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-md border border-[#E2E5E8] bg-[#FAF9F6] p-4",
        className
      )}
    >
      {/* Subtle architectural grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(#C995A2 0.65px, transparent 0.65px)",
          backgroundSize: "16px 16px",
        }}
      />

      <div className="relative z-10 flex h-full w-full items-center justify-center">
        {visualType === "photocover-chocolate" && (
          <svg
            viewBox="0 0 240 160"
            className="h-full max-h-36 w-auto drop-shadow-sm"
            role="img"
            aria-label="Customised photocover chocolate illustration"
          >
            {/* Gold foil edge */}
            <rect x="28" y="24" width="184" height="112" rx="6" fill="#D4AF7A" />
            <rect x="34" y="24" width="172" height="112" rx="4" fill="#FFFFFF" stroke="#25364A" strokeWidth="1.5" />
            {/* Pale pink sleeve band */}
            <rect x="44" y="34" width="152" height="92" rx="3" fill="#F5E9EC" stroke="#C995A2" strokeWidth="1" />
            {/* Portrait frame area */}
            <rect x="54" y="44" width="60" height="72" rx="2" fill="#FFFFFF" stroke="#25364A" strokeWidth="1.2" />
            <circle cx="84" cy="68" r="11" fill="#E2E5E8" />
            <path d="M64 106 C64 90, 104 90, 104 106 Z" fill="#C995A2" opacity="0.65" />
            {/* Typography lines */}
            <text
              x="126"
              y="66"
              fill="#1D2938"
              fontSize="10.5"
              fontWeight="700"
              fontFamily="Manrope, sans-serif"
            >
              {customTitle.slice(0, 16)}
            </text>
            <text
              x="126"
              y="82"
              fill="#58636D"
              fontSize="7.5"
              fontFamily="Inter, sans-serif"
            >
              {customSubtitle.slice(0, 22)}
            </text>
            <line x1="126" y1="92" x2="184" y2="92" stroke="#C995A2" strokeWidth="1" />
            <rect x="126" y="100" width="52" height="12" rx="2" fill="#25364A" />
            <text
              x="152"
              y="108.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="6"
              fontWeight="600"
              fontFamily="Inter, sans-serif"
            >
              SABI EDITION
            </text>
          </svg>
        )}

        {visualType === "chocolate-box" && (
          <svg viewBox="0 0 240 160" className="h-full max-h-36 w-auto" role="img" aria-label="Chocolate gift box illustration">
            <rect x="34" y="26" width="172" height="108" rx="6" fill="#FFFFFF" stroke="#25364A" strokeWidth="1.5" />
            <rect x="44" y="36" width="152" height="88" rx="3" fill="#F5E9EC" />
            {/* 4 chocolate squares */}
            <rect x="56" y="46" width="58" height="30" rx="3" fill="#25364A" />
            <rect x="126" y="46" width="58" height="30" rx="3" fill="#374151" />
            <rect x="56" y="84" width="58" height="30" rx="3" fill="#374151" />
            <rect x="126" y="84" width="58" height="30" rx="3" fill="#25364A" />
            <line x1="34" y1="80" x2="206" y2="80" stroke="#C995A2" strokeWidth="2.5" />
            <circle cx="120" cy="80" r="10" fill="#FFFFFF" stroke="#C995A2" strokeWidth="1.5" />
          </svg>
        )}

        {visualType === "photo-frame" && (
          <svg viewBox="0 0 240 160" className="h-full max-h-36 w-auto" role="img" aria-label="Personalised photo frame illustration">
            <rect x="58" y="18" width="124" height="124" rx="4" fill="#25364A" />
            <rect x="70" y="30" width="100" height="100" rx="2" fill="#FFFFFF" />
            <rect x="80" y="40" width="80" height="68" fill="#F5E9EC" stroke="#E2E5E8" strokeWidth="1" />
            <circle cx="120" cy="64" r="12" fill="#C995A2" opacity="0.6" />
            <path d="M96 100 C96 82, 144 82, 144 100 Z" fill="#25364A" opacity="0.75" />
            <rect x="92" y="114" width="56" height="8" rx="2" fill="#EEF0F2" />
          </svg>
        )}

        {visualType === "resin-frame" && (
          <svg viewBox="0 0 240 160" className="h-full max-h-36 w-auto" role="img" aria-label="Floral resin keepsake frame illustration">
            <rect x="56" y="18" width="128" height="124" rx="8" fill="#F5E9EC" stroke="#C995A2" strokeWidth="2" />
            <rect x="66" y="28" width="108" height="104" rx="5" fill="#FFFFFF" stroke="#E2E5E8" />
            <circle cx="84" cy="48" r="8" fill="#F5E9EC" stroke="#C995A2" strokeWidth="1" />
            <circle cx="156" cy="112" r="9" fill="#F5E9EC" stroke="#C995A2" strokeWidth="1" />
            <path d="M92 74 Q120 56 148 74" fill="none" stroke="#25364A" strokeWidth="1.5" />
            <rect x="88" y="84" width="64" height="8" rx="2" fill="#25364A" opacity="0.85" />
            <rect x="98" y="98" width="44" height="5" rx="2" fill="#C995A2" />
          </svg>
        )}

        {visualType === "kids-kit" && (
          <svg viewBox="0 0 240 160" className="h-full max-h-36 w-auto" role="img" aria-label="Kids educational DIY kit illustration">
            <rect x="44" y="28" width="152" height="104" rx="6" fill="#FFFFFF" stroke="#25364A" strokeWidth="1.5" />
            <rect x="44" y="28" width="152" height="28" rx="6" fill="#25364A" />
            <rect x="56" y="68" width="40" height="48" rx="4" fill="#F5E9EC" stroke="#C995A2" />
            <circle cx="122" cy="92" r="18" fill="#EEF0F2" stroke="#25364A" strokeWidth="1.2" />
            <polygon points="164,70 182,112 146,112" fill="#C995A2" opacity="0.7" />
          </svg>
        )}

        {visualType === "stationery-set" && (
          <svg viewBox="0 0 240 160" className="h-full max-h-36 w-auto" role="img" aria-label="7-in-1 stationery set illustration">
            <rect x="46" y="26" width="74" height="108" rx="4" fill="#FFFFFF" stroke="#25364A" strokeWidth="1.5" />
            <rect x="56" y="40" width="54" height="14" rx="2" fill="#F5E9EC" />
            <line x1="56" y1="68" x2="108" y2="68" stroke="#E2E5E8" strokeWidth="2" />
            <line x1="56" y1="80" x2="108" y2="80" stroke="#E2E5E8" strokeWidth="2" />
            <rect x="132" y="26" width="16" height="108" rx="3" fill="#25364A" />
            <rect x="158" y="34" width="12" height="100" rx="3" fill="#C995A2" />
            <rect x="178" y="44" width="14" height="90" rx="3" fill="#EEF0F2" stroke="#25364A" strokeWidth="1.2" />
          </svg>
        )}

        {visualType === "potli-bag" && (
          <svg viewBox="0 0 240 160" className="h-full max-h-36 w-auto" role="img" aria-label="Silk potli bag illustration">
            <path d="M90 42 L150 42 L144 58 L96 58 Z" fill="#C995A2" />
            <path d="M96 58 C68 72, 66 132, 120 134 C174 132, 172 72, 144 58 Z" fill="#F5E9EC" stroke="#25364A" strokeWidth="1.5" />
            <line x1="88" y1="58" x2="152" y2="58" stroke="#25364A" strokeWidth="2" />
            <circle cx="80" cy="70" r="4" fill="#25364A" />
            <circle cx="160" cy="70" r="4" fill="#25364A" />
            <circle cx="120" cy="96" r="14" fill="none" stroke="#C995A2" strokeWidth="1.5" strokeDasharray="3 2" />
          </svg>
        )}

        {visualType === "tamboolam-set" && (
          <svg viewBox="0 0 240 160" className="h-full max-h-36 w-auto" role="img" aria-label="Brass tamboolam gift set illustration">
            <ellipse cx="120" cy="116" rx="74" ry="18" fill="#EEF0F2" stroke="#25364A" strokeWidth="1.5" />
            <path d="M74 96 C74 114, 114 114, 114 96 Z" fill="#D4AF7A" stroke="#25364A" strokeWidth="1.2" />
            <path d="M126 96 C126 114, 166 114, 166 96 Z" fill="#D4AF7A" stroke="#25364A" strokeWidth="1.2" />
            <circle cx="94" cy="94" r="7" fill="#C995A2" />
            <circle cx="146" cy="94" r="7" fill="#E0A96D" />
            <rect x="92" y="42" width="56" height="36" rx="3" fill="#FFFFFF" stroke="#25364A" strokeWidth="1.2" />
            <rect x="100" y="50" width="40" height="20" rx="2" fill="#F5E9EC" />
          </svg>
        )}

        {visualType === "steel-gift" && (
          <svg viewBox="0 0 240 160" className="h-full max-h-36 w-auto" role="img" aria-label="Stainless steel utility set illustration">
            <path d="M62 46 L104 46 L98 126 L68 126 Z" fill="#EEF0F2" stroke="#25364A" strokeWidth="1.5" />
            <rect x="60" y="42" width="46" height="6" rx="2" fill="#25364A" />
            <path d="M120 78 C120 114, 178 114, 178 78 Z" fill="#FFFFFF" stroke="#25364A" strokeWidth="1.5" />
            <rect x="118" y="74" width="62" height="6" rx="2" fill="#C995A2" />
          </svg>
        )}

        {visualType === "brass-diya" && (
          <svg viewBox="0 0 240 160" className="h-full max-h-36 w-auto" role="img" aria-label="Carved brass diya illustration">
            <rect x="44" y="34" width="152" height="96" rx="5" fill="#F5E9EC" stroke="#E2E5E8" />
            <path d="M84 96 C84 116, 156 116, 156 96 L144 88 L96 88 Z" fill="#D4AF7A" stroke="#25364A" strokeWidth="1.5" />
            <rect x="108" y="112" width="24" height="8" rx="2" fill="#25364A" />
            <path d="M120 50 C128 64, 128 76, 120 82 C112 76, 112 64, 120 50 Z" fill="#C995A2" stroke="#25364A" strokeWidth="1.2" />
          </svg>
        )}

        {visualType === "gift-hamper" && (
          <svg viewBox="0 0 240 160" className="h-full max-h-36 w-auto" role="img" aria-label="Executive corporate gift hamper illustration">
            <rect x="38" y="34" width="164" height="98" rx="5" fill="#25364A" />
            <rect x="48" y="44" width="144" height="78" rx="3" fill="#FAF9F6" />
            <rect x="58" y="54" width="26" height="58" rx="4" fill="#25364A" />
            <rect x="94" y="54" width="48" height="58" rx="3" fill="#F5E9EC" stroke="#C995A2" />
            <rect x="152" y="54" width="30" height="58" rx="3" fill="#EEF0F2" stroke="#25364A" strokeWidth="1.2" />
          </svg>
        )}

        {visualType === "combo-set" && (
          <svg viewBox="0 0 240 160" className="h-full max-h-36 w-auto" role="img" aria-label="Celebration combo set illustration">
            <rect x="42" y="34" width="92" height="92" rx="5" fill="#FFFFFF" stroke="#25364A" strokeWidth="1.5" />
            <rect x="52" y="44" width="72" height="72" rx="3" fill="#F5E9EC" />
            <circle cx="168" cy="84" r="24" fill="#FFFFFF" stroke="#25364A" strokeWidth="1.5" />
            <circle cx="168" cy="48" r="8" fill="none" stroke="#C995A2" strokeWidth="2" />
            <circle cx="168" cy="84" r="14" fill="#F5E9EC" />
          </svg>
        )}

        {visualType === "jewellery-box" && (
          <svg viewBox="0 0 240 160" className="h-full max-h-36 w-auto" role="img" aria-label="Velvet jewellery organiser illustration">
            <rect x="48" y="36" width="94" height="88" rx="6" fill="#F5E9EC" stroke="#25364A" strokeWidth="1.5" />
            <line x1="95" y1="48" x2="95" y2="112" stroke="#C995A2" strokeWidth="1.2" />
            <line x1="58" y1="80" x2="132" y2="80" stroke="#C995A2" strokeWidth="1.2" />
            <circle cx="168" cy="82" r="26" fill="#FFFFFF" stroke="#25364A" strokeWidth="1.5" />
            <circle cx="168" cy="82" r="18" fill="#EEF0F2" />
          </svg>
        )}

        {visualType === "gift-packaging" && (
          <svg viewBox="0 0 240 160" className="h-full max-h-36 w-auto" role="img" aria-label="Magnetic gift packaging and tags illustration">
            <rect x="42" y="38" width="112" height="88" rx="4" fill="#FFFFFF" stroke="#25364A" strokeWidth="1.5" />
            <rect x="42" y="38" width="112" height="22" rx="4" fill="#F5E9EC" stroke="#25364A" strokeWidth="1.5" />
            <path d="M168 48 L198 48 L206 62 L206 116 L160 116 L160 62 Z" fill="#25364A" />
            <circle cx="183" cy="60" r="4" fill="#FFFFFF" />
            <rect x="168" y="76" width="30" height="24" rx="2" fill="#F5E9EC" />
          </svg>
        )}
      </div>
    </div>
  );
}
