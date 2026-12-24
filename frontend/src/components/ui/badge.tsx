import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-xs border px-2 py-0.5 text-[10px] font-semibold tracking-[0.06em] uppercase whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#593C3B] text-[#FFF5F2]",
        pink: "border-[#D9A69C] bg-[#F9ECE8] text-[#593C3B]",
        gold: "border-[#D9A69C] bg-[#E8EFE1] text-[#593C3B]",
        secondary: "border-[#EBDCD7] bg-[#FFF5F2] text-[#332725]",
        outline: "border-[#DEC9C2] bg-white text-[#6F5A56]",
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
