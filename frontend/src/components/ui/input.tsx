import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-10 w-full rounded-sm border border-[#DEC9C2] bg-white px-3.5 py-2 text-sm text-[#332725] transition-colors placeholder:text-[#8C7773] focus:border-[#593C3B] focus:ring-2 focus:ring-[#593C3B]/15 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Input };
