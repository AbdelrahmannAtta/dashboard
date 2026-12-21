import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-9 w-full rounded-lg border border-[#27272A] bg-[#111111] px-3 py-1 text-sm text-white placeholder:text-zinc-500 transition-colors focus-visible:outline-none focus-visible:border-[#D6A51F] focus-visible:ring-1 focus-visible:ring-[#D6A51F]/50 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
