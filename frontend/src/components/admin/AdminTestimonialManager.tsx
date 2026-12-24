import { useState } from "react";
import { Image as ImageIcon, MessageSquareQuote, Pencil, Plus, Star, Trash2 } from "lucide-react";
import type { Testimonial } from "@/types/catalog";
import { api } from "@/lib/api";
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

interface AdminTestimonialManagerProps {
  testimonials: Testimonial[];
  onRefresh: () => Promise<void>;
}

export function AdminTestimonialManager({
  testimonials,
  onRefresh,
}: AdminTestimonialManagerProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);

  const [author, setAuthor] = useState("");
  const [city, setCity] = useState("");
  const [occasion, setOccasion] = useState("");
  const [quote, setQuote] = useState("");
  const [rating, setRating] = useState(5);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [displayOrder, setDisplayOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);

  const [cropOpen, setCropOpen] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [dragOverImg, setDragOverImg] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setAuthor("");
    setCity("Chennai");
    setOccasion("Wedding Return Gifts");
    setQuote("");
    setRating(5);
    setAvatarUrl("");
    setDisplayOrder(testimonials.length + 1);
    setIsActive(true);
    setError(null);
    setDialogOpen(true);
  };

  const openEdit = (t: Testimonial) => {
    setEditing(t);
    setAuthor(t.author);
    setCity(t.city);
    setOccasion(t.occasion);
    setQuote(t.quote);
    setRating(t.rating);
    setAvatarUrl(t.avatarUrl ?? "");
    setDisplayOrder(t.displayOrder ?? 1);
    setIsActive(t.isActive ?? true);
    setError(null);
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload: Partial<Testimonial> = {
        author: author.trim(),
        city: city.trim() || "India",
        occasion: occasion.trim() || "Celebration Return Gifts",
        quote: quote.trim(),
        rating: Math.min(5, Math.max(1, Number(rating) || 5)),
        avatarUrl: avatarUrl.trim() || undefined,
        displayOrder: Number(displayOrder) || 1,
        isActive,
      };
      if (editing) {
        await api.updateTestimonial(editing.id, payload);
      } else {
        await api.createTestimonial(payload);
      }
      await onRefresh();
      setDialogOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save testimonial.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-5 sm:flex-row sm:items-center">
        <div>
          <Badge variant="pink">Social Proof</Badge>
          <h2 className="mt-2 font-heading text-xl font-bold text-[#332725]">
            Customer Testimonials &amp; Reviews
          </h2>
          <p className="mt-1 text-xs text-[#6F5A56]">
            Add verified customer reviews, celebration occasions, star ratings, and optional event
            photos displayed in the home page marquee.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          Add Testimonial
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {testimonials.map((t) => (
          <div
            key={t.id}
            className="flex flex-col justify-between rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-5 shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 text-[#EAB308]">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} className="size-3.5 fill-[#EAB308]" />
                  ))}
                </div>
                <Badge variant={t.isActive !== false ? "default" : "outline"}>
                  {t.isActive !== false ? "Visible" : "Hidden"}
                </Badge>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#564441]">
                &ldquo;{t.quote}&rdquo;
              </p>

              <div className="mt-4 flex items-center gap-3 border-t border-[#EBDCD7] pt-3">
                {t.avatarUrl && (
                  <img
                    src={t.avatarUrl}
                    alt={t.author}
                    className="size-10 rounded-full border border-[#EBDCD7] object-cover"
                  />
                )}
                <div>
                  <div className="font-heading text-sm font-bold text-[#332725]">
                    {t.author} • {t.city}
                  </div>
                  <div className="text-[11px] text-[#6F5A56]">{t.occasion}</div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(t)}>
                <Pencil className="size-3.5" />
                Edit
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                className="text-[#B42318] hover:bg-[#FDF2F2]"
                onClick={async () => {
                  await api.deleteTestimonial(t.id);
                  await onRefresh();
                }}
                aria-label={`Delete testimonial by ${t.author}`}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogTitle className="flex items-center gap-2">
            <MessageSquareQuote className="size-4 text-[#593C3B]" />
            {editing ? "Edit Customer Testimonial" : "Add Customer Testimonial"}
          </DialogTitle>
          <DialogDescription className="mt-1">
            Publish verified customer feedback onto the storefront reviews carousel.
          </DialogDescription>

          <form onSubmit={handleSave} className="mt-4 space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="rev-author" className="block text-xs font-semibold text-[#332725]">
                  Customer Name *
                </label>
                <Input
                  id="rev-author"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g., Priya Natarajan"
                  className="mt-1"
                />
              </div>
              <div>
                <label htmlFor="rev-city" className="block text-xs font-semibold text-[#332725]">
                  City *
                </label>
                <Input
                  id="rev-city"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g., Chennai"
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="rev-occ" className="block text-xs font-semibold text-[#332725]">
                  Occasion *
                </label>
                <Input
                  id="rev-occ"
                  required
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  placeholder="e.g., Seemantham Return Gifts"
                  className="mt-1"
                />
              </div>
              <div>
                <label htmlFor="rev-rate" className="block text-xs font-semibold text-[#332725]">
                  Star Rating (1–5)
                </label>
                <Input
                  id="rev-rate"
                  type="number"
                  min={1}
                  max={5}
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value) || 5)}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <label htmlFor="rev-quote" className="block text-xs font-semibold text-[#332725]">
                Review Quote *
              </label>
              <textarea
                id="rev-quote"
                required
                rows={3}
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder="Customer feedback..."
                className="mt-1 w-full rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-3.5 py-2 text-xs text-[#564441] focus:border-[#593C3B] focus:outline-none"
              />
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverImg(true);
              }}
              onDragLeave={() => setDragOverImg(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverImg(false);
                const file = e.dataTransfer.files?.[0];
                if (file && file.type.startsWith("image/")) {
                  setCropFile(file);
                  setCropOpen(true);
                }
              }}
              className={`flex items-center justify-between gap-3 rounded-md border border-dashed p-3 transition-colors ${
                dragOverImg
                  ? "border-[#593C3B] bg-[#FFFFFF]"
                  : "border-[#593C3B]/40 bg-[#FFF5F2]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                {avatarUrl && (
                  <img
                    src={avatarUrl}
                    alt="Customer"
                    className="size-10 rounded-full border object-cover"
                  />
                )}
                <div>
                  <div className="text-xs font-semibold text-[#332725]">
                    Customer / Gift Photo (Drag &amp; Drop or Upload)
                  </div>
                  <div className="text-[11px] text-[#6F5A56]">4:3 Rectangle (Auto-WebP)</div>
                </div>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#EBDCD7] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#332725] hover:bg-[#FFFFFF]">
                <ImageIcon className="size-3.5" />
                Upload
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
            </div>

            <div className="flex items-center gap-5 text-xs">
              <div className="flex items-center gap-2">
                <label htmlFor="rev-ord" className="font-semibold text-[#332725]">
                  Order:
                </label>
                <Input
                  id="rev-ord"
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
                Visible on Storefront
              </label>
            </div>

            {error && (
              <div className="rounded-md border border-[#F3CACA] bg-[#FDF2F2] px-3 py-2 text-xs text-[#9B2C2C]">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : editing ? "Save Review" : "Publish Review"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ImageCropModal
        open={cropOpen}
        onOpenChange={setCropOpen}
        file={cropFile}
        viewportType="category"
        onCroppedUploaded={(url) => setAvatarUrl(url)}
      />
    </div>
  );
}
