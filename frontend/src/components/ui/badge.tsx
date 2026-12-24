import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-sm border px-2.5 py-0.5 text-[10px] font-bold tracking-[0.06em] uppercase whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#D4AF6A] text-[#111111]",
        pink: "border-[#D4AF6A]/35 bg-[#D4AF6A]/15 text-[#E6C98E]",
        gold: "border-[#D4AF6A]/60 bg-[#D4AF6A]/20 text-[#F4DDA8]",
        secondary: "border-[#3B362E] bg-[#1E1D1A] text-[#F7F4ED]",
        outline: "border-[#3A352C] bg-transparent text-[#A6A6A6]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
