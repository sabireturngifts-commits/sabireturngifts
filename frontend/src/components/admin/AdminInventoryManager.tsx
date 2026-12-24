import { useState } from "react";
import { Boxes, CheckCircle2, Search, Upload } from "lucide-react";
import type { Product } from "@/types/catalog";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatINR } from "@/lib/utils";

interface AdminInventoryManagerProps {
  products: Product[];
  onRefresh: () => Promise<void>;
}

export function AdminInventoryManager({
  products,
  onRefresh,
}: AdminInventoryManagerProps) {
  const [skuSearch, setSkuSearch] = useState("");
  const [stockDrafts, setStockDrafts] = useState<Record<string, number>>({});
  const [priceDrafts, setPriceDrafts] = useState<Record<string, number>>({});
  const [savingSku, setSavingSku] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Quick Single SKU updater
  const [quickSku, setQuickSku] = useState("");
  const [quickQty, setQuickQty] = useState<number>(100);
  const [bulkCsv, setBulkCsv] = useState("SRG-PC-001,500\nSRG-TR-601,300");

  const filtered = products.filter((p) => {
    const q = skuSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.sku.toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q) ||
      p.categorySlug.toLowerCase().includes(q)
    );
  });

  const handleSaveRow = async (p: Product, overrideQty?: number) => {
    const qty = overrideQty ?? stockDrafts[p.sku] ?? p.stockQty ?? 250;
    const price = priceDrafts[p.sku] ?? p.price;
    setSavingSku(p.sku);
    setFeedback(null);
    try {
      await api.updateInventoryBySku(p.sku, {
        stockQty: qty,
        inStock: qty > 0,
        price,
      });
      setFeedback(`Updated SKU ${p.sku}: ${qty} pcs (${qty > 0 ? "In Stock" : "Out of Stock"})`);
      await onRefresh();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Could not update SKU.");
    } finally {
      setSavingSku(null);
    }
  };

  const handleQuickSkuSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSku.trim()) return;
    setSavingSku(quickSku.trim());
    setFeedback(null);
    try {
      const res = await api.updateInventoryBySku(quickSku.trim(), {
        stockQty: quickQty,
        inStock: quickQty > 0,
      });
      setFeedback(
        `SKU ${res.product.sku} updated to ${res.product.stockQty ?? quickQty} pcs.`
      );
      setQuickSku("");
      await onRefresh();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "SKU lookup failed.");
    } finally {
      setSavingSku(null);
    }
  };

  const handleBulkSkuUpdate = async () => {
    const lines = bulkCsv
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const items = lines
      .map((line) => {
        const [sku, qtyStr, priceStr] = line.split(",").map((s) => s.trim());
        return {
          sku,
          stockQty: Number(qtyStr),
          price: priceStr ? Number(priceStr) : undefined,
        };
      })
      .filter((r) => r.sku && !Number.isNaN(r.stockQty));

    if (items.length === 0) return;
    setFeedback(null);
    const res = await api.bulkUpdateInventoryBySku(items);
    setFeedback(
      `Updated ${res.updatedCount} SKU(s).${
        res.notFoundSkus.length > 0 ? ` Not found: ${res.notFoundSkus.join(", ")}` : ""
      }`
    );
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-5">
        <div className="flex items-center gap-2">
          <Boxes className="size-4 text-[#593C3B]" />
          <h2 className="font-heading text-xl font-bold text-[#332725]">
            Inventory &amp; Stock Management by SKU
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#6F5A56]">
          Update exact available product counts and stock availability directly using SKU codes.
          Setting stock to `0` automatically marks the item Out of Stock.
        </p>

        {/* Quick Update by SKU Form */}
        <form
          onSubmit={handleQuickSkuSubmit}
          className="mt-4 grid grid-cols-1 gap-3 rounded-md border border-[#EBDCD7] bg-[#FFF5F2] p-4 sm:grid-cols-12"
        >
          <div className="sm:col-span-5">
            <label htmlFor="inv-sku" className="block text-xs font-semibold text-[#332725]">
              Enter SKU Code *
            </label>
            <Input
              id="inv-sku"
              required
              value={quickSku}
              onChange={(e) => setQuickSku(e.target.value)}
              placeholder="e.g., SRG-PC-001"
              className="mt-1 font-mono text-xs"
            />
          </div>
          <div className="sm:col-span-4">
            <label htmlFor="inv-qty" className="block text-xs font-semibold text-[#332725]">
              New Stock Count (pcs) *
            </label>
            <Input
              id="inv-qty"
              type="number"
              min={0}
              required
              value={quickQty}
              onChange={(e) => setQuickQty(Math.max(0, Number(e.target.value)))}
              className="mt-1 text-xs"
            />
          </div>
          <div className="flex items-end sm:col-span-3">
            <Button type="submit" className="w-full" disabled={Boolean(savingSku)}>
              Update Stock by SKU
            </Button>
          </div>
        </form>

        {feedback && (
          <div className="mt-3 flex items-center gap-2 rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#332725]">
            <CheckCircle2 className="size-4 shrink-0 text-[#593C3B]" />
            <span>{feedback}</span>
          </div>
        )}
      </div>

      {/* Search & Live SKU Inventory Table */}
      <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-4">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#6F5A56]" />
            <Input
              value={skuSearch}
              onChange={(e) => setSkuSearch(e.target.value)}
              placeholder="Filter table by SKU or product name..."
              className="h-9 pl-9 text-xs"
            />
          </div>
          <span className="text-xs font-semibold text-[#6F5A56]">
            {filtered.length} SKUs listed
          </span>
        </div>

        <div className="overflow-x-auto rounded-md border border-[#EBDCD7]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EBDCD7] bg-[#FFFFFF] text-[#332725]">
              <tr>
                <th className="px-4 py-3 font-semibold">SKU</th>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Unit Price</th>
                <th className="px-4 py-3 font-semibold">Stock Count</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Quick Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBDCD7] bg-[#FFFFFF]">
              {filtered.map((p) => {
                const currentQty = stockDrafts[p.sku] ?? p.stockQty ?? 250;
                const currentPrice = priceDrafts[p.sku] ?? p.price;
                const isLow = currentQty > 0 && currentQty <= p.minOrderQty * 2;

                return (
                  <tr key={p.id} className="hover:bg-[#FFF5F2]">
                    <td className="px-4 py-3 font-mono font-bold text-[#332725]">
                      {p.sku}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#332725]">{p.name}</div>
                      <div className="text-[11px] text-[#6F5A56]">
                        MOQ {p.minOrderQty} pcs
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Input
                        type="number"
                        min={1}
                        aria-label={`Price for ${p.sku}`}
                        value={currentPrice}
                        onChange={(e) =>
                          setPriceDrafts((prev) => ({
                            ...prev,
                            [p.sku]: Math.max(1, Number(e.target.value) || 1),
                          }))
                        }
                        className="h-8 w-24 text-xs"
                      />
                      <span className="mt-0.5 block text-[10px] text-[#6F5A56]">
                        {formatINR(currentPrice)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setStockDrafts((prev) => ({
                              ...prev,
                              [p.sku]: Math.max(0, currentQty - 25),
                            }))
                          }
                          className="rounded border border-[#EBDCD7] px-2 py-1 text-[11px] font-semibold hover:bg-[#FFFFFF]"
                        >
                          -25
                        </button>
                        <Input
                          type="number"
                          min={0}
                          aria-label={`Stock count for ${p.sku}`}
                          value={currentQty}
                          onChange={(e) =>
                            setStockDrafts((prev) => ({
                              ...prev,
                              [p.sku]: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          className="h-8 w-24 text-center text-xs font-bold"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setStockDrafts((prev) => ({
                              ...prev,
                              [p.sku]: currentQty + 25,
                            }))
                          }
                          className="rounded border border-[#EBDCD7] px-2 py-1 text-[11px] font-semibold hover:bg-[#FFFFFF]"
                        >
                          +25
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {currentQty <= 0 ? (
                        <Badge variant="outline" className="border-red-500/35 bg-[#2A1515] text-red-300">
                          Out of Stock
                        </Badge>
                      ) : isLow ? (
                        <Badge variant="gold">Low Stock</Badge>
                      ) : (
                        <Badge variant="outline" className="border-[#1FA855]/40 bg-[#12261C] text-[#593C3B]">
                          In Stock
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        disabled={savingSku === p.sku}
                        onClick={() => void handleSaveRow(p)}
                      >
                        {savingSku === p.sku ? "Saving..." : "Save"}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bulk SKU Stock CSV Updater */}
      <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-5">
        <h3 className="font-heading text-base font-bold text-[#332725]">
          Bulk SKU Stock Update (CSV: sku,stockQty,optionalPrice)
        </h3>
        <textarea
          rows={4}
          value={bulkCsv}
          onChange={(e) => setBulkCsv(e.target.value)}
          className="mt-2 w-full rounded-md border border-[#EBDCD7] bg-[#FFF5F2] p-3 font-mono text-xs text-[#332725] focus:border-[#593C3B] focus:outline-none"
        />
        <div className="mt-3 flex justify-end">
          <Button size="sm" onClick={() => void handleBulkSkuUpdate()}>
            <Upload className="size-3.5" />
            Apply Bulk SKU Updates
          </Button>
        </div>
      </div>
    </div>
  );
}
