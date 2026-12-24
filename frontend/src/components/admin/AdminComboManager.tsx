import { useState } from "react";
import {
  Crop,
  Gift,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  UploadCloud,
} from "lucide-react";
import type { ComboElementItem, ComboPreset, Product } from "@/types/catalog";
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

interface AdminComboManagerProps {
  combos: ComboPreset[];
  products: Product[];
  onRefresh: () => Promise<void>;
}

export function AdminComboManager({
  combos,
  products,
  onRefresh,
}: AdminComboManagerProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ComboPreset | null>(null);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [badgeText, setBadgeText] = useState("");
  const [minBoxQty, setMinBoxQty] = useState(20);
  const [displayOrder, setDisplayOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);
  const [elements, setElements] = useState<ComboElementItem[]>([]);

  const [newElName, setNewElName] = useState("");
  const [newElPrice, setNewElPrice] = useState<number>(55);
  const [newElDesc, setNewElDesc] = useState("");
  const [newElImg, setNewElImg] = useState("");
  const [catalogPickId, setCatalogPickId] = useState("");

  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [dragOverElId, setDragOverElId] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [cropTargetElementId, setCropTargetElementId] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setSubtitle("");
    setBadgeText("Custom Combo Box");
    setMinBoxQty(20);
    setDisplayOrder(combos.length + 1);
    setIsActive(true);
    setElements([]);
    setNewElName("");
    setNewElPrice(55);
    setNewElDesc("");
    setNewElImg("");
    setCatalogPickId("");
    setError(null);
    setDialogOpen(true);
  };

  const openEdit = (combo: ComboPreset) => {
    setEditing(combo);
    setTitle(combo.title);
    setSubtitle(combo.subtitle ?? "");
    setBadgeText(combo.badgeText ?? "");
    setMinBoxQty(combo.minBoxQty);
    setDisplayOrder(combo.displayOrder);
    setIsActive(combo.isActive);
    setElements(combo.elements.map((e) => ({ ...e })));
    setNewElName("");
    setNewElPrice(55);
    setNewElDesc("");
    setNewElImg("");
    setCatalogPickId("");
    setError(null);
    setDialogOpen(true);
  };

  const handleUploadElementImage = async (file: File, existingElementId?: string) => {
    setUploading(true);
    setError(null);
    try {
      const res = await api.uploadProductImage(file);
      if (existingElementId) {
        setElements((prev) =>
          prev.map((el) =>
            el.id === existingElementId ? { ...el, imageUrl: res.imageUrl } : el
          )
        );
      } else {
        setNewElImg(res.imageUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload combo item image.");
    } finally {
      setUploading(false);
    }
  };

  const handleAddElement = () => {
    if (!newElName.trim()) {
      setError("Enter a combo item name before adding.");
      return;
    }
    setError(null);
    const created: ComboElementItem = {
      id: `ce-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name: newElName.trim(),
      price: Math.max(0, Number(newElPrice) || 0),
      description: newElDesc.trim() || undefined,
      imageUrl: newElImg.trim() || undefined,
      isActive: true,
    };
    setElements((prev) => [...prev, created]);
    setNewElName("");
    setNewElPrice(55);
    setNewElDesc("");
    setNewElImg("");
  };

  const handleImportCatalogProduct = (productId: string) => {
    setCatalogPickId("");
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    setElements((prev) => [
      ...prev,
      {
        id: `ce-${prod.id}-${Math.random().toString(36).slice(2, 5)}`,
        name: prod.name,
        price: prod.price,
        imageUrl: prod.imageUrl,
        description: prod.shortDescription,
        isActive: true,
      },
    ]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Combo set title is required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload: Partial<ComboPreset> = {
        title: title.trim(),
        subtitle: subtitle.trim() || undefined,
        badgeText: badgeText.trim() || undefined,
        minBoxQty: Math.max(1, Number(minBoxQty) || 20),
        displayOrder: Math.max(1, Number(displayOrder) || 1),
        isActive,
        elements,
      };
      if (editing) {
        await api.updateAdminCombo(editing.id, payload);
      } else {
        await api.createAdminCombo(payload);
      }
      await onRefresh();
      setDialogOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save combo set.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await api.deleteAdminCombo(id);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-5 sm:flex-row sm:items-center">
        <div>
          <Badge variant="pink">Interactive Gift Box Builder</Badge>
          <h2 className="mt-2 font-heading text-lg font-bold text-[#332725]">
            Manage Combo Box Categories &amp; Selectable Items
          </h2>
          <p className="mt-1 text-xs text-[#6F5A56]">
            Create custom combo box sets (e.g., Wedding Box, Kids Birthday Box) and add the
            selectable gift elements customers can click to pack into their own combo and send on
            WhatsApp.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          Add Combo Category
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {combos.map((combo) => (
          <div
            key={combo.id}
            className="flex flex-col justify-between rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-5 shadow-xs"
          >
            <div>
              <div className="flex items-start justify-between gap-3 border-b border-[#EBDCD7] pb-3.5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={combo.isActive ? "default" : "outline"}>
                      {combo.isActive ? "Active" : "Hidden"}
                    </Badge>
                    <Badge variant="secondary">Order #{combo.displayOrder}</Badge>
                    <Badge variant="outline">Min {combo.minBoxQty} boxes</Badge>
                    {combo.badgeText && <Badge variant="pink">{combo.badgeText}</Badge>}
                  </div>
                  <h3 className="mt-2 flex items-center gap-2 font-heading text-base font-bold text-[#332725]">
                    <Gift className="size-4 text-[#593C3B]" />
                    {combo.title}
                  </h3>
                  {combo.subtitle && (
                    <p className="mt-1 text-xs text-[#6F5A56]">{combo.subtitle}</p>
                  )}
                </div>

                <div className="flex shrink-0 gap-1.5">
                  <Button variant="outline" size="icon-sm" onClick={() => openEdit(combo)}>
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    className="text-[#B42318] hover:bg-[#FDF2F2]"
                    onClick={() => void handleDelete(combo.id)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>

              <div className="mt-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6F5A56]">
                  Included Elements ({combo.elements.length})
                </div>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {combo.elements.map((el) => (
                    <div
                      key={el.id}
                      className="flex items-center gap-2.5 rounded-md border border-[#EBDCD7] bg-[#FFF5F2] p-2"
                    >
                      <div className="size-10 shrink-0 overflow-hidden rounded border border-[#EBDCD7] bg-[#FFFFFF]">
                        {el.imageUrl ? (
                          <img
                            src={resolveMediaUrl(el.imageUrl)}
                            alt={el.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[9px] font-bold text-[#593C3B]">
                            GIFT
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-semibold text-[#332725]">
                          {el.name}
                        </div>
                        <div className="text-[11px] font-bold text-[#593C3B]">
                          {formatINR(el.price)}
                        </div>
                      </div>
                    </div>
                  ))}
                  {combo.elements.length === 0 && (
                    <p className="col-span-full py-3 text-center text-xs text-[#6F5A56]">
                      No items added yet. Click Edit to add combo items.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogTitle>
            {editing ? `Edit Combo Set — ${editing.title}` : "Create Combo Category"}
          </DialogTitle>
          <DialogDescription className="mt-1">
            Configure the combo category title and add all selectable gift elements customers can
            mix into their box.
          </DialogDescription>

          <form onSubmit={handleSave} className="mt-4 space-y-5">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="cmb-title" className="block text-xs font-semibold text-[#332725]">
                  Combo Set Title *
                </label>
                <Input
                  id="cmb-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Wedding & Muhurtham Gift Box"
                  className="mt-1"
                />
              </div>
              <div>
                <label htmlFor="cmb-badge" className="block text-xs font-semibold text-[#332725]">
                  Highlight Tag (Optional)
                </label>
                <Input
                  id="cmb-badge"
                  value={badgeText}
                  onChange={(e) => setBadgeText(e.target.value)}
                  placeholder="e.g., Bestseller Box"
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cmb-sub" className="block text-xs font-semibold text-[#332725]">
                Short Description
              </label>
              <Input
                id="cmb-sub"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Brief instructions shown above selectable combo elements"
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
              <div>
                <label htmlFor="cmb-min" className="block text-xs font-semibold text-[#332725]">
                  Minimum Boxes
                </label>
                <Input
                  id="cmb-min"
                  type="number"
                  min={1}
                  value={minBoxQty}
                  onChange={(e) => setMinBoxQty(Number(e.target.value) || 1)}
                  className="mt-1"
                />
              </div>
              <div>
                <label htmlFor="cmb-order" className="block text-xs font-semibold text-[#332725]">
                  Display Order
                </label>
                <Input
                  id="cmb-order"
                  type="number"
                  min={1}
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(Number(e.target.value) || 1)}
                  className="mt-1"
                />
              </div>
              <label className="mt-6 flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#332725]">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="size-4 accent-[#593C3B]"
                />
                Visible on Frontend
              </label>
            </div>

            {/* Add Combo Elements Builder */}
            <div className="space-y-3 rounded-lg border border-[#EBDCD7] bg-[#FFF5F2] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-heading text-sm font-bold text-[#332725]">
                  Combo Elements ({elements.length})
                </h4>

                <select
                  value={catalogPickId}
                  onChange={(e) => {
                    if (e.target.value) handleImportCatalogProduct(e.target.value);
                  }}
                  className="h-8 rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#332725]"
                >
                  <option value="">+ Quick-add from Catalog Products...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (₹{p.price})
                    </option>
                  ))}
                </select>
              </div>

              {/* Add custom combo element row with Drag & Drop photo */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) void handleUploadElementImage(file);
                }}
                className={cn(
                  "rounded-md border border-dashed bg-[#FFFFFF] p-3 transition-colors",
                  dragOver ? "border-[#593C3B] bg-[#F9ECE8]" : "border-[#593C3B]/40"
                )}
              >
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 sm:items-end">
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-semibold text-[#332725]">
                      Item Name
                    </label>
                    <Input
                      value={newElName}
                      onChange={(e) => setNewElName(e.target.value)}
                      placeholder="e.g., Photocover Chocolate"
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-[#332725]">
                      Price (₹)
                    </label>
                    <Input
                      type="number"
                      min={0}
                      value={newElPrice}
                      onChange={(e) => setNewElPrice(Number(e.target.value) || 0)}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-semibold text-[#332725]">
                      Short Note (Optional)
                    </label>
                    <Input
                      value={newElDesc}
                      onChange={(e) => setNewElDesc(e.target.value)}
                      placeholder="e.g., Custom printed wrapper"
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleAddElement}
                      className="h-9 w-full"
                    >
                      <Plus className="size-3.5" />
                      Add Item
                    </Button>
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2.5 text-[11px]">
                  <div className="flex size-10 items-center justify-center overflow-hidden rounded border border-[#EBDCD7] bg-[#FFF5F2]">
                    {newElImg ? (
                      <img
                        src={resolveMediaUrl(newElImg)}
                        alt="New element"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImagePlus className="size-4 text-[#6F5A56]" />
                    )}
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#593C3B] px-2.5 py-1 font-semibold text-[#FFF5F2] hover:bg-[#432C2B]">
                    {uploading ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : (
                      <UploadCloud className="size-3" />
                    )}
                    Drag &amp; Drop or Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleUploadElementImage(file);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#EBDCD7] bg-[#FFFFFF] px-2.5 py-1 font-semibold text-[#332725] hover:bg-[#F9ECE8]">
                    <Crop className="size-3" />
                    Crop 4:3
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setCropTargetElementId(null);
                          setCropFile(file);
                          setCropOpen(true);
                        }
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Existing Elements List */}
              {elements.length > 0 && (
                <div className="space-y-2">
                  {elements.map((el, idx) => (
                    <div
                      key={el.id}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverElId(el.id);
                      }}
                      onDragLeave={() => setDragOverElId((prev) => (prev === el.id ? null : prev))}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOverElId(null);
                        const file = e.dataTransfer.files?.[0];
                        if (file && file.type.startsWith("image/")) {
                          setCropTargetElementId(el.id);
                          setCropFile(file);
                          setCropOpen(true);
                        }
                      }}
                      title="Drag & drop an image onto this item to update its photo"
                      className={`flex flex-wrap items-center justify-between gap-2.5 rounded-md border p-2.5 text-xs transition-colors ${
                        dragOverElId === el.id
                          ? "border-dashed border-[#593C3B] bg-[#FFFFFF]"
                          : "border-[#EBDCD7] bg-[#FFFFFF]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="size-11 shrink-0 overflow-hidden rounded border border-[#EBDCD7] bg-[#FFF5F2]">
                          {el.imageUrl ? (
                            <img
                              src={resolveMediaUrl(el.imageUrl)}
                              alt={el.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[9px] text-[#6F5A56]">
                              No img
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="font-semibold text-[#332725]">
                            {idx + 1}. {el.name}
                          </div>
                          <div className="text-[11px] text-[#6F5A56]">
                            {formatINR(el.price)}
                            {el.description ? ` • ${el.description}` : ""}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#EBDCD7] px-2 py-1 text-[10px] font-semibold text-[#332725] hover:bg-[#F9ECE8]">
                          <Crop className="size-3" />
                          Photo
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setCropTargetElementId(el.id);
                                setCropFile(file);
                                setCropOpen(true);
                              }
                              e.target.value = "";
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setElements((prev) => prev.filter((item) => item.id !== el.id))
                          }
                          className="cursor-pointer rounded p-1 text-[#B42318] hover:bg-[#FDF2F2]"
                          aria-label={`Remove ${el.name}`}
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
              <Button type="submit" disabled={saving || uploading}>
                {saving ? "Saving Combo..." : editing ? "Save Combo Set" : "Publish Combo Set"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ImageCropModal
        open={cropOpen}
        onOpenChange={setCropOpen}
        file={cropFile}
        viewportType="product"
        onCroppedUploaded={(url) => {
          if (cropTargetElementId) {
            setElements((prev) =>
              prev.map((el) =>
                el.id === cropTargetElementId ? { ...el, imageUrl: url } : el
              )
            );
          } else {
            setNewElImg(url);
          }
        }}
      />
    </div>
  );
}
