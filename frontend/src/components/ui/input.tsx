import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-10 w-full rounded-md border border-[#3B362E] bg-[#1A1A1A] px-3.5 py-2 text-sm text-[#F7F4ED] transition-colors placeholder:text-[#7D7A74] focus:border-[#D4AF6A] focus:ring-2 focus:ring-[#D4AF6A]/25 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Input };
