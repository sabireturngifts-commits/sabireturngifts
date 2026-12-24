import { useState } from "react";
import { CheckCircle2, Download, FileSpreadsheet, Upload } from "lucide-react";
import type { Product } from "@/types/catalog";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";

interface AdminBulkImportProps {
  onImported: () => Promise<void>;
}

const SAMPLE_CSV = `name,sku,categorySlug,subcategorySlug,price,minOrderQty,unitLabel,shortDescription,occasionSlugs,bestseller
"Gold Embossed Photocover Chocolate Bar","SRG-PC-201","chocolates-sweets","photocover-chocolates",65,30,"per bar","Premium 45g milk chocolate bar with gold-accented custom photo wrapper.","birthday-celebrations|wedding-functions",true
"Velvet Potli & Brass Kumkum Combo","SRG-CS-202","combo-sets","traditional-tamboolam-combos",180,25,"per combo","Silk-lined velvet potli paired with twin brass kumkum katori.","seemantham|valaikappu|navaratri",false`;

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCsvToProducts(csvText: string): Array<Partial<Product>> {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] ?? "";
    });
    return {
      name: row.name,
      sku: row.sku || undefined,
      categorySlug: row.categorySlug || "chocolates-sweets",
      subcategorySlug: row.subcategorySlug || "photocover-chocolates",
      price: Number(row.price) || 99,
      minOrderQty: Number(row.minOrderQty) || 25,
      unitLabel: row.unitLabel || "per piece",
      shortDescription: row.shortDescription || "Customised return gift item",
      occasionSlugs: (row.occasionSlugs || "")
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean),
      bestseller: row.bestseller?.toLowerCase() === "true",
      featured: true,
    };
  });
}

export function AdminBulkImport({ onImported }: AdminBulkImportProps) {
  const [rawInput, setRawInput] = useState<string>(SAMPLE_CSV);
  const [parsedPreview, setParsedPreview] = useState<Array<Partial<Product>>>(() =>
    parseCsvToProducts(SAMPLE_CSV)
  );
  const [importing, setImporting] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleParse = (text: string) => {
    setRawInput(text);
    setError(null);
    setResultMsg(null);
    const trimmed = text.trim();
    if (!trimmed) {
      setParsedPreview([]);
      return;
    }

    try {
      if (trimmed.startsWith("[")) {
        const json = JSON.parse(trimmed) as Array<Partial<Product>>;
        setParsedPreview(Array.isArray(json) ? json : []);
      } else {
        setParsedPreview(parseCsvToProducts(trimmed));
      }
    } catch {
      setError("Could not parse input. Ensure valid CSV rows or a JSON array.");
      setParsedPreview([]);
    }
  };

  const handleFilePick = async (file: File) => {
    const text = await file.text();
    handleParse(text);
  };

  const handleDownloadTemplate = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sabi-return-gifts-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportSubmit = async () => {
    if (parsedPreview.length === 0) return;
    setImporting(true);
    setError(null);
    setResultMsg(null);
    try {
      const res = await api.bulkImportProducts(parsedPreview);
      setResultMsg(`Successfully imported ${res.imported} products into the live catalog.`);
      await onImported();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bulk import failed.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-lg border border-[#34302A] bg-[#252525] p-6 sm:flex-row sm:items-center">
        <div>
          <Badge variant="pink">Batch Catalog Loader</Badge>
          <h2 className="mt-2 font-heading text-xl font-bold text-[#F7F4ED]">
            Bulk Upload Products via CSV or JSON
          </h2>
          <p className="mt-1 text-xs text-[#A6A6A6]">
            Upload a `.csv` or `.json` file (or paste rows directly) to add or update multiple
            return gifts in one action.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
            <Download className="size-4" />
            Download CSV Template
          </Button>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#D4AF6A] px-4 py-2 text-xs font-semibold text-[#111111] hover:bg-[#E5C689]">
            <FileSpreadsheet className="size-4" />
            Load CSV / JSON File
            <input
              type="file"
              accept=".csv,.json,text/csv,application/json"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFilePick(file);
              }}
            />
          </label>
        </div>
      </div>

      <div className="rounded-lg border border-[#34302A] bg-[#252525] p-6">
        <label htmlFor="bulk-textarea" className="block text-xs font-semibold text-[#F7F4ED]">
          CSV or JSON Data Input
        </label>
        <textarea
          id="bulk-textarea"
          rows={7}
          value={rawInput}
          onChange={(e) => handleParse(e.target.value)}
          className="mt-2 w-full rounded-md border border-[#34302A] bg-[#161616] p-3.5 font-mono text-xs text-[#F7F4ED] focus:border-[#D4AF6A] focus:outline-none"
        />

        {error && (
          <div className="mt-3 rounded-md border border-red-500/35 bg-[#2A1515] px-3.5 py-2 text-xs text-red-300">
            {error}
          </div>
        )}

        {resultMsg && (
          <div className="mt-3 flex items-center gap-2 rounded-md border border-[#1FA855]/40 bg-[#12261C] px-3.5 py-2.5 text-xs font-medium text-[#6EE7B7]">
            <CheckCircle2 className="size-4 shrink-0" />
            {resultMsg}
          </div>
        )}

        {/* Preview Table */}
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-sm font-bold text-[#F7F4ED]">
              Parsed Preview ({parsedPreview.length} rows ready)
            </h3>
            <Button
              size="sm"
              disabled={parsedPreview.length === 0 || importing}
              onClick={handleImportSubmit}
            >
              <Upload className="size-3.5" />
              {importing
                ? "Importing..."
                : `Import ${parsedPreview.length} Products`}
            </Button>
          </div>

          <div className="mt-3 overflow-x-auto rounded-md border border-[#34302A]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#34302A] bg-[#1E1D1A] text-[#F7F4ED]">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">SKU</th>
                  <th className="px-3.5 py-2.5 font-semibold">Product Name</th>
                  <th className="px-3.5 py-2.5 font-semibold">Category</th>
                  <th className="px-3.5 py-2.5 font-semibold">Price</th>
                  <th className="px-3.5 py-2.5 font-semibold">MOQ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#34302A] bg-[#252525]">
                {parsedPreview.map((item, idx) => (
                  <tr key={idx}>
                    <td className="px-3.5 py-2.5 font-mono text-[11px] text-[#A6A6A6]">
                      {item.sku || "AUTO"}
                    </td>
                    <td className="px-3.5 py-2.5 font-semibold text-[#F7F4ED]">
                      {item.name}
                    </td>
                    <td className="px-3.5 py-2.5 text-[#DDD8CE]">{item.categorySlug}</td>
                    <td className="px-3.5 py-2.5 font-semibold text-[#F7F4ED]">
                      {formatINR(Number(item.price) || 0)}
                    </td>
                    <td className="px-3.5 py-2.5 text-[#A6A6A6]">
                      {item.minOrderQty ?? 25} pcs
                    </td>
                  </tr>
                ))}
                {parsedPreview.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-[#A6A6A6]">
                      No valid rows parsed yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
