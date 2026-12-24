import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PaginationBarProps {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
}

export function PaginationBar({
  page,
  pageSize,
  totalItems,
  onPageChange,
  itemLabel = "items",
}: PaginationBarProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems === 0 || totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  const pageNumbers: number[] = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-lg border border-[#34302A] bg-[#252525] px-4 py-3 text-xs sm:flex-row">
      <div className="text-[#A6A6A6]">
        Showing <strong className="text-[#F7F4ED]">{start}–{end}</strong> of{" "}
        <strong className="text-[#F7F4ED]">{totalItems}</strong> {itemLabel} (Page{" "}
        {safePage} of {totalPages})
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
        >
          <ChevronLeft className="size-3.5" />
          Prev
        </Button>

        {pageNumbers.map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onPageChange(num)}
            className={cn(
              "flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-md border px-2 text-xs font-semibold transition-colors",
              num === safePage
                ? "border-[#D4AF6A] bg-[#D4AF6A] text-[#111111]"
                : "border-[#34302A] bg-[#111111] text-[#F7F4ED] hover:bg-[#252525]"
            )}
          >
            {num}
          </button>
        ))}

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
        >
          Next
          <ChevronRight className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
