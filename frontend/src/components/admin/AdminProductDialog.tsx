import { useEffect, useState } from "react";
import { Crop, Eye, ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import type { MainCategory, Product } from "@/types/catalog";
import { api } from "@/lib/api";
import { AdminPreviewModal } from "@/components/admin/AdminPreviewModal";
import { ImageCropModal } from "@/components/admin/ImageCropModal";
import { resolveMediaUrl } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface AdminProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: MainCategory[];
  editingProduct: Product | null;
  onSaved: () => Promise<void>;
}

const VISUAL_TYPES: Array<{ value: Product["visualType"]; label: string }> = [
  { value: "photocover-chocolate", label: "Photocover Chocolate" },
  { value: "chocolate-box", label: "Chocolate Box" },
  { value: "photo-frame", label: "Photo Frame" },
  { value: "resin-frame", label: "Resin Frame" },
  { value: "kids-kit", label: "Kids DIY Kit" },
  { value: "stationery-set", label: "Stationery Set" },
  { value: "potli-bag", label: "Potli Bag" },
  { value: "steel-gift", label: "Steel Utility Gift" },
  { value: "tamboolam-set", label: "Tamboolam Set" },
  { value: "brass-diya", label: "Brass Diya" },
  { value: "jewellery-box", label: "Jewellery Organiser" },
  { value: "gift-hamper", label: "Gift Hamper" },
  { value: "combo-set", label: "Combo Set" },
  { value: "gift-packaging", label: "Gift Packaging" },
];

