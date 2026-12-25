import { useState } from "react";
import {
  Film,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Play,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import type { MainCategory, Product, VideoReel } from "@/types/catalog";
import { api } from "@/lib/api";
import { resolveMediaUrl } from "@/lib/utils";
import { ImageCropModal } from "@/components/admin/ImageCropModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface AdminVideoManagerProps {
  videos: VideoReel[];
  products: Product[];
  categories: MainCategory[];
  onRefresh: () => Promise<void>;
}

export function AdminVideoManager({
  videos,
  products,
  categories,
  onRefresh,
}: AdminVideoManagerProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<VideoReel | null>(null);

  const [title, setTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [linkedProductSlug, setLinkedProductSlug] = useState("");
  const [linkedCategorySlug, setLinkedCategorySlug] = useState("");
  const [displayOrder, setDisplayOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);

  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [dragOverThumb, setDragOverThumb] = useState(false);
  const [previewReel, setPreviewReel] = useState<VideoReel | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setVideoUrl("");
    setThumbnailUrl("");
    setInstagramUrl("");
    setLinkedProductSlug(products[0]?.slug ?? "");
    setLinkedCategorySlug(categories[0]?.slug ?? "");
    setDisplayOrder(videos.length + 1);
    setIsActive(true);
    setError(null);
    setDialogOpen(true);
  };

  const openEdit = (reel: VideoReel) => {
    setEditing(reel);
    setTitle(reel.title);
    setVideoUrl(reel.videoUrl ?? "");
    setThumbnailUrl(reel.thumbnailUrl ?? "");
    setInstagramUrl(reel.instagramUrl ?? "");
    setLinkedProductSlug(reel.linkedProductSlug ?? "");
    setLinkedCategorySlug(reel.linkedCategorySlug ?? "");
    setDisplayOrder(reel.displayOrder);
    setIsActive(reel.isActive);
    setError(null);
    setDialogOpen(true);
  };

  const handleVideoUpload = async (file: File) => {
    setUploadingVideo(true);
    setError(null);
    try {
      const res = await api.uploadVideoFile(file);
      setVideoUrl(res.videoUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Video upload failed.");
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload: Partial<VideoReel> = {
        title: title.trim(),
        subtitle: "",
        videoUrl: videoUrl.trim() || undefined,
        thumbnailUrl: thumbnailUrl.trim() || undefined,
        instagramUrl: instagramUrl.trim() || undefined,
        linkedProductSlug: linkedProductSlug || undefined,
        linkedCategorySlug: linkedCategorySlug || undefined,
        displayOrder: Number(displayOrder) || 1,
        isActive,
      };
      if (editing) {
        await api.updateVideoReel(editing.id, payload);
      } else {
        await api.createVideoReel(payload);
      }
      await onRefresh();
      setDialogOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save video reel.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-5 sm:flex-row sm:items-center">
        <div>
          <Badge variant="pink">Return Gifts in Motion</Badge>
          <h2 className="mt-2 font-heading text-xl font-bold text-[#332725]">
            Instagram &amp; Studio Video Reels
          </h2>
          <p className="mt-1 text-xs text-[#6F5A56]">
            Upload MP4/WEBM videos (9:16 vertical, up to 30MB), crop 720×1280 portrait covers, or
            link Instagram Reels to showcase real return gifts.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          Add Video Reel
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {videos.map((reel) => (
          <div
            key={reel.id}
            className="flex flex-col justify-between rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-4 shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge variant={reel.isActive ? "default" : "outline"}>
                  {reel.isActive ? "Active" : "Hidden"}
                </Badge>
                <span className="text-[11px] font-semibold text-[#6F5A56]">
                  Order #{reel.displayOrder}
                </span>
              </div>

              <div className="mt-3 flex aspect-[9/16] items-center justify-center overflow-hidden rounded-md border border-[#EBDCD7]">
                {reel.videoUrl ? (
                  <video
                    src={resolveMediaUrl(reel.videoUrl)}
                    poster={resolveMediaUrl(reel.thumbnailUrl)}
                    controls
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover"
                  />
                ) : reel.thumbnailUrl ? (
                  <img
                    src={resolveMediaUrl(reel.thumbnailUrl)}
                    alt={reel.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#F9ECE8] text-[#6F5A56]">
                    <Film className="size-8" />
                    <span className="mt-2 text-xs">No MP4 uploaded yet</span>
                  </div>
                )}
              </div>

              <h3 className="mt-3 font-heading text-base font-bold text-[#332725]">
                {reel.title}
              </h3>
            </div>

            <div className="mt-4 flex gap-2 border-t border-[#EBDCD7] pt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPreviewReel(reel)}
              >
                <Play className="size-3.5" />
                Preview
              </Button>
              <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(reel)}>
                <Pencil className="size-3.5" />
                Edit
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                className="text-[#B42318] hover:bg-[#FDF2F2]"
                onClick={async () => {
                  await api.deleteVideoReel(reel.id);
                  await onRefresh();
                }}
                aria-label={`Delete ${reel.title}`}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogTitle>{editing ? "Edit Video Reel" : "Upload New Video Reel"}</DialogTitle>
          <DialogDescription className="mt-1">
            Recommended format: 9:16 Vertical MP4/WEBM video (up to 30MB) and 720×1280 portrait
            cover image.
          </DialogDescription>

          <form onSubmit={handleSave} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-md border border-[#EBDCD7] bg-[#FFF5F2] p-3.5">
                <div className="text-xs font-bold text-[#332725]">1. Video File (MP4 / WEBM)</div>
                <p className="mt-0.5 text-[11px] text-[#6F5A56]">
                  Best ratio: 9:16 portrait (max 30MB)
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#593C3B] px-3 py-1.5 text-xs font-medium text-[#FFF5F2] hover:bg-[#432C2B]">
                    {uploadingVideo ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <UploadCloud className="size-3.5" />
                        Upload Video
                      </>
                    )}
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      className="sr-only"
                      disabled={uploadingVideo}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleVideoUpload(file);
                      }}
                    />
                  </label>
                  {videoUrl && (
                    <button
                      type="button"
                      onClick={() => setVideoUrl("")}
                      className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#DEC9C2] bg-white px-2 py-1 text-[11px] font-medium text-[#6F5A56] hover:text-[#B42318]"
                    >
                      <X className="size-3" />
                      Remove
                    </button>
                  )}
                </div>

                {/* Live Video Preview right inside the Add/Edit Modal */}
                {videoUrl && (
                  <div className="mt-3 flex justify-center overflow-hidden rounded-md border border-[#DEC9C2]">
                    <video
                      key={videoUrl}
                      src={resolveMediaUrl(videoUrl)}
                      poster={resolveMediaUrl(thumbnailUrl)}
                      controls
                      playsInline
                      preload="metadata"
                      className="block max-h-60 w-auto max-w-full object-cover"
                    />
                  </div>
                )}

                <Input
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="Or paste direct MP4/WEBM URL..."
                  className="mt-2 h-8 bg-white text-[11px]"
                />
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverThumb(true);
                }}
                onDragLeave={() => setDragOverThumb(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverThumb(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file && file.type.startsWith("image/")) {
                    setCropFile(file);
                    setCropOpen(true);
                  }
                }}
                className={`rounded-md border border-dashed p-3.5 transition-colors ${
                  dragOverThumb
                    ? "border-[#593C3B] bg-[#FFFFFF]"
                    : "border-[#593C3B]/40 bg-[#FFF5F2]"
                }`}
              >
                <div className="text-xs font-bold text-[#332725]">
                  2. Cover Thumbnail (Drag &amp; Drop or Crop 720×1280 px)
                </div>
                <p className="mt-0.5 text-[11px] text-[#6F5A56]">
                  Shown before playback &amp; in story rings
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#332725] hover:bg-[#F9ECE8]">
                    <ImageIcon className="size-3.5" />
                    Crop &amp; Upload Cover
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setCropFile(file);
                          setCropOpen(true);
                        }
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {thumbnailUrl && (
                    <img
                      src={resolveMediaUrl(thumbnailUrl)}
                      alt="Cover"
                      className="h-9 w-7 rounded border object-cover"
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="reel-title" className="block text-xs font-semibold text-[#332725]">
                  Reel Title *
                </label>
                <Input
                  id="reel-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Custom Photocover Chocolates"
                  className="mt-1"
                />
              </div>
              <div>
                <label htmlFor="reel-ig" className="block text-xs font-semibold text-[#332725]">
                  Instagram Reel URL (Optional)
                </label>
                <Input
                  id="reel-ig"
                  value={instagramUrl}
                  onChange={(e) => setInstagramUrl(e.target.value)}
                  placeholder="https://www.instagram.com/reel/..."
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="reel-prod" className="block text-xs font-semibold text-[#332725]">
                  Linked Product ("View this gift")
                </label>
                <select
                  id="reel-prod"
                  value={linkedProductSlug}
                  onChange={(e) => setLinkedProductSlug(e.target.value)}
                  className="mt-1 flex h-10 w-full rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-3 text-xs text-[#332725]"
                >
                  <option value="">None</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.slug}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="reel-cat" className="block text-xs font-semibold text-[#332725]">
                  Linked Category
                </label>
                <select
                  id="reel-cat"
                  value={linkedCategorySlug}
                  onChange={(e) => setLinkedCategorySlug(e.target.value)}
                  className="mt-1 flex h-10 w-full rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-3 text-xs text-[#332725]"
                >
                  <option value="">None</option>
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-6 rounded-md border border-[#EBDCD7] bg-[#FFF5F2] px-4 py-2.5 text-xs">
              <div className="flex items-center gap-2">
                <label htmlFor="reel-ord" className="font-semibold text-[#332725]">
                  Order:
                </label>
                <Input
                  id="reel-ord"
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
                Visible on Home Page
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
              <Button type="submit" disabled={saving || uploadingVideo}>
                {saving ? "Saving..." : editing ? "Update Reel" : "Publish Reel"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ImageCropModal
        open={cropOpen}
        onOpenChange={setCropOpen}
        file={cropFile}
        viewportType="reel"
        onCroppedUploaded={(url) => setThumbnailUrl(url)}
      />

      {/* Full Video Reel Preview Modal inside Admin */}
      <Dialog
        open={Boolean(previewReel)}
        onOpenChange={(open) => !open && setPreviewReel(null)}
      >
        <DialogContent className="w-fit max-w-[92vw] bg-[#FFFFFF] p-3 sm:max-w-[420px] sm:p-4">
          {previewReel && (
            <div className="flex flex-col items-center">
              <DialogTitle className="w-full pr-7 font-heading text-base font-medium text-[#332725] sm:text-lg">
                {previewReel.title}
              </DialogTitle>
              <DialogDescription className="w-full text-xs">
                Admin playback preview
              </DialogDescription>
              <div className="mt-3 flex w-fit max-w-full items-center justify-center overflow-hidden rounded-sm border border-[#EBDCD7]">
                {previewReel.videoUrl ? (
                  <video
                    key={previewReel.id}
                    src={resolveMediaUrl(previewReel.videoUrl)}
                    poster={resolveMediaUrl(previewReel.thumbnailUrl)}
                    controls
                    autoPlay
                    playsInline
                    className="block max-h-[68vh] w-auto max-w-full object-cover"
                  />
                ) : previewReel.thumbnailUrl ? (
                  <img
                    src={resolveMediaUrl(previewReel.thumbnailUrl)}
                    alt={previewReel.title}
                    className="block max-h-[68vh] w-auto max-w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[9/16] w-[240px] items-center justify-center bg-[#F9ECE8] text-xs text-[#6F5A56]">
                    No video uploaded for this reel yet.
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
