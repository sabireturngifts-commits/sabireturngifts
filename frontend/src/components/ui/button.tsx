import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-sm text-sm font-medium whitespace-nowrap transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#593C3B]/35 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF5F2] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-[#593C3B] text-[#FFF5F2] hover:bg-[#432C2B]",
        outline:
          "border border-[#C9D2C0] bg-transparent text-[#332725] hover:border-[#593C3B] hover:bg-[#F9ECE8] hover:text-[#593C3B]",
        secondary:
          "bg-[#F9ECE8] text-[#593C3B] hover:bg-[#E1E9D9]",
        softPink:
          "border border-[#D9A69C] bg-[#F9ECE8] text-[#593C3B] hover:bg-[#E1E9D9]",
        gold:
          "bg-[#593C3B] text-[#FFF5F2] font-semibold hover:bg-[#432C2B]",
        whatsapp:
          "bg-[#1A8744] text-white font-medium hover:bg-[#146C36]",
        ghost:
          "text-[#332725] hover:bg-[#F9ECE8] hover:text-[#593C3B]",
        link: "text-[#593C3B] underline underline-offset-4 hover:text-[#432C2B]",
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
