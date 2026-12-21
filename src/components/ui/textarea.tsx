import * as React from "react";
import { cn } from "@/lib/utils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[84px] w-full rounded-lg border border-[#27272A] bg-[#111111] px-3 py-2 text-sm text-white placeholder:text-zinc-500 transition-colors focus-visible:outline-none focus-visible:border-[#D6A51F] focus-visible:ring-1 focus-visible:ring-[#D6A51F]/50 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };
