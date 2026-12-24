import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Crop,
  Eye,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { MainCategory, Product } from "@/types/catalog";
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
import { PaginationBar } from "@/components/ui/pagination-bar";
import { resolveMediaUrl } from "@/lib/utils";

const PAGE_SIZE = 30;

interface AdminCategoryManagerProps {
  categories: MainCategory[];
  products: Product[];
  onRefresh: () => Promise<void>;
  onPreviewCategory: (category: MainCategory) => void;
}

export function AdminCategoryManager({
  categories,
  products,
  onRefresh,
  onPreviewCategory,
}: AdminCategoryManagerProps) {
  const [page, setPage] = useState(1);
  const [targetCategorySlug, setTargetCategorySlug] = useState(
    categories[0]?.slug ?? ""
  );

  // Always keep targetCategorySlug pointing to an existing category (fixes stale slug after delete/create)
  const resolvedTargetSlug = categories.some((c) => c.slug === targetCategorySlug)
    ? targetCategorySlug
    : categories[0]?.slug ?? "";

  useEffect(() => {
    if (resolvedTargetSlug !== targetCategorySlug) {
      setTargetCategorySlug(resolvedTargetSlug);
    }
  }, [resolvedTargetSlug, targetCategorySlug]);
  const [newSubName, setNewSubName] = useState("");
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Main Category Create/Edit Modal
  const [catDialogOpen, setCatDialogOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<MainCategory | null>(null);
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catTagline, setCatTagline] = useState("");
  const [catDescription, setCatDescription] = useState("");
  const [catOrder, setCatOrder] = useState(1);
  const [catImageUrl, setCatImageUrl] = useState("");
  const [savingCat, setSavingCat] = useState(false);

  // Sub-category Rename Modal
  const [editingSub, setEditingSub] = useState<{
    catSlug: string;
    subSlug: string;
    name: string;
  } | null>(null);
  const [subRenameValue, setSubRenameValue] = useState("");

  // Image Crop Modal
  const [cropOpen, setCropOpen] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [cropTargetSlug, setCropTargetSlug] = useState<string | null>(null);
  const [cropModalOnlyField, setCropModalOnlyField] = useState(false);
  const [dragOverSlug, setDragOverSlug] = useState<string | null>(null);
  const [dragOverModalImg, setDragOverModalImg] = useState(false);

  const safePage = Math.min(page, Math.max(1, Math.ceil(categories.length / PAGE_SIZE)));
  const paginatedCategories = categories.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const openCreateMain = () => {
    setEditingCat(null);
    setCatName("");
    setCatSlug("");
    setCatTagline("");
    setCatDescription("");
    setCatOrder(categories.length + 1);
    setCatImageUrl("");
    setCatDialogOpen(true);
    setStatusMsg(null);
  };

  const openEditMain = (cat: MainCategory) => {
    setEditingCat(cat);
    setCatName(cat.name);
    setCatSlug(cat.slug);
    setCatTagline(cat.tagline || "");
    setCatDescription(cat.description || "");
    setCatOrder(cat.displayOrder || 1);
    setCatImageUrl(cat.imageUrl || "");
    setCatDialogOpen(true);
    setStatusMsg(null);
  };

  const handleSaveMainCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setSavingCat(true);
    setStatusMsg(null);
    try {
      if (editingCat) {
        await api.updateCategoryDetails(editingCat.slug, {
          name: catName.trim(),
          tagline: catTagline.trim(),
          description: catDescription.trim(),
          displayOrder: Number(catOrder) || editingCat.displayOrder,
          imageUrl: catImageUrl.trim() || undefined,
        });
        setStatusMsg({ type: "ok", text: `Updated category "${catName.trim()}".` });
      } else {
        const res = await api.createCategory({
          name: catName.trim(),
          slug: catSlug.trim() || undefined,
          tagline: catTagline.trim(),
          description: catDescription.trim(),
          displayOrder: Number(catOrder) || categories.length + 1,
          imageUrl: catImageUrl.trim() || undefined,
        });
        setTargetCategorySlug(res.category.slug);
        setStatusMsg({ type: "ok", text: `Created main category "${catName.trim()}".` });
      }
      setCatDialogOpen(false);
      await onRefresh();
    } catch (err) {
      setStatusMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Could not save category.",
      });
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteMainCategory = async (cat: MainCategory) => {
    const productCount = products.filter((p) => p.categorySlug === cat.slug).length;
    const confirmed = window.confirm(
      `Delete main category "${cat.name}"?${
        productCount > 0
          ? ` (${productCount} products currently reference this category.)`
          : ""
      }`
    );
    if (!confirmed) return;
    setStatusMsg(null);
    try {
      await api.deleteCategory(cat.slug);
      setStatusMsg({ type: "ok", text: `Deleted category "${cat.name}".` });
      await onRefresh();
    } catch (err) {
      setStatusMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to delete category.",
      });
    }
  };

  const handleMoveCategory = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= categories.length) return;
    const next = [...categories];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    try {
      await api.reorderCategories(next.map((c) => c.slug));
      await onRefresh();
    } catch (err) {
      setStatusMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to reorder categories.",
      });
    }
  };

  const handleAddSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedTargetSlug || !newSubName.trim()) return;
    setStatusMsg(null);
    try {
      await api.addSubcategory(resolvedTargetSlug, newSubName.trim());
      setNewSubName("");
      setStatusMsg({ type: "ok", text: "Sub-category added successfully." });
      await onRefresh();
    } catch (err) {
      setStatusMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to add sub-category.",
      });
    }
  };

  const handleRenameSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSub || !subRenameValue.trim()) return;
    setStatusMsg(null);
    try {
      await api.updateSubcategory(
        editingSub.catSlug,
        editingSub.subSlug,
        subRenameValue.trim()
      );
      setEditingSub(null);
      setStatusMsg({ type: "ok", text: "Sub-category updated successfully." });
      await onRefresh();
    } catch (err) {
      setStatusMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to update sub-category.",
      });
    }
  };

  const handleDeleteSubcategory = async (catSlug: string, subSlug: string, subName: string) => {
    if (!window.confirm(`Delete sub-category "${subName}"?`)) return;
    setStatusMsg(null);
    try {
      await api.deleteSubcategory(catSlug, subSlug);
      setStatusMsg({ type: "ok", text: `Deleted sub-category "${subName}".` });
      await onRefresh();
    } catch (err) {
      setStatusMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to delete sub-category.",
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-4">
        <div>
          <h2 className="font-heading text-base font-bold text-[#332725]">
            Main Categories &amp; Sub-Categories ({categories.length})
          </h2>
          <p className="text-xs text-[#6F5A56]">
            Full CRUD — add, edit, reorder, crop photos, or delete main categories &amp; sub-categories.
          </p>
        </div>
        <Button type="button" onClick={openCreateMain}>
          <Plus className="size-4" />
          Add Main Category
        </Button>
      </div>

      {/* Add Sub-Category Quick Bar */}
      <form
        onSubmit={handleAddSubcategory}
        className="flex flex-col gap-3 rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label htmlFor="cat-target" className="block text-xs font-semibold text-[#332725]">
            Target Main Category
          </label>
          <select
            id="cat-target"
            value={resolvedTargetSlug}
            onChange={(e) => setTargetCategorySlug(e.target.value)}
            className="mt-1 flex h-10 w-full rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-3 text-xs text-[#332725]"
          >
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label htmlFor="sub-new" className="block text-xs font-semibold text-[#332725]">
            New Sub-Category Name
          </label>
          <Input
            id="sub-new"
            value={newSubName}
            onChange={(e) => setNewSubName(e.target.value)}
            placeholder="e.g., Engraved Brass Plates"
            className="mt-1"
          />
        </div>

        <Button type="submit" variant="outline" disabled={categories.length === 0}>
          <Plus className="size-4" />
          Add Sub-Category
        </Button>
      </form>

      {statusMsg && (
        <div
          className={`rounded-md border px-4 py-2 text-xs font-medium ${
            statusMsg.type === "ok"
              ? "border-[#B8DEC8] bg-[#ECF7F0] text-[#1B6B3A]"
              : "border-[#F3CACA] bg-[#FDF2F2] text-[#9B2C2C]"
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Main Category Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {paginatedCategories.map((cat, idx) => {
          const catIdx = (safePage - 1) * PAGE_SIZE + idx;
          return (
            <div
              key={cat.slug}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverSlug(cat.slug);
              }}
              onDragLeave={() => setDragOverSlug((prev) => (prev === cat.slug ? null : prev))}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverSlug(null);
                const file = e.dataTransfer.files?.[0];
                if (file && file.type.startsWith("image/")) {
                  setCropModalOnlyField(false);
                  setCropTargetSlug(cat.slug);
                  setCropFile(file);
                  setCropOpen(true);
                }
              }}
              className={`rounded-lg border p-4 transition-colors ${
                dragOverSlug === cat.slug
                  ? "border-2 border-dashed border-[#593C3B] bg-[#FFFFFF]"
                  : "border-[#EBDCD7] bg-[#FFFFFF] hover:border-[#593C3B]/40"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex shrink-0 flex-col items-center gap-0.5">
                    <button
                      type="button"
                      disabled={catIdx === 0}
                      onClick={() => void handleMoveCategory(catIdx, -1)}
                      aria-label={`Move ${cat.name} up`}
                      className="rounded border border-[#EBDCD7] p-1 text-[#332725] hover:bg-[#F9ECE8] disabled:opacity-30"
                    >
                      <ArrowUp className="size-3" />
                    </button>
                    <span className="font-mono text-[10px] font-bold text-[#593C3B]">
                      #{catIdx + 1}
                    </span>
                    <button
                      type="button"
                      disabled={catIdx === categories.length - 1}
                      onClick={() => void handleMoveCategory(catIdx, 1)}
                      aria-label={`Move ${cat.name} down`}
                      className="rounded border border-[#EBDCD7] p-1 text-[#332725] hover:bg-[#F9ECE8] disabled:opacity-30"
                    >
                      <ArrowDown className="size-3" />
                    </button>
                  </div>

                  <div className="size-14 shrink-0 overflow-hidden rounded-md border border-[#EBDCD7] bg-[#FFFFFF]">
                    {cat.imageUrl ? (
                      <img
                        src={resolveMediaUrl(cat.imageUrl)}
                        alt={cat.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[10px] font-semibold text-[#593C3B]">
                        4:3
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="truncate font-heading text-base font-bold text-[#332725]">
                        {cat.name}
                      </h3>
                      <Badge variant="secondary">
                        {cat.subcategories.length} styles
                      </Badge>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-[#6F5A56]">
                      {cat.tagline || cat.description}
                    </p>
                  </div>
                </div>

                {/* Action buttons: Preview, Photo, Edit, Delete */}
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    title="Preview Category"
                    aria-label={`Preview ${cat.name}`}
                    onClick={() => onPreviewCategory(cat)}
                  >
                    <Eye className="size-3.5" />
                  </Button>
                  <label
                    title="Upload / Crop Category Photo"
                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md border border-[#EBDCD7] bg-[#FFF5F2] text-[#332725] hover:bg-[#F9ECE8]"
                  >
                    <Crop className="size-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setCropModalOnlyField(false);
                          setCropTargetSlug(cat.slug);
                          setCropFile(file);
                          setCropOpen(true);
                        }
                        e.target.value = "";
                      }}
                    />
                  </label>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    title="Edit Main Category"
                    aria-label={`Edit ${cat.name}`}
                    onClick={() => openEditMain(cat)}
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    title="Delete Main Category"
                    aria-label={`Delete ${cat.name}`}
                    onClick={() => void handleDeleteMainCategory(cat)}
                    className="text-[#B42318] hover:border-red-500/50 hover:bg-[#FDF2F2]"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>

              {/* Sub-category chips with Edit & Delete */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {cat.subcategories.map((sub) => (
                  <span
                    key={sub.slug}
                    className="inline-flex items-center gap-1 rounded border border-[#EBDCD7] bg-[#FFF5F2] px-2 py-0.5 text-[11px] text-[#564441]"
                  >
                    <span>{sub.name}</span>
                    <button
                      type="button"
                      title={`Rename ${sub.name}`}
                      onClick={() => {
                        setEditingSub({
                          catSlug: cat.slug,
                          subSlug: sub.slug,
                          name: sub.name,
                        });
                        setSubRenameValue(sub.name);
                      }}
                      className="cursor-pointer rounded p-0.5 text-[#593C3B]/70 hover:bg-[#F9ECE8] hover:text-[#593C3B]"
                    >
                      <Pencil className="size-2.5" />
                    </button>
                    <button
                      type="button"
                      title={`Delete ${sub.name}`}
                      onClick={() =>
                        void handleDeleteSubcategory(cat.slug, sub.slug, sub.name)
                      }
                      className="cursor-pointer rounded p-0.5 text-[#B42318]/80 hover:bg-[#FDF2F2] hover:text-[#B42318]"
                    >
                      <X className="size-2.5" />
                    </button>
                  </span>
                ))}
                {cat.subcategories.length === 0 && (
                  <span className="text-[11px] italic text-[#7F6A66]">
                    No sub-categories yet
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <PaginationBar
        page={safePage}
        pageSize={PAGE_SIZE}
        totalItems={categories.length}
        onPageChange={setPage}
        itemLabel="categories"
      />

      {/* Create / Edit Main Category Modal */}
      <Dialog open={catDialogOpen} onOpenChange={setCatDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogTitle>
            {editingCat ? `Edit Category: ${editingCat.name}` : "Add New Main Category"}
          </DialogTitle>
          <DialogDescription>
            Manage main category title, tagline, description, display order, and 4:3 thumbnail.
          </DialogDescription>

          <form onSubmit={handleSaveMainCategory} className="mt-4 space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#332725]">
                  Category Name *
                </label>
                <Input
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g., Festive Lamps"
                  className="mt-1"
                />
              </div>
              {!editingCat ? (
                <div>
                  <label className="block text-xs font-semibold text-[#332725]">
                    Slug (optional)
                  </label>
                  <Input
                    value={catSlug}
                    onChange={(e) => setCatSlug(e.target.value)}
                    placeholder="auto-generated"
                    className="mt-1"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-[#332725]">
                    Display Order
                  </label>
                  <Input
                    type="number"
                    min={1}
                    value={catOrder}
                    onChange={(e) => setCatOrder(Number(e.target.value) || 1)}
                    className="mt-1"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#332725]">Tagline</label>
              <Input
                value={catTagline}
                onChange={(e) => setCatTagline(e.target.value)}
                placeholder="Short one-line subtitle"
                className="mt-1"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#332725]">Description</label>
              <textarea
                rows={3}
                value={catDescription}
                onChange={(e) => setCatDescription(e.target.value)}
                placeholder="Displayed at the top of the category page"
                className="mt-1 w-full rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-3 py-2 text-xs text-[#332725]"
              />
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverModalImg(true);
              }}
              onDragLeave={() => setDragOverModalImg(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverModalImg(false);
                const file = e.dataTransfer.files?.[0];
                if (file && file.type.startsWith("image/")) {
                  setCropModalOnlyField(true);
                  setCropFile(file);
                  setCropOpen(true);
                }
              }}
              className={`flex flex-wrap items-center gap-3 rounded-md border border-dashed p-3 transition-colors ${
                dragOverModalImg
                  ? "border-[#593C3B] bg-[#FFFFFF]"
                  : "border-[#593C3B]/40 bg-[#FFF5F2]"
              }`}
            >
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded border border-[#EBDCD7] bg-[#FFFFFF]">
                {catImageUrl ? (
                  <img
                    src={resolveMediaUrl(catImageUrl)}
                    alt="Category preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[10px] text-[#6F5A56]">
                    4:3 photo
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-[#332725]">
                  Drag &amp; drop thumbnail image here (auto-WebP)
                </p>
                <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#332725] hover:bg-[#F9ECE8]">
                  <Crop className="size-3.5" />
                  Upload &amp; Crop Thumbnail (4:3)
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setCropModalOnlyField(true);
                        setCropFile(file);
                        setCropOpen(true);
                      }
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCatDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={savingCat}>
                {savingCat ? "Saving..." : editingCat ? "Save Changes" : "Create Category"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Rename Sub-Category Modal */}
      <Dialog
        open={Boolean(editingSub)}
        onOpenChange={(open) => {
          if (!open) setEditingSub(null);
        }}
      >
        <DialogContent className="max-w-sm">
          <DialogTitle>Rename Sub-Category</DialogTitle>
          <DialogDescription>
            Update the name of “{editingSub?.name}”.
          </DialogDescription>
          <form onSubmit={handleRenameSubcategory} className="mt-3 space-y-3">
            <Input
              required
              value={subRenameValue}
              onChange={(e) => setSubRenameValue(e.target.value)}
              placeholder="New sub-category name"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditingSub(null)}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Crop Modal for Category Thumbnails */}
      <ImageCropModal
        open={cropOpen}
        onOpenChange={setCropOpen}
        file={cropFile}
        viewportType="category"
        onCroppedUploaded={async (url) => {
          if (cropModalOnlyField) {
            setCatImageUrl(url);
            return;
          }
          if (cropTargetSlug) {
            await api.updateCategoryDetails(cropTargetSlug, { imageUrl: url });
            setStatusMsg({ type: "ok", text: "Category thumbnail updated." });
            await onRefresh();
          }
        }}
      />
    </div>
  );
}
