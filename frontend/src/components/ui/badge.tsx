import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-sm border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#5B1842] text-white",
        pink: "border-[#5B1842]/20 bg-[#F8ECE8] text-[#461133]",
        gold: "border-[#D4A437]/40 bg-[#FEF3C7] text-[#78350F]",
        secondary: "border-[#E8DDD7] bg-[#F8ECE8]/60 text-[#461133]",
        outline: "border-[#E8DDD7] bg-white text-[#6B7280]",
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
