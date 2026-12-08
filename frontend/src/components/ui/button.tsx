import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#5B1842]/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-[#5B1842] text-white shadow-xs hover:bg-[#461133] active:scale-[0.99]",
        outline:
          "border border-[#E8DDD7] bg-white text-[#461133] shadow-xs hover:border-[#5B1842]/40 hover:bg-[#F8ECE8]",
        secondary:
          "bg-[#F8ECE8] text-[#461133] hover:bg-[#f0dde6]",
        softPink:
          "bg-[#F8ECE8] text-[#461133] border border-[#5B1842]/20 hover:bg-[#f1dce5]",
        gold:
          "bg-[#EAB308] text-[#1F2937] font-semibold shadow-xs hover:bg-[#D49B06]",
        whatsapp:
          "bg-[#1FA855] text-white font-semibold shadow-xs hover:bg-[#178E46]",
        ghost:
          "text-[#374151] hover:bg-[#F8ECE8] hover:text-[#461133]",
        link: "text-[#5B1842] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8.5 px-3.5 text-xs",
        lg: "h-11 px-7 text-sm",
        icon: "size-9",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
