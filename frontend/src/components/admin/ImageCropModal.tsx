import { useEffect, useRef, useState } from "react";
import { Crop, Loader2, Move, ZoomIn, ZoomOut } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

export type BannerViewportType =
  | "desktop"
  | "tablet"
  | "mobile"
  | "product"
  | "category"
  | "reel";

export const BANNER_PRESETS: Record<
  BannerViewportType,
  { label: string; width: number; height: number; description: string }
> = {
  desktop: {
    label: "Desktop Banner",
    width: 1440,
    height: 480,
    description: "Wide desktop view (1440 × 480 px, 3:1 ratio)",
  },
  tablet: {
    label: "Tablet Banner",
    width: 1024,
    height: 440,
    description: "Tablet landscape/portrait view (1024 × 440 px)",
  },
  mobile: {
    label: "Mobile Banner",
    width: 750,
    height: 600,
    description: "Mobile vertical-friendly view (750 × 600 px, 5:4 ratio)",
  },
  product: {
    label: "Product Image",
    width: 960,
    height: 720,
    description: "Storefront product card rectangle (960 × 720 px, 4:3 ratio)",
  },
  category: {
    label: "Category Thumbnail",
    width: 800,
    height: 600,
    description: "Storefront category card rectangle (800 × 600 px, 4:3 ratio)",
  },
  reel: {
    label: "Video Reel Cover",
    width: 720,
    height: 1280,
    description: "Vertical story cover (720 × 1280 px, 9:16 portrait)",
  },
};

interface ImageCropModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  file: File | null;
  initialImageUrl?: string | null;
  viewportType: BannerViewportType;
  onCroppedUploaded: (imageUrl: string) => void;
}

