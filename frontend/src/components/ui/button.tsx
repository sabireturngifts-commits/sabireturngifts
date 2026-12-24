import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-semibold whitespace-nowrap transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111111] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-[#D4AF6A] text-[#111111] shadow-sm hover:bg-[#E5C689] active:scale-[0.985]",
        outline:
          "border border-[#D4AF6A]/35 bg-[#1B1B1B] text-[#F7F4ED] shadow-xs hover:border-[#D4AF6A] hover:bg-[#252525] hover:text-[#D4AF6A]",
        secondary:
          "border border-[#34302A] bg-[#252525] text-[#F7F4ED] hover:border-[#D4AF6A]/45 hover:bg-[#2F2A22]",
        softPink:
          "border border-[#D4AF6A]/30 bg-[#D4AF6A]/12 text-[#E6C98E] hover:bg-[#D4AF6A]/22",
        gold:
          "bg-gradient-to-r from-[#C8A158] via-[#E6C98E] to-[#D4AF6A] text-[#111111] font-bold shadow-sm hover:brightness-105 active:scale-[0.985]",
        whatsapp:
          "bg-[#1FA855] text-white font-semibold shadow-xs hover:bg-[#178E46] active:scale-[0.985]",
        ghost:
          "text-[#F7F4ED] hover:bg-[#252525] hover:text-[#D4AF6A]",
        link: "text-[#D4AF6A] underline-offset-4 hover:underline",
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
