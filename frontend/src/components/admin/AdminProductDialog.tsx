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

const CATEGORY_VISUAL_FALLBACK: Record<string, Product["visualType"]> = {
  "chocolates-sweets": "photocover-chocolate",
  "personalised-gifts": "photo-frame",
  "kids-return-gifts": "kids-kit",
  "stationery-gifts": "stationery-set",
  "bags-and-pouches": "potli-bag",
  "kitchen-and-household-gifts": "steel-gift",
  "traditional-and-religious-gifts": "tamboolam-set",
  "resin-and-handmade-gifts": "resin-frame",
  "jewellery-and-accessories": "jewellery-box",
  "premium-gift-hampers": "gift-hamper",
  "combo-sets": "combo-set",
  "gift-packaging": "gift-packaging",
  "shop-by-occasion": "brass-diya",
};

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
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [hoverImageUrl, setHoverImageUrl] = useState<string>("");
  const [bestseller, setBestseller] = useState(false);
  const [featured, setFeatured] = useState(true);
  const [customisable, setCustomisable] = useState(true);
  const [inStock, setInStock] = useState(true);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [dragOverGallery, setDragOverGallery] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [cropInitialUrl, setCropInitialUrl] = useState<string | null>(null);
  const [editingImageIdx, setEditingImageIdx] = useState<number | null>(null);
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
      const initialGallery = Array.from(
        new Set(
          [
            editingProduct.imageUrl,
            ...(editingProduct.images ?? []),
            editingProduct.secondaryImageUrl,
          ].filter((u): u is string => Boolean(u && u.trim()))
        )
      );
      setGalleryImages(initialGallery);
      setHoverImageUrl(
        editingProduct.secondaryImageUrl?.trim() || initialGallery[1] || ""
      );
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
      setGalleryImages([]);
      setHoverImageUrl("");
      setBestseller(false);
      setFeatured(true);
      setCustomisable(true);
      setInStock(true);
    }
  }, [open, editingProduct, categories]);

  const resolvedCatSlug = categories.some((c) => c.slug === categorySlug)
    ? categorySlug
    : categories[0]?.slug ?? "";
  const activeCat = categories.find((c) => c.slug === resolvedCatSlug);

  // Flatten direct + nested sub-categories so every sub-category is always selectable
  const flattenedSubs: Array<{ slug: string; name: string }> = [];
  const collectSubs = (nodes: NonNullable<typeof activeCat>["subcategories"], prefix = "") => {
    for (const node of nodes) {
      flattenedSubs.push({
        slug: node.slug,
        name: prefix ? `${prefix} › ${node.name}` : node.name,
      });
      if (node.children?.length) {
        collectSubs(node.children, node.name);
      }
    }
  };
  if (activeCat?.subcategories?.length) {
    collectSubs(activeCat.subcategories);
  }

  const resolvedSubSlug =
    flattenedSubs.length === 0
      ? "general"
      : flattenedSubs.some((s) => s.slug === subcategorySlug)
        ? subcategorySlug
        : flattenedSubs[0].slug;

  useEffect(() => {
    if (!open) return;
    if (resolvedCatSlug && resolvedCatSlug !== categorySlug) {
      setCategorySlug(resolvedCatSlug);
    }
    if (resolvedSubSlug !== subcategorySlug) {
      setSubcategorySlug(resolvedSubSlug);
    }
  }, [open, resolvedCatSlug, categorySlug, resolvedSubSlug, subcategorySlug]);

  const addUploadedImageUrl = (url: string) => {
    setGalleryImages((prev) => {
      if (prev.includes(url)) return prev;
      const next = [...prev, url];
      // Default 2nd image as hover preview if no hover image ticked yet
      if (next.length === 2 && !hoverImageUrl) {
        setHoverImageUrl(url);
      }
      return next;
    });
  };

  const replaceImageAtIndex = (index: number, newUrl: string) => {
    setGalleryImages((prev) => {
      const oldUrl = prev[index];
      const next = prev.map((item, i) => (i === index ? newUrl : item));
      if (oldUrl && hoverImageUrl === oldUrl) {
        setHoverImageUrl(newUrl);
      }
      return Array.from(new Set(next));
    });
  };

  const handleReplaceFileAtIndex = async (file: File, index: number) => {
    setError(null);
    setUploadingImage(true);
    try {
      const res = await api.uploadProductImage(file);
      replaceImageAtIndex(index, res.imageUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image replacement failed.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleMultiFileUpload = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;
    setError(null);
    setUploadingImage(true);
    try {
      for (const file of fileArray) {
        const res = await api.uploadProductImage(file);
        addUploadedImageUrl(res.imageUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = (url: string) => {
    setGalleryImages((prev) => {
      const next = prev.filter((item) => item !== url);
      if (hoverImageUrl === url) {
        setHoverImageUrl(next[1] ?? "");
      }
      return next;
    });
  };

  const handleSetMainImage = (url: string) => {
    setGalleryImages((prev) => [url, ...prev.filter((item) => item !== url)]);
    if (hoverImageUrl === url) {
      const alt = galleryImages.find((item) => item !== url);
      setHoverImageUrl(alt ?? "");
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
        categorySlug: resolvedCatSlug,
        subcategorySlug: resolvedSubSlug,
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
        imageUrl: galleryImages[0] || undefined,
        secondaryImageUrl: hoverImageUrl || undefined,
        images: galleryImages,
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
          {/* Multi-Image Gallery + Drag & Drop + Hover Selection + Mobile Auto-Cycle */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverGallery(true);
            }}
            onDragLeave={() => setDragOverGallery(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOverGallery(false);
              if (e.dataTransfer.files?.length) {
                void handleMultiFileUpload(e.dataTransfer.files);
              }
            }}
            className={`rounded-lg border border-dashed p-4 transition-colors ${
              dragOverGallery
                ? "border-[#593C3B] bg-[#FFFFFF]"
                : "border-[#593C3B]/30 bg-[#FFF5F2]"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div>
                <div className="text-xs font-bold text-[#332725]">
                  Product Images ({galleryImages.length} uploaded • Auto-WebP)
                </div>
                <p className="mt-0.5 text-[11px] text-[#6F5A56]">
                  Image #1 is the Main photo. Tick <strong>Hover Image</strong> on any photo
                  to show it when cursor hovers on Desktop. On Mobile, all images rotate
                  automatically.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-[#593C3B] px-3 py-1.5 text-[11px] font-semibold text-[#FFF5F2] hover:bg-[#432C2B]">
                  {uploadingImage ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <UploadCloud className="size-3.5" />
                  )}
                  + Add Images
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    disabled={uploadingImage}
                    onChange={(e) => {
                      if (e.target.files) {
                        void handleMultiFileUpload(e.target.files);
                      }
                      e.target.value = "";
                    }}
                  />
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#EBDCD7] bg-[#FFFFFF] px-3 py-1.5 text-[11px] font-semibold text-[#332725] hover:bg-[#FFFFFF]">
                  <Crop className="size-3.5" />
                  Crop &amp; Add
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setEditingImageIdx(null);
                        setCropInitialUrl(null);
                        setCropFile(file);
                        setCropOpen(true);
                      }
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>

            {galleryImages.length === 0 ? (
              <div className="mt-3 flex flex-col items-center justify-center rounded-md border border-[#EBDCD7] bg-[#FFFFFF] py-6 text-center">
                <ImagePlus className="size-6 text-[#6F5A56]" />
                <p className="mt-1.5 text-xs text-[#6F5A56]">
                  <strong>Drag &amp; drop product photos here</strong>, or click{" "}
                  <strong>+ Add Images</strong> / <strong>Crop &amp; Add</strong> (4:3 auto-WebP).
                </p>
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {galleryImages.map((url, idx) => {
                  const isMain = idx === 0;
                  const isHover = hoverImageUrl === url;
                  return (
                    <div
                      key={`${url}-${idx}`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setDragOverGallery(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file && file.type.startsWith("image/")) {
                          void handleReplaceFileAtIndex(file, idx);
                        }
                      }}
                      title="Drag & drop a new image onto this card to replace it"
                      className="flex flex-col justify-between rounded-md border border-[#EBDCD7] bg-[#FFFFFF] p-2.5 shadow-xs transition-colors hover:border-[#593C3B]/40"
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="relative size-16 shrink-0 overflow-hidden rounded border border-[#EBDCD7] bg-[#FFF5F2]">
                          <img
                            src={resolveMediaUrl(url)}
                            alt={`Product photo ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute top-0.5 left-0.5 rounded bg-[#332725]/75 border border-[#593C3B]/35 px-1 py-0.5 text-[9px] font-bold text-[#593C3B]">
                            {isMain ? "Main" : `#${idx + 1}`}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#332725]">
                            <input
                              type="checkbox"
                              checked={isHover}
                              onChange={(e) =>
                                setHoverImageUrl(e.target.checked ? url : "")
                              }
                              className="size-3.5 accent-[#593C3B]"
                            />
                            Hover Image (2nd)
                          </label>

                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingImageIdx(idx);
                                setCropFile(null);
                                setCropInitialUrl(resolveMediaUrl(url) ?? url);
                                setCropOpen(true);
                              }}
                              className="inline-flex cursor-pointer items-center gap-0.5 text-[10px] font-semibold text-[#593C3B] hover:underline"
                            >
                              <Crop className="size-3" />
                              Edit Crop
                            </button>
                            <label className="inline-flex cursor-pointer items-center gap-0.5 text-[10px] font-semibold text-[#593C3B] hover:underline">
                              <UploadCloud className="size-3" />
                              Replace
                              <input
                                type="file"
                                accept="image/*"
                                className="sr-only"
                                disabled={uploadingImage}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) void handleReplaceFileAtIndex(file, idx);
                                  e.target.value = "";
                                }}
                              />
                            </label>
                            {!isMain && (
                              <button
                                type="button"
                                onClick={() => handleSetMainImage(url)}
                                className="cursor-pointer text-[10px] font-semibold text-[#593C3B] hover:underline"
                              >
                                Make Main
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(url)}
                              aria-label={`Remove image ${idx + 1}`}
                              className="inline-flex cursor-pointer items-center gap-0.5 text-[10px] font-semibold text-red-400 hover:underline"
                            >
                              <Trash2 className="size-3" />
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="adm-name" className="block text-xs font-semibold text-[#332725]">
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
              <label htmlFor="adm-sku" className="block text-xs font-semibold text-[#332725]">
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

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="adm-cat" className="block text-xs font-semibold text-[#332725]">
                Main Category *
              </label>
              <select
                id="adm-cat"
                value={resolvedCatSlug}
                onChange={(e) => {
                  const nextCat = e.target.value;
                  setCategorySlug(nextCat);
                  if (!editingProduct) {
                    setVisualType(CATEGORY_VISUAL_FALLBACK[nextCat] ?? "combo-set");
                  }
                  const found = categories.find((c) => c.slug === nextCat);
                  setSubcategorySlug(found?.subcategories[0]?.slug ?? "general");
                }}
                className="mt-1 flex h-10 w-full rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-3 text-xs text-[#332725]"
              >
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="adm-sub" className="block text-xs font-semibold text-[#332725]">
                Sub-Category *
              </label>
              <select
                id="adm-sub"
                value={resolvedSubSlug}
                onChange={(e) => setSubcategorySlug(e.target.value)}
                className="mt-1 flex h-10 w-full rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-3 text-xs text-[#332725]"
              >
                {flattenedSubs.length === 0 ? (
                  <option value="general">General (Add sub-categories in Categories tab)</option>
                ) : (
                  flattenedSubs.map((sub) => (
                    <option key={sub.slug} value={sub.slug}>
                      {sub.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            <div>
              <label htmlFor="adm-price" className="block text-xs font-semibold text-[#332725]">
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
              <label htmlFor="adm-mrp" className="block text-xs font-semibold text-[#332725]">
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
              <label htmlFor="adm-moq" className="block text-xs font-semibold text-[#332725]">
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
              <label htmlFor="adm-unit" className="block text-xs font-semibold text-[#332725]">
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
              <label htmlFor="adm-dispatch" className="block text-xs font-semibold text-[#332725]">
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
              <label htmlFor="adm-order" className="block text-xs font-semibold text-[#332725]">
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
              <label htmlFor="adm-badge" className="block text-xs font-semibold text-[#332725]">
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
            <label htmlFor="adm-short" className="block text-xs font-semibold text-[#332725]">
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
            <label htmlFor="adm-desc" className="block text-xs font-semibold text-[#332725]">
              Full Description
            </label>
            <textarea
              id="adm-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed materials, dimensions, and customisation notes"
              className="mt-1 w-full rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#332725] focus:border-[#593C3B] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="adm-occ" className="block text-xs font-semibold text-[#332725]">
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
              <label htmlFor="adm-cust" className="block text-xs font-semibold text-[#332725]">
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
            <label htmlFor="adm-high" className="block text-xs font-semibold text-[#332725]">
              Key Highlights (one per line)
            </label>
            <textarea
              id="adm-high"
              rows={2}
              value={highlightsInput}
              onChange={(e) => setHighlightsInput(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-3.5 py-2 text-xs text-[#332725] focus:border-[#593C3B] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-5 rounded-md border border-[#EBDCD7] bg-[#FFF5F2] px-4 py-3 text-xs font-medium text-[#332725]">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="size-4 accent-[#593C3B]"
              />
              Featured on Home Page
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={bestseller}
                onChange={(e) => setBestseller(e.target.checked)}
                className="size-4 accent-[#593C3B]"
              />
              Bestseller
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={customisable}
                onChange={(e) => setCustomisable(e.target.checked)}
                className="size-4 accent-[#593C3B]"
              />
              Customisable
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                className="size-4 accent-[#593C3B]"
              />
              In Stock
            </label>
          </div>

          {error && (
            <div className="rounded-md border border-red-500/35 bg-[#2A1515] px-3 py-2 text-xs text-red-300">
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
              imageUrl: galleryImages[0] || undefined,
              secondaryImageUrl: hoverImageUrl || undefined,
              images: galleryImages,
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
          onOpenChange={(isOpen) => {
            setCropOpen(isOpen);
            if (!isOpen) {
              setEditingImageIdx(null);
              setCropInitialUrl(null);
              setCropFile(null);
            }
          }}
          file={cropFile}
          initialImageUrl={cropInitialUrl}
          viewportType="product"
          onCroppedUploaded={(url) => {
            if (editingImageIdx !== null) {
              replaceImageAtIndex(editingImageIdx, url);
            } else {
              addUploadedImageUrl(url);
            }
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
