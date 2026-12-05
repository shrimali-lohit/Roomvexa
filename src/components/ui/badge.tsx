import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#F1F5F9] text-[#1E293B]",
        success: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
        warning: "bg-amber-50 text-amber-700 border border-amber-200/70",
        destructive: "bg-red-50 text-red-700 border border-red-200/70",
        info: "bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]",
        emerald: "bg-[#1D4ED8] text-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
