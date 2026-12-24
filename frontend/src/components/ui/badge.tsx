import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-xs border px-2 py-0.5 text-[10px] font-semibold tracking-[0.06em] uppercase whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#064E3B] text-[#F8F7F0]",
        pink: "border-[#B6C9A8] bg-[#EFF3EA] text-[#064E3B]",
        gold: "border-[#B6C9A8] bg-[#E8EFE1] text-[#064E3B]",
        secondary: "border-[#E3E6DC] bg-[#F8F7F0] text-[#202820]",
        outline: "border-[#D6DCCF] bg-white text-[#5B655B]",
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
