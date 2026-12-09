import { useEffect, useRef, useState } from "react";
import { Crop, Loader2, Move, ZoomIn, ZoomOut } from "lucide-react";
import { api } from "@/lib/api";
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
    width: 800,
    height: 800,
    description: "Best product photo size (800 × 800 px, 1:1 square)",
  },
  category: {
    label: "Category Thumbnail",
    width: 600,
    height: 600,
    description: "Best category card size (600 × 600 px, 1:1 square)",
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
  viewportType: BannerViewportType;
  onCroppedUploaded: (imageUrl: string) => void;
}

export function ImageCropModal({
  open,
  onOpenChange,
  file,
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
    if (!file || !open) return;
    setError(null);
    setZoom(1);
    setOffset({ x: 0, y: 0 });

    const objectUrl = URL.createObjectURL(file);
    setImageSrc(objectUrl);

    const img = new Image();
    img.onload = () => {
      setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.src = objectUrl;

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file, open]);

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

      ctx.fillStyle = "#F5E9EC";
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogTitle className="flex items-center gap-2">
          <Crop className="size-4 text-[#25364A]" />
          Crop {preset.label}
        </DialogTitle>
        <DialogDescription className="mt-1">
          {preset.description}. Drag the image to position and adjust zoom before uploading.
        </DialogDescription>

        <div className="mt-4 space-y-4">
          <div
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            style={{ aspectRatio: `${preset.width} / ${preset.height}` }}
            className="relative w-full cursor-grab overflow-hidden rounded-md border-2 border-[#25364A] bg-[#F5E9EC] select-none active:cursor-grabbing"
          >
            {imageSrc && (
              <img
                src={imageSrc}
                alt="Crop preview"
                draggable={false}
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  width: coverByHeight ? "auto" : `${100 * zoom}%`,
                  height: coverByHeight ? `${100 * zoom}%` : "auto",
                  maxWidth: "none",
                  transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                }}
              />
            )}

            {/* Rule of thirds guide overlay */}
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className="border border-white/25" />
              ))}
            </div>

            <div className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1 rounded bg-[#1D2938]/75 px-2 py-1 text-[10px] font-medium text-white">
              <Move className="size-3" />
              Drag to position
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-[#E2E5E8] bg-[#FAF9F6] px-4 py-3">
            <div className="flex flex-1 items-center gap-3">
              <ZoomOut className="size-4 text-[#58636D]" />
              <input
                type="range"
                min={1}
                max={2.6}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                aria-label="Zoom image"
                className="w-full accent-[#25364A]"
              />
              <ZoomIn className="size-4 text-[#58636D]" />
              <span className="min-w-12 text-right text-xs font-semibold text-[#1D2938]">
                {zoom.toFixed(2)}x
              </span>
            </div>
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

          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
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
