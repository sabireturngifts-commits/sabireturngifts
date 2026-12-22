import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Crop,
  Loader2,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import type { PhotocoverCategory, PhotocoverProduct } from "@/types/catalog";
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
import { cn, formatINR, resolveMediaUrl } from "@/lib/utils";

interface AdminPhotocoverManagerProps {
  categories: Array<PhotocoverCategory & { productCount?: number }>;
  products: PhotocoverProduct[];
  onRefresh: () => Promise<void>;
}

export function AdminPhotocoverManager({
  categories,
  products,
  onRefresh,
}: AdminPhotocoverManagerProps) {
  const [sectionView, setSectionView] = useState<"products" | "categories">("categories");
  const [filterSubSlug, setFilterSubSlug] = useState<string>("all");
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Sub-category modal state
  const [catDialogOpen, setCatDialogOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<PhotocoverCategory | null>(null);
  const [catName, setCatName] = useState("");
  const [catTagline, setCatTagline] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catImg, setCatImg] = useState("");
  const [catActive, setCatActive] = useState(true);
  const [savingCat, setSavingCat] = useState(false);

  // Product modal state
  const [prodDialogOpen, setProdDialogOpen] = useState(false);
  const [editingProd, setEditingProd] = useState<PhotocoverProduct | null>(null);
  const [pName, setPName] = useState("");
  const [pSku, setPSku] = useState("");
  const [pSubSlug, setPSubSlug] = useState("");
  const [pPrice, setPPrice] = useState<number>(85);
  const [pMrp, setPMrp] = useState<string>("");
  const [pUnit, setPUnit] = useState("per bar");
  const [pMoq, setPMoq] = useState<number>(10);
  const [pBadge, setPBadge] = useState("");
  const [pShortDesc, setPShortDesc] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pStock, setPStock] = useState<number>(250);
  const [pActive, setPActive] = useState(true);
  const [pImages, setPImages] = useState<string[]>([]);
  const [pHoverUrl, setPHoverUrl] = useState("");
  const [savingProd, setSavingProd] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  // Crop modal state
  const [cropOpen, setCropOpen] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [cropInitialUrl, setCropInitialUrl] = useState<string | null>(null);
  const [cropMode, setCropMode] = useState<"cat" | "prod-add" | "prod-edit">("prod-add");
  const [cropProdIdx, setCropProdIdx] = useState<number | null>(null);

  const openCreateCat = () => {
    setEditingCat(null);
    setCatName("");
    setCatTagline("");
    setCatDesc("");
    setCatImg("");
    setCatActive(true);
    setCatDialogOpen(true);
  };

  const openEditCat = (cat: PhotocoverCategory) => {
    setEditingCat(cat);
    setCatName(cat.name);
    setCatTagline(cat.tagline || "");
    setCatDesc(cat.description || "");
    setCatImg(cat.imageUrl || "");
    setCatActive(cat.isActive !== false);
    setCatDialogOpen(true);
  };

  const handleSaveCat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setSavingCat(true);
    setStatusMsg(null);
    try {
      if (editingCat) {
        await api.updatePhotocoverCategory(editingCat.id, {
          name: catName.trim(),
          tagline: catTagline.trim(),
          description: catDesc.trim(),
          imageUrl: catImg.trim() || undefined,
          isActive: catActive,
        });
        setStatusMsg({ type: "ok", text: `Updated sub-category "${catName.trim()}".` });
      } else {
        await api.createPhotocoverCategory({
          name: catName.trim(),
          tagline: catTagline.trim(),
          description: catDesc.trim(),
          imageUrl: catImg.trim() || undefined,
          isActive: catActive,
        });
        setStatusMsg({ type: "ok", text: `Created sub-category "${catName.trim()}".` });
      }
      setCatDialogOpen(false);
      await onRefresh();
    } catch (err) {
      setStatusMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save sub-category.",
      });
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCat = async (cat: PhotocoverCategory) => {
    if (
      !window.confirm(
        `Delete "${cat.name}" and its photocover products inside this sub-category?`
      )
    ) {
      return;
    }
    setStatusMsg(null);
    try {
      await api.deletePhotocoverCategory(cat.id);
      setStatusMsg({ type: "ok", text: `Deleted "${cat.name}".` });
      await onRefresh();
    } catch (err) {
      setStatusMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to delete sub-category.",
      });
    }
  };

  const handleMoveCat = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= categories.length) return;
    const next = [...categories];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    await api.reorderPhotocoverCategories(next.map((c) => c.id));
    await onRefresh();
  };

  const openCreateProd = () => {
    setEditingProd(null);
    setPName("");
    setPSku("");
    setPSubSlug(filterSubSlug !== "all" ? filterSubSlug : categories[0]?.slug ?? "");
    setPPrice(85);
    setPMrp("");
    setPUnit("per bar");
    setPMoq(10);
    setPBadge("CUSTOM PHOTO");
    setPShortDesc("");
    setPDesc("");
    setPStock(250);
    setPActive(true);
    setPImages([]);
    setPHoverUrl("");
    setProdDialogOpen(true);
  };

  const openEditProd = (prod: PhotocoverProduct) => {
    setEditingProd(prod);
    setPName(prod.name);
    setPSku(prod.sku);
    setPSubSlug(prod.subcategorySlug);
    setPPrice(prod.price);
    setPMrp(prod.compareAtPrice ? String(prod.compareAtPrice) : "");
    setPUnit(prod.unitLabel);
    setPMoq(prod.minOrderQty);
    setPBadge(prod.badgeText || "");
    setPShortDesc(prod.shortDescription);
    setPDesc(prod.description);
    setPStock(prod.stockQty);
    setPActive(prod.isActive !== false);
    const gallery = Array.from(
      new Set([prod.imageUrl, ...(prod.images ?? [])].filter((u): u is string => Boolean(u)))
    );
    setPImages(gallery);
    setPHoverUrl(prod.secondaryImageUrl || "");
    setProdDialogOpen(true);
  };

  const handleSaveProd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !pSubSlug) return;
    setSavingProd(true);
    setStatusMsg(null);
    try {
      const payload: Partial<PhotocoverProduct> = {
        name: pName.trim(),
        sku: pSku.trim() || undefined,
        subcategorySlug: pSubSlug,
        price: Number(pPrice) || 50,
        compareAtPrice: pMrp ? Number(pMrp) : undefined,
        unitLabel: pUnit.trim() || "per bar",
        minOrderQty: Math.max(1, Number(pMoq) || 1),
        badgeText: pBadge.trim() || undefined,
        shortDescription: pShortDesc.trim(),
        description: pDesc.trim() || pShortDesc.trim(),
        stockQty: Math.max(0, Number(pStock) || 0),
        isActive: pActive,
        imageUrl: pImages[0] || "",
        secondaryImageUrl: pHoverUrl || "",
        images: pImages,
      };
      if (editingProd) {
        await api.updatePhotocoverProduct(editingProd.id, payload);
        setStatusMsg({ type: "ok", text: `Updated "${pName.trim()}".` });
      } else {
        await api.createPhotocoverProduct(payload);
        setStatusMsg({ type: "ok", text: `Added "${pName.trim()}".` });
      }
      setProdDialogOpen(false);
      await onRefresh();
    } catch (err) {
      setStatusMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save photocover product.",
      });
    } finally {
      setSavingProd(false);
    }
  };

  const handleDeleteProd = async (prod: PhotocoverProduct) => {
    if (!window.confirm(`Delete photocover product "${prod.name}"?`)) return;
    setStatusMsg(null);
    try {
      await api.deletePhotocoverProduct(prod.id);
      setStatusMsg({ type: "ok", text: `Deleted "${prod.name}".` });
      await onRefresh();
    } catch (err) {
      setStatusMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to delete product.",
      });
    }
  };

  const handleUploadProdFiles = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (list.length === 0) return;
    setUploadingImg(true);
    try {
      const urls: string[] = [];
      for (const file of list) {
        const res = await api.uploadProductImage(file);
        urls.push(res.imageUrl);
      }
      setPImages((prev) => [...prev, ...urls]);
    } catch (err) {
      setStatusMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Image upload failed.",
      });
    } finally {
      setUploadingImg(false);
    }
  };

  const handleMoveProd = async (id: string, dir: -1 | 1) => {
    const idx = products.findIndex((p) => p.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= products.length) return;
    const next = [...products];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    await api.reorderPhotocoverProducts(next.map((p) => p.id));
    await onRefresh();
  };

  const filteredProducts =
    filterSubSlug === "all"
      ? products
      : products.filter((p) => p.subcategorySlug === filterSubSlug);

  return (
    <div className="space-y-5">
      {/* Banner Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#D4A437]/60 bg-gradient-to-r from-[#FDFBF7] to-[#F8ECE8] p-4">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5B1842]">
            <Sparkles className="size-3.5 text-[#D4A437]" />
            Flagship Focus Section (Below Shop by Category)
          </div>
          <h2 className="mt-0.5 font-heading text-lg font-bold text-[#461133]">
            Choco Photocover Manager
          </h2>
          <p className="text-xs text-[#6B7280]">
            Manage the dedicated Choco Photocover sub-categories (3+ starter dummy groups) and
            their custom chocolate wrapper products separately from general catalog items.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-md border border-[#E8DDD7] bg-white p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setSectionView("categories")}
              className={cn(
                "cursor-pointer rounded px-3 py-1.5 transition-colors",
                sectionView === "categories"
                  ? "bg-[#5B1842] text-white"
                  : "text-[#461133] hover:bg-[#F8ECE8]"
              )}
            >
              Sub-Categories ({categories.length})
            </button>
            <button
              type="button"
              onClick={() => setSectionView("products")}
              className={cn(
                "cursor-pointer rounded px-3 py-1.5 transition-colors",
                sectionView === "products"
                  ? "bg-[#5B1842] text-white"
                  : "text-[#461133] hover:bg-[#F8ECE8]"
              )}
            >
              Products ({products.length})
            </button>
          </div>

          {sectionView === "categories" ? (
            <Button type="button" onClick={openCreateCat}>
              <Plus className="size-4" />
              Add Sub-Category
            </Button>
          ) : (
            <Button
              type="button"
              disabled={categories.length === 0}
              onClick={openCreateProd}
            >
              <Plus className="size-4" />
              Add Photocover Product
            </Button>
          )}
        </div>
      </div>

      {statusMsg && (
        <div
          className={`rounded-md border px-4 py-2 text-xs font-medium ${
            statusMsg.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* SUB-CATEGORIES VIEW */}
      {sectionView === "categories" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {categories.map((cat, idx) => (
            <div
              key={cat.id}
              className="flex flex-col justify-between rounded-lg border border-[#E8DDD7] bg-white p-4 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => void handleMoveCat(idx, -1)}
                        className="rounded border border-[#E8DDD7] p-0.5 text-[#461133] disabled:opacity-30"
                      >
                        <ArrowUp className="size-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === categories.length - 1}
                        onClick={() => void handleMoveCat(idx, 1)}
                        className="rounded border border-[#E8DDD7] p-0.5 text-[#461133] disabled:opacity-30"
                      >
                        <ArrowDown className="size-3" />
                      </button>
                    </div>
                    <Badge variant="gold">#{idx + 1}</Badge>
                    <Badge variant={cat.isActive ? "secondary" : "outline"}>
                      {cat.isActive ? "Visible" : "Hidden"}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      onClick={() => openEditCat(cat)}
                      aria-label={`Edit ${cat.name}`}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      onClick={() => void handleDeleteCat(cat)}
                      className="text-red-600 hover:bg-red-50"
                      aria-label={`Delete ${cat.name}`}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="mt-3 aspect-[4/3] w-full overflow-hidden rounded-md border border-[#E8DDD7] bg-[#FDFBF7]">
                  {cat.imageUrl ? (
                    <img
                      src={resolveMediaUrl(cat.imageUrl)}
                      alt={cat.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-xs text-[#6B7280]">
                      <span>4:3 Thumbnail</span>
                      <span className="text-[10px]">Edit to upload photo</span>
                    </div>
                  )}
                </div>

                <h3 className="mt-3 font-heading text-base font-bold text-[#461133]">
                  {cat.name}
                </h3>
                <p className="mt-0.5 text-xs text-[#6B7280]">{cat.tagline}</p>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[#F3EAE5] pt-3 text-xs">
                <span className="font-semibold text-[#5B1842]">
                  {cat.productCount ?? products.filter((p) => p.subcategorySlug === cat.slug).length}{" "}
                  products
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setFilterSubSlug(cat.slug);
                    setSectionView("products");
                  }}
                  className="cursor-pointer font-semibold text-[#461133] underline hover:text-[#5B1842]"
                >
                  Manage Products →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PRODUCTS VIEW */}
      {sectionView === "products" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#E8DDD7] bg-white p-3">
            <button
              type="button"
              onClick={() => setFilterSubSlug("all")}
              className={cn(
                "cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold",
                filterSubSlug === "all"
                  ? "border-[#5B1842] bg-[#5B1842] text-white"
                  : "border-[#E8DDD7] text-[#461133] hover:bg-[#F8ECE8]"
              )}
            >
              All ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFilterSubSlug(cat.slug)}
                className={cn(
                  "cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold",
                  filterSubSlug === cat.slug
                    ? "border-[#5B1842] bg-[#5B1842] text-white"
                    : "border-[#E8DDD7] text-[#461133] hover:bg-[#F8ECE8]"
                )}
              >
                {cat.name} ({products.filter((p) => p.subcategorySlug === cat.slug).length})
              </button>
            ))}
          </div>

          <div className="overflow-x-auto rounded-lg border border-[#E2E5E8] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E5E8] bg-[#EEF0F2] text-[#1D2938]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold">Photo</th>
                  <th className="px-4 py-3 font-semibold">Product &amp; SKU</th>
                  <th className="px-4 py-3 font-semibold">Sub-Category</th>
                  <th className="px-4 py-3 font-semibold">Price / MOQ</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5E8]">
                {filteredProducts.map((p) => {
                  const fullIdx = products.findIndex((item) => item.id === p.id);
                  const catNameMatch =
                    categories.find((c) => c.slug === p.subcategorySlug)?.name ??
                    p.subcategorySlug;
                  return (
                    <tr key={p.id} className="hover:bg-[#FAF9F6]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <span className="font-mono font-bold text-[#5B1842]">
                            #{fullIdx + 1}
                          </span>
                          <div className="flex flex-col gap-0.5">
                            <button
                              type="button"
                              disabled={fullIdx <= 0}
                              onClick={() => void handleMoveProd(p.id, -1)}
                              className="rounded border border-[#E8DDD7] p-0.5 disabled:opacity-30"
                            >
                              <ArrowUp className="size-3" />
                            </button>
                            <button
                              type="button"
                              disabled={fullIdx >= products.length - 1}
                              onClick={() => void handleMoveProd(p.id, 1)}
                              className="rounded border border-[#E8DDD7] p-0.5 disabled:opacity-30"
                            >
                              <ArrowDown className="size-3" />
                            </button>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-12 w-16 overflow-hidden rounded border border-[#E8DDD7] bg-[#FDFBF7]">
                          {p.imageUrl ? (
                            <img
                              src={resolveMediaUrl(p.imageUrl)}
                              alt={p.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[10px] text-[#6B7280]">
                              No img
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-heading font-bold text-[#461133]">{p.name}</div>
                        <div className="font-mono text-[11px] text-[#6B7280]">{p.sku}</div>
                      </td>
                      <td className="px-4 py-3 font-medium text-[#1D2938]">
                        {catNameMatch}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#1D2938]">
                          {formatINR(p.price)} {p.unitLabel}
                        </div>
                        <div className="text-[11px] text-[#6B7280]">Min {p.minOrderQty} pcs</div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={p.isActive && p.inStock ? "secondary" : "outline"}>
                          {!p.isActive ? "Hidden" : p.inStock ? "In Stock" : "Out of Stock"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-sm"
                            onClick={() => openEditProd(p)}
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-sm"
                            onClick={() => void handleDeleteProd(p)}
                            className="text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-[#6B7280]">
                      No photocover products in this sub-category yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-Category Create/Edit Dialog */}
      <Dialog open={catDialogOpen} onOpenChange={setCatDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogTitle>
            {editingCat ? `Edit: ${editingCat.name}` : "Add Photocover Sub-Category"}
          </DialogTitle>
          <DialogDescription>
            Sub-categories appear inside the dedicated Choco Photocover section on the home page.
          </DialogDescription>
          <form onSubmit={handleSaveCat} className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#1D2938]">Name *</label>
              <Input
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g., Dairy Milk Photocover"
                className="mt-1"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1D2938]">Tagline</label>
              <Input
                value={catTagline}
                onChange={(e) => setCatTagline(e.target.value)}
                placeholder="Short line under the card title"
                className="mt-1"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1D2938]">Description</label>
              <textarea
                rows={2}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E2E5E8] px-3 py-2 text-xs"
              />
            </div>
            <div className="flex items-center gap-3">
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded border border-[#E8DDD7] bg-[#FDFBF7]">
                {catImg ? (
                  <img
                    src={resolveMediaUrl(catImg)}
                    alt="Preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[10px] text-[#6B7280]">
                    4:3
                  </div>
                )}
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E8DDD7] bg-[#FDFBF7] px-3 py-2 text-xs font-semibold text-[#461133] hover:bg-[#F8ECE8]">
                <Crop className="size-3.5" />
                Upload &amp; Crop (4:3)
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setCropMode("cat");
                      setCropInitialUrl(null);
                      setCropFile(file);
                      setCropOpen(true);
                    }
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-[#461133]">
              <input
                type="checkbox"
                checked={catActive}
                onChange={(e) => setCatActive(e.target.checked)}
                className="accent-[#5B1842]"
              />
              Visible on storefront
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setCatDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={savingCat}>
                {savingCat ? "Saving..." : editingCat ? "Save Changes" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Photocover Product Create/Edit Dialog */}
      <Dialog open={prodDialogOpen} onOpenChange={setProdDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogTitle>
            {editingProd ? `Edit: ${editingProd.name}` : "Add Photocover Product"}
          </DialogTitle>
          <DialogDescription>
            Upload 4:3 cropped photos (auto-converted to WebP) and assign to a Choco Photocover sub-category.
          </DialogDescription>

          <form onSubmit={handleSaveProd} className="mt-4 space-y-4">
            {/* Multi-image uploader */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files?.length) {
                  void handleUploadProdFiles(e.dataTransfer.files);
                }
              }}
              className="rounded-lg border border-dashed border-[#C995A2] bg-[#FDFBF7] p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#461133]">
                  Product Photos ({pImages.length} • Auto-WebP)
                </span>
                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-[#5B1842] px-3 py-1.5 text-xs font-semibold text-white">
                    {uploadingImg ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <UploadCloud className="size-3.5" />
                    )}
                    + Upload
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="sr-only"
                      onChange={(e) => {
                        if (e.target.files) void handleUploadProdFiles(e.target.files);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#E8DDD7] bg-white px-3 py-1.5 text-xs font-semibold text-[#461133]">
                    <Crop className="size-3.5" />
                    Crop &amp; Add
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setCropMode("prod-add");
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

              {pImages.length > 0 && (
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {pImages.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="flex items-center gap-2 rounded border border-[#E8DDD7] bg-white p-2"
                    >
                      <img
                        src={resolveMediaUrl(url)}
                        alt={`Photo ${idx + 1}`}
                        className="h-12 w-16 shrink-0 rounded object-cover"
                      />
                      <div className="min-w-0 flex-1 text-[11px]">
                        <label className="flex cursor-pointer items-center gap-1 font-semibold text-[#461133]">
                          <input
                            type="checkbox"
                            checked={pHoverUrl === url}
                            onChange={(e) => setPHoverUrl(e.target.checked ? url : "")}
                            className="accent-[#5B1842]"
                          />
                          Hover (2nd)
                        </label>
                        <div className="mt-1 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setCropMode("prod-edit");
                              setCropProdIdx(idx);
                              setCropFile(null);
                              setCropInitialUrl(resolveMediaUrl(url) ?? url);
                              setCropOpen(true);
                            }}
                            className="cursor-pointer font-semibold text-[#25364A] hover:underline"
                          >
                            Edit Crop
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPImages((prev) => prev.filter((_, i) => i !== idx));
                              if (pHoverUrl === url) setPHoverUrl("");
                            }}
                            className="cursor-pointer font-semibold text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#1D2938]">Product Name *</label>
                <Input required value={pName} onChange={(e) => setPName(e.target.value)} className="mt-1" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1D2938]">Sub-Category *</label>
                <select
                  required
                  value={pSubSlug}
                  onChange={(e) => setPSubSlug(e.target.value)}
                  className="mt-1 flex h-10 w-full rounded-md border border-[#E2E5E8] bg-white px-3 text-xs"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="block text-xs font-semibold text-[#1D2938]">Price (₹) *</label>
                <Input
                  type="number"
                  min={1}
                  required
                  value={pPrice}
                  onChange={(e) => setPPrice(Number(e.target.value))}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1D2938]">MRP (₹)</label>
                <Input
                  type="number"
                  min={0}
                  value={pMrp}
                  onChange={(e) => setPMrp(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1D2938]">Min Qty *</label>
                <Input
                  type="number"
                  min={1}
                  required
                  value={pMoq}
                  onChange={(e) => setPMoq(Number(e.target.value))}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1D2938]">Unit</label>
                <Input value={pUnit} onChange={(e) => setPUnit(e.target.value)} className="mt-1" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-[#1D2938]">SKU</label>
                <Input value={pSku} onChange={(e) => setPSku(e.target.value)} placeholder="Auto" className="mt-1" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1D2938]">Badge</label>
                <Input value={pBadge} onChange={(e) => setPBadge(e.target.value)} placeholder="BESTSELLER" className="mt-1" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1D2938]">Stock Qty</label>
                <Input
                  type="number"
                  min={0}
                  value={pStock}
                  onChange={(e) => setPStock(Number(e.target.value))}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1D2938]">Short Description</label>
              <Input
                value={pShortDesc}
                onChange={(e) => setPShortDesc(e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1D2938]">Full Description</label>
              <textarea
                rows={3}
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E2E5E8] px-3 py-2 text-xs"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-[#461133]">
              <input
                type="checkbox"
                checked={pActive}
                onChange={(e) => setPActive(e.target.checked)}
                className="accent-[#5B1842]"
              />
              Visible on storefront
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setProdDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={savingProd}>
                {savingProd ? "Saving..." : editingProd ? "Save Changes" : "Add Product"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ImageCropModal
        open={cropOpen}
        onOpenChange={setCropOpen}
        file={cropFile}
        initialImageUrl={cropInitialUrl}
        viewportType="product"
        onCroppedUploaded={(url) => {
          if (cropMode === "cat") {
            setCatImg(url);
          } else if (cropMode === "prod-edit" && cropProdIdx !== null) {
            setPImages((prev) => {
              const old = prev[cropProdIdx];
              const next = prev.map((u, i) => (i === cropProdIdx ? url : u));
              if (pHoverUrl === old) setPHoverUrl(url);
              return next;
            });
          } else {
            setPImages((prev) => [...prev, url]);
          }
        }}
      />
    </div>
  );
}