export function ImageCropModal({
  open,
  onOpenChange,
  file,
  initialImageUrl,
  viewportType,
  onCroppedUploaded,
}: ImageCropModalProps) {
  const preset = BANNER_PRESETS[viewportType];
  const containerRef = useRef<HTMLDivElement>(null);
  const [imageSrc, setImageSrc] = useState<string>("");
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({ w: 1, h: 1 });
  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; origX: number; origY: number }>({
    x: 0,
    y: 0,
    origX: 0,
    origY: 0,
  });
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || (!file && !initialImageUrl)) return;
    setError(null);
    setZoom(1);
    setOffset({ x: 0, y: 0 });

    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setImageSrc(objectUrl);

      const img = new Image();
      img.onload = () => {
        setNaturalSize({ w: img.naturalWidth || 1, h: img.naturalHeight || 1 });
      };
      img.src = objectUrl;

      return () => {
        URL.revokeObjectURL(objectUrl);
      };
    }

    if (initialImageUrl) {
      setImageSrc(initialImageUrl);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        setNaturalSize({ w: img.naturalWidth || 1, h: img.naturalHeight || 1 });
      };
      img.src = initialImageUrl;
    }
  }, [file, initialImageUrl, open]);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    setOffset({
      x: dragStartRef.current.origX + (e.clientX - dragStartRef.current.x),
      y: dragStartRef.current.origY + (e.clientY - dragStartRef.current.y),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleCropAndUpload = async () => {
    if (!imageSrc || !containerRef.current) return;
    setUploading(true);
    setError(null);

    try {
      const img = new Image();
      if (!imageSrc.startsWith("blob:") && !imageSrc.startsWith("data:")) {
        img.crossOrigin = "anonymous";
      }
      img.src = imageSrc;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Failed to read source image"));
      });

      const canvas = document.createElement("canvas");
      canvas.width = preset.width;
      canvas.height = preset.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      ctx.fillStyle = viewportType === "product" || viewportType === "category" ? "#FDFBF7" : "#F5E9EC";
      ctx.fillRect(0, 0, preset.width, preset.height);

      const boxRect = containerRef.current.getBoundingClientRect();
      const targetAspect = preset.width / preset.height;
      const imgAspect = img.naturalWidth / img.naturalHeight;

      // Compute base cover dimensions in target output space
      let drawW: number;
      let drawH: number;
      if (imgAspect > targetAspect) {
        drawH = preset.height * zoom;
        drawW = drawH * imgAspect;
      } else {
        drawW = preset.width * zoom;
        drawH = drawW / imgAspect;
      }

      const scaleFactor = preset.width / Math.max(1, boxRect.width);
      const drawX = (preset.width - drawW) / 2 + offset.x * scaleFactor;
      const drawY = (preset.height - drawH) / 2 + offset.y * scaleFactor;

      ctx.drawImage(img, drawX, drawY, drawW, drawH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/webp", 0.86)
      );
      if (!blob) throw new Error("Could not export cropped image");

      const croppedFile = new File(
        [blob],
        `banner-${viewportType}-${Date.now()}.webp`,
        { type: "image/webp" }
      );
      const uploaded = await api.uploadProductImage(croppedFile);
      onCroppedUploaded(uploaded.imageUrl);
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Crop & upload failed.");
    } finally {
      setUploading(false);
    }
  };

  // Preview aspect CSS calculation
  const targetAspect = preset.width / preset.height;
  const imgAspect = naturalSize.w / Math.max(1, naturalSize.h);
  const coverByHeight = imgAspect > targetAspect;

  // Exact scale needed to fit the entire source image inside the target rectangle without cropping
  const containZoom = Math.min(
    1,
    Number(
      Math.min(
        coverByHeight ? targetAspect / imgAspect : imgAspect / targetAspect,
        1
      ).toFixed(2)
    )
  );

  const handleFitFull = () => {
    setZoom(Math.max(0.35, containZoom));
    setOffset({ x: 0, y: 0 });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogTitle className="flex items-center gap-2">
          <Crop className="size-4 text-[#593C3B]" />
          Crop {preset.label}
        </DialogTitle>
        <DialogDescription className="mt-1">
          {preset.description}. What appears inside this rectangle is exactly what customers see on the storefront — drag or use the sliders below to frame it.
        </DialogDescription>

        <div className="mt-4 space-y-3.5">
          <div
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            style={{
              aspectRatio: `${preset.width} / ${preset.height}`,
              width: `min(100%, ${Math.round((340 * preset.width) / preset.height)}px)`,
            }}
            className={cn(
              "relative mx-auto cursor-grab overflow-hidden rounded-md border-2 border-[#25364A] select-none active:cursor-grabbing",
              viewportType === "product" || viewportType === "category"
                ? "bg-[#FFF5F2]"
                : "bg-[#FFFFFF]"
            )}
          >
            {imageSrc && (
              <img
                src={imageSrc}
                alt="Crop preview"
                crossOrigin="anonymous"
                draggable={false}
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  width: coverByHeight ? "auto" : `${100 * zoom}%`,
                  height: coverByHeight ? `${100 * zoom}%` : "auto",
                  maxWidth: "none",
                  maxHeight: "none",
                  transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                }}
              />
            )}

            {/* Rule of thirds guide overlay */}
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className="border border-white/30" />
              ))}
            </div>

            <div className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1 rounded bg-[#1D2938]/80 px-2 py-1 text-[10px] font-medium text-white">
              <Move className="size-3" />
              Drag or use sliders to choose exact area
            </div>
          </div>

          <div className="space-y-3 rounded-md border border-[#EBDCD7] bg-[#FFF5F2] px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-[200px] flex-1 items-center gap-2.5">
                <ZoomOut className="size-4 shrink-0 text-[#6F5A56]" />
                <input
                  type="range"
                  min={0.35}
                  max={2.6}
                  step={0.02}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  aria-label="Zoom image"
                  className="w-full accent-[#593C3B]"
                />
                <ZoomIn className="size-4 shrink-0 text-[#6F5A56]" />
                <span className="min-w-11 text-right text-xs font-semibold text-[#332725]">
                  {Math.round(zoom * 100)}%
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="sm" onClick={handleFitFull}>
                  Fit Full Image
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setZoom(1);
                    setOffset({ x: 0, y: 0 });
                  }}
                >
                  Reset
                </Button>
              </div>
            </div>

            {/* Position Sliders to pick exact rectangular crop slice */}
            <div className="grid grid-cols-1 gap-3 border-t border-[#EBDCD7] pt-2.5 sm:grid-cols-2">
              <label className="flex items-center gap-2 text-[11px] font-semibold text-[#6F5A56]">
                <span className="w-16 shrink-0">Horizontal</span>
                <input
                  type="range"
                  min={-300}
                  max={300}
                  step={2}
                  value={Math.round(offset.x)}
                  onChange={(e) =>
                    setOffset((prev) => ({ ...prev, x: Number(e.target.value) }))
                  }
                  aria-label="Horizontal crop position"
                  className="w-full accent-[#593C3B]"
                />
              </label>
              <label className="flex items-center gap-2 text-[11px] font-semibold text-[#6F5A56]">
                <span className="w-14 shrink-0">Vertical</span>
                <input
                  type="range"
                  min={-300}
                  max={300}
                  step={2}
                  value={Math.round(offset.y)}
                  onChange={(e) =>
                    setOffset((prev) => ({ ...prev, y: Number(e.target.value) }))
                  }
                  aria-label="Vertical crop position"
                  className="w-full accent-[#593C3B]"
                />
              </label>
            </div>
          </div>

          {error && (
            <div className="rounded-md border border-[#F3CACA] bg-[#FDF2F2] px-3 py-2 text-xs text-[#9B2C2C]">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2.5">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="button" disabled={uploading} onClick={() => void handleCropAndUpload()}>
              {uploading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>Crop &amp; Save ({preset.width}×{preset.height})</>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