export function AdminProductDialog({
  open,
  onOpenChange,
  categories,
  editingProduct,
  onSaved,
}: AdminProductDialogProps) {
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [categorySlug, setCategorySlug] = useState("chocolates-sweets");
  const [subcategorySlug, setSubcategorySlug] = useState("photocover-chocolates");
  const [price, setPrice] = useState<number>(95);
  const [compareAtPrice, setCompareAtPrice] = useState<string>("");
  const [unitLabel, setUnitLabel] = useState("per piece");
  const [minOrderQty, setMinOrderQty] = useState<number>(25);
  const [displayOrder, setDisplayOrder] = useState<number>(100);
  const [dispatchDays, setDispatchDays] = useState("2–4 business days");
  const [badgeText, setBadgeText] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [occasionsInput, setOccasionsInput] = useState("");
  const [highlightsInput, setHighlightsInput] = useState("");
  const [customOptionsInput, setCustomOptionsInput] = useState("");
  const [visualType, setVisualType] = useState<Product["visualType"]>("photocover-chocolate");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [secondaryImageUrl, setSecondaryImageUrl] = useState<string>("");
  const [bestseller, setBestseller] = useState(false);
  const [featured, setFeatured] = useState(true);
  const [customisable, setCustomisable] = useState(true);
  const [inStock, setInStock] = useState(true);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [cropTargetSlot, setCropTargetSlot] = useState<"primary" | "secondary">("primary");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingProduct) {
      setName(editingProduct.name);
      setSku(editingProduct.sku);
      setCategorySlug(editingProduct.categorySlug);
      setSubcategorySlug(editingProduct.subcategorySlug);
      setPrice(editingProduct.price);
      setCompareAtPrice(
        editingProduct.compareAtPrice ? String(editingProduct.compareAtPrice) : ""
      );
      setUnitLabel(editingProduct.unitLabel);
      setMinOrderQty(editingProduct.minOrderQty);
      setDisplayOrder(editingProduct.displayOrder ?? 100);
      setDispatchDays(editingProduct.dispatchDays);
      setBadgeText(editingProduct.badgeText ?? "");
      setShortDescription(editingProduct.shortDescription);
      setDescription(editingProduct.description);
      setOccasionsInput(editingProduct.occasionSlugs.join(", "));
      setHighlightsInput(editingProduct.highlights.join("\n"));
      setCustomOptionsInput(editingProduct.customisationOptions.join(", "));
      setVisualType(editingProduct.visualType);
      setImageUrl(editingProduct.imageUrl ?? "");
      setSecondaryImageUrl(editingProduct.secondaryImageUrl ?? "");
      setBestseller(editingProduct.bestseller);
      setFeatured(editingProduct.featured);
      setCustomisable(editingProduct.customisable);
      setInStock(editingProduct.inStock);
    } else {
      const defaultCat = categories[0]?.slug ?? "chocolates-sweets";
      const defaultSub = categories[0]?.subcategories[0]?.slug ?? "photocover-chocolates";
      setName("");
      setSku("");
      setCategorySlug(defaultCat);
      setSubcategorySlug(defaultSub);
      setPrice(95);
      setCompareAtPrice("");
      setUnitLabel("per piece");
      setMinOrderQty(25);
      setDisplayOrder(1);
      setDispatchDays("2–4 business days");
      setBadgeText("");
      setShortDescription("");
      setDescription("");
      setOccasionsInput("birthday-celebrations, wedding-functions");
      setHighlightsInput("Customised event tag included\nProtective pan-India transit packaging");
      setCustomOptionsInput("Upload Custom Photo, Name & Event Date");
      setVisualType("photocover-chocolate");
      setImageUrl("");
      setSecondaryImageUrl("");
      setBestseller(false);
      setFeatured(true);
      setCustomisable(true);
      setInStock(true);
    }
  }, [open, editingProduct, categories]);

  const activeCat = categories.find((c) => c.slug === categorySlug);

  const handleFileUpload = async (file: File, slot: "primary" | "secondary") => {
    setError(null);
    setUploadingImage(true);
    try {
      const res = await api.uploadProductImage(file);
      if (slot === "primary") {
        setImageUrl(res.imageUrl);
      } else {
        setSecondaryImageUrl(res.imageUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload: Partial<Product> = {
        name: name.trim(),
        sku: sku.trim() || undefined,
        categorySlug,
        subcategorySlug,
        price: Number(price),
        compareAtPrice: compareAtPrice ? Number(compareAtPrice) : undefined,
        unitLabel: unitLabel.trim() || "per piece",
        minOrderQty: Math.max(1, Number(minOrderQty) || 1),
        displayOrder: Math.max(1, Number(displayOrder) || 1),
        dispatchDays: dispatchDays.trim(),
        badgeText: badgeText.trim() || undefined,
        shortDescription: shortDescription.trim(),
        description: description.trim() || shortDescription.trim(),
        occasionSlugs: occasionsInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        highlights: highlightsInput
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        customisationOptions: customOptionsInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        visualType,
        imageUrl: imageUrl.trim() || undefined,
        secondaryImageUrl: secondaryImageUrl.trim() || undefined,
        bestseller,
        featured,
        customisable,
        inStock,
      };

      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
      } else {
        await api.createProduct(payload);
      }
      await onSaved();
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogTitle>
          {editingProduct ? `Edit Product — ${editingProduct.sku}` : "Upload New Return Gift"}
        </DialogTitle>
        <DialogDescription className="mt-1">
          Upload a real product photo and configure pricing, minimum order quantity, category
          placement, and customisation options.
        </DialogDescription>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* 2-Image Upload Dropzones (Primary + Hover/Auto-Cycle) */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {/* Slot 1: Primary Image */}
            <div className="rounded-lg border border-dashed border-[#5B1842]/35 bg-[#FDFBF7] p-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#E8DDD7] bg-white">
                  {imageUrl ? (
                    <img
                      src={resolveMediaUrl(imageUrl)}
                      alt="Primary preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="size-6 text-[#6B7280]" />
                  )}
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="text-xs font-bold text-[#461133]">
                    Image 1 (Main View)
                  </div>
                  <div className="text-[11px] text-[#6B7280]">
                    Best: 800 × 800 px (Auto-WebP)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#5B1842] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#461133]">
                      {uploadingImage ? <Loader2 className="size-3 animate-spin" /> : <UploadCloud className="size-3" />}
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        disabled={uploadingImage}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void handleFileUpload(file, "primary");
                        }}
                      />
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#E8DDD7] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#461133] hover:bg-[#F8ECE8]">
                      <Crop className="size-3" />
                      Crop
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setCropTargetSlot("primary");
                            setCropFile(file);
                            setCropOpen(true);
                          }
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {imageUrl && (
                      <button
                        type="button"
                        onClick={() => setImageUrl("")}
                        className="text-[11px] font-semibold text-red-600 hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Slot 2: Secondary Hover / Mobile Auto-Cycle Image */}
            <div className="rounded-lg border border-dashed border-[#D4A437]/60 bg-[#FDFBF7] p-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#E8DDD7] bg-white">
                  {secondaryImageUrl ? (
                    <img
                      src={resolveMediaUrl(secondaryImageUrl)}
                      alt="Hover preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="size-6 text-[#6B7280]" />
                  )}
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="text-xs font-bold text-[#461133]">
                    Image 2 (Hover / Mobile Auto)
                  </div>
                  <div className="text-[11px] text-[#6B7280]">
                    Best: 800 × 800 px (Auto-WebP)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#5B1842] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#461133]">
                      {uploadingImage ? <Loader2 className="size-3 animate-spin" /> : <UploadCloud className="size-3" />}
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        disabled={uploadingImage}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void handleFileUpload(file, "secondary");
                        }}
                      />
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#E8DDD7] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#461133] hover:bg-[#F8ECE8]">
                      <Crop className="size-3" />
                      Crop
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setCropTargetSlot("secondary");
                            setCropFile(file);
                            setCropOpen(true);
                          }
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {secondaryImageUrl && (
                      <button
                        type="button"
                        onClick={() => setSecondaryImageUrl("")}
                        className="text-[11px] font-semibold text-red-600 hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="adm-name" className="block text-xs font-semibold text-[#1D2938]">
                Product Name *
              </label>
              <Input
                id="adm-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Gold Foil Photocover Chocolate Bar"
                className="mt-1"
              />
            </div>
            <div>
              <label htmlFor="adm-sku" className="block text-xs font-semibold text-[#1D2938]">
                SKU Code (Auto if blank)
              </label>
              <Input
                id="adm-sku"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="SRG-PC-101"
                className="mt-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div>
              <label htmlFor="adm-cat" className="block text-xs font-semibold text-[#1D2938]">
                Main Category *
              </label>
              <select
                id="adm-cat"
                value={categorySlug}
                onChange={(e) => {
                  const nextCat = e.target.value;
                  setCategorySlug(nextCat);
                  const found = categories.find((c) => c.slug === nextCat);
                  setSubcategorySlug(found?.subcategories[0]?.slug ?? "general");
                }}
                className="mt-1 flex h-10 w-full rounded-md border border-[#E2E5E8] bg-white px-3 text-xs text-[#1D2938]"
              >
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="adm-sub" className="block text-xs font-semibold text-[#1D2938]">
                Sub-Category *
              </label>
              <select
                id="adm-sub"
                value={subcategorySlug}
                onChange={(e) => setSubcategorySlug(e.target.value)}
                className="mt-1 flex h-10 w-full rounded-md border border-[#E2E5E8] bg-white px-3 text-xs text-[#1D2938]"
              >
                {(activeCat?.subcategories ?? []).map((sub) => (
                  <option key={sub.slug} value={sub.slug}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="adm-visual" className="block text-xs font-semibold text-[#1D2938]">
                Fallback Vector Style
              </label>
              <select
                id="adm-visual"
                value={visualType}
                onChange={(e) => setVisualType(e.target.value as Product["visualType"])}
                className="mt-1 flex h-10 w-full rounded-md border border-[#E2E5E8] bg-white px-3 text-xs text-[#1D2938]"
              >
                {VISUAL_TYPES.map((vt) => (
                  <option key={vt.value} value={vt.value}>
                    {vt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            <div>
              <label htmlFor="adm-price" className="block text-xs font-semibold text-[#1D2938]">
                Price (INR) *
              </label>
              <Input
                id="adm-price"
                type="number"
                min={1}
                required
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="mt-1"
              />
            </div>
            <div>
              <label htmlFor="adm-mrp" className="block text-xs font-semibold text-[#1D2938]">
                Compare At (MRP)
              </label>
              <Input
                id="adm-mrp"
                type="number"
                min={0}
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="Optional"
                className="mt-1"
              />
            </div>
            <div>
              <label htmlFor="adm-moq" className="block text-xs font-semibold text-[#1D2938]">
                Min Order Qty *
              </label>
              <Input
                id="adm-moq"
                type="number"
                min={1}
                required
                value={minOrderQty}
                onChange={(e) => setMinOrderQty(Number(e.target.value))}
                className="mt-1"
              />
            </div>
            <div>
              <label htmlFor="adm-unit" className="block text-xs font-semibold text-[#1D2938]">
                Unit Label
              </label>
              <Input
                id="adm-unit"
                value={unitLabel}
                onChange={(e) => setUnitLabel(e.target.value)}
                placeholder="per piece / per set"
                className="mt-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div>
              <label htmlFor="adm-dispatch" className="block text-xs font-semibold text-[#1D2938]">
                Dispatch Timeline
              </label>
              <Input
                id="adm-dispatch"
                value={dispatchDays}
                onChange={(e) => setDispatchDays(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label htmlFor="adm-order" className="block text-xs font-semibold text-[#1D2938]">
                Display Order (1 = First)
              </label>
              <Input
                id="adm-order"
                type="number"
                min={1}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value) || 1)}
                className="mt-1"
              />
            </div>
            <div>
              <label htmlFor="adm-badge" className="block text-xs font-semibold text-[#1D2938]">
                Highlight Badge (Optional)
              </label>
              <Input
                id="adm-badge"
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
                placeholder="e.g., Signature Bestseller, Wedding Favourite"
                className="mt-1"
              />
            </div>
          </div>

          <div>
            <label htmlFor="adm-short" className="block text-xs font-semibold text-[#1D2938]">
              Short Description *
            </label>
            <Input
              id="adm-short"
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Concise 1-line summary shown on product cards"
              className="mt-1"
            />
          </div>

          <div>
            <label htmlFor="adm-desc" className="block text-xs font-semibold text-[#1D2938]">
              Full Description
            </label>
            <textarea
              id="adm-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed materials, dimensions, and customisation notes"
              className="mt-1 w-full rounded-md border border-[#E2E5E8] bg-white px-3.5 py-2 text-sm text-[#1D2938] focus:border-[#25364A] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="adm-occ" className="block text-xs font-semibold text-[#1D2938]">
                Occasion Slugs (comma-separated)
              </label>
              <Input
                id="adm-occ"
                value={occasionsInput}
                onChange={(e) => setOccasionsInput(e.target.value)}
                placeholder="birthday-celebrations, seemantham, wedding"
                className="mt-1 text-xs"
              />
            </div>
            <div>
              <label htmlFor="adm-cust" className="block text-xs font-semibold text-[#1D2938]">
                Customisation Options (comma-separated)
              </label>
              <Input
                id="adm-cust"
                value={customOptionsInput}
                onChange={(e) => setCustomOptionsInput(e.target.value)}
                className="mt-1 text-xs"
              />
            </div>
          </div>

          <div>
            <label htmlFor="adm-high" className="block text-xs font-semibold text-[#1D2938]">
              Key Highlights (one per line)
            </label>
            <textarea
              id="adm-high"
              rows={2}
              value={highlightsInput}
              onChange={(e) => setHighlightsInput(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#E2E5E8] bg-white px-3.5 py-2 text-xs text-[#1D2938] focus:border-[#25364A] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-5 rounded-md border border-[#E2E5E8] bg-[#FAF9F6] px-4 py-3 text-xs font-medium text-[#1D2938]">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="size-4 accent-[#25364A]"
              />
              Featured on Home Page
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={bestseller}
                onChange={(e) => setBestseller(e.target.checked)}
                className="size-4 accent-[#25364A]"
              />
              Bestseller
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={customisable}
                onChange={(e) => setCustomisable(e.target.checked)}
                className="size-4 accent-[#25364A]"
              />
              Customisable
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                className="size-4 accent-[#25364A]"
              />
              In Stock
            </label>
          </div>

          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPreviewOpen(true)}
            >
              <Eye className="size-4" />
              Preview Card
            </Button>
            <div className="flex gap-2.5">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving || uploadingImage}>
                {saving ? "Saving Product..." : editingProduct ? "Save Changes" : "Publish Product"}
              </Button>
            </div>
          </div>
        </form>

        <AdminPreviewModal
          open={previewOpen}
          onOpenChange={setPreviewOpen}
          target={{
            mode: "product",
            product: {
              id: editingProduct?.id ?? "preview-product",
              slug: editingProduct?.slug ?? "preview-product",
              sku: sku.trim() || "SRG-PREVIEW",
              name: name.trim() || "Untitled Return Gift",
              categorySlug,
              subcategorySlug,
              occasionSlugs: occasionsInput
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
              shortDescription: shortDescription.trim(),
              description: description.trim(),
              price: Number(price) || 0,
              compareAtPrice: compareAtPrice ? Number(compareAtPrice) : undefined,
              unitLabel: unitLabel.trim() || "per piece",
              minOrderQty: Math.max(1, Number(minOrderQty) || 1),
              customisable,
              customisationOptions: customOptionsInput
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
              bestseller,
              featured,
              rating: editingProduct?.rating ?? 4.9,
              reviewCount: editingProduct?.reviewCount ?? 42,
              dispatchDays: dispatchDays.trim() || "2–4 business days",
              imageUrl: imageUrl.trim() || undefined,
              secondaryImageUrl: secondaryImageUrl.trim() || undefined,
              visualType,
              badgeText: badgeText.trim() || undefined,
              highlights: highlightsInput
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean),
              stockQty: editingProduct?.stockQty ?? 100,
              displayOrder: Math.max(1, Number(displayOrder) || 1),
              inStock,
            },
          }}
        />

        <ImageCropModal
          open={cropOpen}
          onOpenChange={setCropOpen}
          file={cropFile}
          viewportType="product"
          onCroppedUploaded={(url) => {
            if (cropTargetSlot === "primary") {
              setImageUrl(url);
            } else {
              setSecondaryImageUrl(url);
            }
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
