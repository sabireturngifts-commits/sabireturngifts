import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-10 w-full rounded-md border border-[#E2E5E8] bg-white px-3.5 py-2 text-sm text-[#1D2938] transition-colors placeholder:text-[#58636D] focus:border-[#25364A] focus:ring-2 focus:ring-[#25364A]/15 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Input };
