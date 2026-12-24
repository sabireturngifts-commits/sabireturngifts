import { useState } from "react";
import {
  ExternalLink,
  Image as ImageIcon,
  Monitor,
  Pencil,
  Plus,
  Smartphone,
  Tablet,
  Trash2,
  UploadCloud,
} from "lucide-react";
import type { Banner, MainCategory } from "@/types/catalog";
import { api } from "@/lib/api";
import {
  BANNER_PRESETS,
  ImageCropModal,
  type BannerViewportType,
} from "@/components/admin/ImageCropModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface AdminBannerManagerProps {
  banners: Banner[];
  categories: MainCategory[];
  onRefresh: () => Promise<void>;
}

export function AdminBannerManager({
  banners,
  categories,
  onRefresh,
}: AdminBannerManagerProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [badgeText, setBadgeText] = useState("");
  const [ctaLabel, setCtaLabel] = useState("Explore Offer");
  const [navigationTarget, setNavigationTarget] = useState("#catalog");
  const [displayOrder, setDisplayOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);
  const [showTextOverlay, setShowTextOverlay] = useState(true);

  const [desktopImageUrl, setDesktopImageUrl] = useState("");
  const [tabletImageUrl, setTabletImageUrl] = useState("");
  const [mobileImageUrl, setMobileImageUrl] = useState("");
  const [dragViewport, setDragViewport] = useState<BannerViewportType | null>(null);

  const [cropOpen, setCropOpen] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [cropViewport, setCropViewport] = useState<BannerViewportType>("desktop");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setTitle("Promotional Banner");
    setSubtitle("");
    setBadgeText("");
    setCtaLabel("Explore Gifts");
    setNavigationTarget("#catalog");
    setDisplayOrder(banners.length + 1);
    setIsActive(true);
    setShowTextOverlay(false);
    setDesktopImageUrl("");
    setTabletImageUrl("");
    setMobileImageUrl("");
    setError(null);
    setDialogOpen(true);
  };

  const openEdit = (banner: Banner) => {
    setEditing(banner);
    setTitle(banner.title || "Promotional Banner");
    setSubtitle(banner.subtitle ?? "");
    setBadgeText(banner.badgeText ?? "");
    setCtaLabel(banner.ctaLabel ?? "");
    setNavigationTarget(banner.navigationTarget || "#catalog");
    setDisplayOrder(banner.displayOrder);
    setIsActive(banner.isActive);
    setShowTextOverlay(false);
    setDesktopImageUrl(banner.desktopImageUrl ?? "");
    setTabletImageUrl(banner.tabletImageUrl ?? "");
    setMobileImageUrl(banner.mobileImageUrl ?? "");
    setError(null);
    setDialogOpen(true);
  };

  const triggerCrop = (viewport: BannerViewportType, file: File) => {
    setCropViewport(viewport);
    setCropFile(file);
    setCropOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload: Partial<Banner> = {
        title: title.trim() || `Banner Slide ${displayOrder}`,
        subtitle: subtitle.trim(),
        badgeText: badgeText.trim() || undefined,
        ctaLabel: ctaLabel.trim() || undefined,
        navigationTarget: navigationTarget.trim() || "#catalog",
        displayOrder: Number(displayOrder) || 1,
        isActive,
        showTextOverlay: false,
        desktopImageUrl: desktopImageUrl.trim() || undefined,
        tabletImageUrl: tabletImageUrl.trim() || undefined,
        mobileImageUrl: mobileImageUrl.trim() || undefined,
      };
      if (editing) {
        await api.updateBanner(editing.id, payload);
      } else {
        await api.createBanner(payload);
      }
      await onRefresh();
      setDialogOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save banner.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await api.deleteBanner(id);
    await onRefresh();
  };

  const handleToggleActive = async (banner: Banner) => {
    await api.updateBanner(banner.id, { isActive: !banner.isActive });
    await onRefresh();
  };

  const renderSlotUploader = (
    viewport: BannerViewportType,
    url: string,
    onClear: () => void
  ) => {
    const preset = BANNER_PRESETS[viewport];
    const Icon =
      viewport === "desktop" ? Monitor : viewport === "tablet" ? Tablet : Smartphone;

    return (
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragViewport(viewport);
        }}
        onDragLeave={() => setDragViewport(null)}
        onDrop={(e) => {
          e.preventDefault();
          setDragViewport(null);
          const file = e.dataTransfer.files?.[0];
          if (file) triggerCrop(viewport, file);
        }}
        className={`rounded-md border p-3.5 transition-colors ${
          dragViewport === viewport
            ? "border-[#593C3B] bg-[#FFFFFF]"
            : "border-[#EBDCD7] bg-[#FFF5F2]"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#332725]">
            <Icon className="size-4 text-[#593C3B]" />
            <span>{preset.label}</span>
          </div>
          <span className="text-[11px] font-medium text-[#6F5A56]">
            {preset.width} × {preset.height} px
          </span>
        </div>

        <div
          style={{ aspectRatio: `${preset.width} / ${preset.height}` }}
          className="mt-2.5 flex w-full items-center justify-center overflow-hidden rounded border border-dashed border-[#593C3B]/40 bg-[#FFFFFF]"
        >
          {url ? (
            <img src={url} alt={preset.label} className="h-full w-full object-cover" />
          ) : (
            <div className="flex flex-col items-center gap-1 p-3 text-center text-[11px] text-[#6F5A56]">
              <ImageIcon className="size-5 text-[#C995A2]" />
              <span>Drag &amp; drop or upload {viewport} image</span>
            </div>
          )}
        </div>

        <div className="mt-2.5 flex flex-wrap gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#593C3B] px-3 py-1.5 text-[11px] font-semibold text-[#FFF5F2] hover:bg-[#432C2B]">
            <UploadCloud className="size-3.5" />
            {url ? "Re-crop / Replace" : "Upload & Crop"}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) triggerCrop(viewport, file);
                e.target.value = "";
              }}
            />
          </label>
          {url && (
            <Button type="button" variant="outline" size="sm" onClick={onClear}>
              Remove
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-5 sm:flex-row sm:items-center">
        <div>
          <Badge variant="pink">Home First Section</Badge>
          <h2 className="mt-2 font-heading text-lg font-bold text-[#332725]">
            Responsive Promotional Banners (Desktop, Tablet &amp; Mobile)
          </h2>
          <p className="mt-1 text-xs text-[#6F5A56]">
            Upload and crop tailored banner images for Desktop (1440×480), Tablet (1024×440), and
            Mobile (750×600), and assign where clicking each banner navigates.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          Add New Banner
        </Button>
      </div>

      {/* Banners List */}
      <div className="space-y-4">
        {banners.map((banner) => (
          <div
            key={banner.id}
            className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-5 shadow-xs"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-[#EBDCD7] pb-4 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={banner.isActive ? "default" : "outline"}>
                    {banner.isActive ? "Active" : "Paused"}
                  </Badge>
                  <Badge variant="secondary">Slide #{banner.displayOrder}</Badge>
                  {banner.badgeText && <Badge variant="pink">{banner.badgeText}</Badge>}
                </div>
                <h3 className="mt-2 font-heading text-base font-bold text-[#332725]">
                  {banner.title}
                </h3>
                <p className="mt-1 text-xs text-[#6F5A56]">{banner.subtitle}</p>
                <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#593C3B]">
                  <ExternalLink className="size-3.5" />
                  <span>Navigates to: {banner.navigationTarget}</span>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void handleToggleActive(banner)}
                >
                  {banner.isActive ? "Pause" : "Activate"}
                </Button>
                <Button variant="outline" size="sm" onClick={() => openEdit(banner)}>
                  <Pencil className="size-3.5" />
                  Edit &amp; Crop
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void handleDelete(banner.id)}
                  className="text-[#B42318] hover:bg-[#FDF2F2]"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#6F5A56]">
                  <Monitor className="size-3.5" /> Desktop (1440×480)
                </div>
                <div className="aspect-[3/1] overflow-hidden rounded border border-[#EBDCD7] bg-[#FFFFFF]">
                  {banner.desktopImageUrl ? (
                    <img
                      src={banner.desktopImageUrl}
                      alt={`${banner.title} desktop`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[11px] text-[#6F5A56]">
                      Editorial Fallback Banner
                    </div>
                  )}
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#6F5A56]">
                  <Tablet className="size-3.5" /> Tablet (1024×440)
                </div>
                <div className="aspect-[1024/440] overflow-hidden rounded border border-[#EBDCD7] bg-[#FFFFFF]">
                  {banner.tabletImageUrl ? (
                    <img
                      src={banner.tabletImageUrl}
                      alt={`${banner.title} tablet`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[11px] text-[#6F5A56]">
                      Uses Desktop / Editorial Fallback
                    </div>
                  )}
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#6F5A56]">
                  <Smartphone className="size-3.5" /> Mobile (750×600)
                </div>
                <div className="aspect-[5/4] max-h-28 overflow-hidden rounded border border-[#EBDCD7] bg-[#FFFFFF]">
                  {banner.mobileImageUrl ? (
                    <img
                      src={banner.mobileImageUrl}
                      alt={`${banner.title} mobile`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[11px] text-[#6F5A56]">
                      Editorial Mobile Fallback
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Banner Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogTitle>
            {editing ? "Edit Banner & Responsive Crops" : "Create Promotional Banner"}
          </DialogTitle>
          <DialogDescription className="mt-1">
            Upload and crop separate images for Desktop, Tablet, and Mobile views, and configure
            where clicking this banner navigates.
          </DialogDescription>

          <form onSubmit={handleSave} className="mt-5 space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {renderSlotUploader("desktop", desktopImageUrl, () => setDesktopImageUrl(""))}
              {renderSlotUploader("tablet", tabletImageUrl, () => setTabletImageUrl(""))}
              {renderSlotUploader("mobile", mobileImageUrl, () => setMobileImageUrl(""))}
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div>
                <label htmlFor="ban-nav-preset" className="block text-xs font-semibold text-[#332725]">
                  Quick Navigation Target
                </label>
                <select
                  id="ban-nav-preset"
                  value={navigationTarget}
                  onChange={(e) => setNavigationTarget(e.target.value)}
                  className="mt-1 flex h-10 w-full rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-3 text-xs text-[#332725]"
                >
                  <option value="#catalog">Featured Catalog (#catalog)</option>
                  <option value="#categories">Category Explorer (#categories)</option>
                  <option value="#occasions">Shop by Occasion (#occasions)</option>
                  <option value="#about">Our Story (#about)</option>
                  {categories.map((c) => (
                    <option key={c.slug} value={`category:${c.slug}`}>
                      Category: {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ban-nav-custom" className="block text-xs font-semibold text-[#332725]">
                  Link / Target Value *
                </label>
                <Input
                  id="ban-nav-custom"
                  required
                  value={navigationTarget}
                  onChange={(e) => setNavigationTarget(e.target.value)}
                  placeholder="category:chocolates-sweets or https://..."
                  className="mt-1 text-xs"
                />
              </div>

              <div>
                <label htmlFor="ban-cta" className="block text-xs font-semibold text-[#332725]">
                  CTA Button Label (Optional)
                </label>
                <Input
                  id="ban-cta"
                  value={ctaLabel}
                  onChange={(e) => setCtaLabel(e.target.value)}
                  placeholder="e.g., Explore Gifts (blank to hide)"
                  className="mt-1"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 rounded-md border border-[#EBDCD7] bg-[#FFF5F2] px-4 py-3 text-xs">
              <div className="flex items-center gap-2">
                <label htmlFor="ban-order" className="font-semibold text-[#332725]">
                  Slide Order:
                </label>
                <Input
                  id="ban-order"
                  type="number"
                  min={1}
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(Number(e.target.value) || 1)}
                  className="h-8 w-20"
                />
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-[#332725]">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="size-4 accent-[#593C3B]"
                />
                Active on Home Page
              </label>
            </div>

            {error && (
              <div className="rounded-md border border-[#F3CACA] bg-[#FDF2F2] px-3 py-2 text-xs text-[#9B2C2C]">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-2.5">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving Banner..." : editing ? "Update Banner" : "Publish Banner"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ImageCropModal
        open={cropOpen}
        onOpenChange={setCropOpen}
        file={cropFile}
        viewportType={cropViewport}
        onCroppedUploaded={(url) => {
          if (cropViewport === "desktop") setDesktopImageUrl(url);
          if (cropViewport === "tablet") setTabletImageUrl(url);
          if (cropViewport === "mobile") setMobileImageUrl(url);
        }}
      />
    </div>
  );
}
