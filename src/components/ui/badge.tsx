import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-[#D6A51F]/30 bg-[#D6A51F]/10 text-[#E8B923]",
        secondary: "border-[#2A2A2E] bg-[#1D1D20] text-zinc-300",
        success: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
        info: "border-blue-500/25 bg-blue-500/10 text-blue-400",
        warning: "border-orange-500/25 bg-orange-500/10 text-orange-400",
        danger: "border-red-500/25 bg-red-500/10 text-red-400",
        outline: "border-[#2A2A2E] bg-transparent text-zinc-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
