import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-3 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#E8A15A]/15 border border-[#E8A15A]/40 text-[#E8A15A]",
        plus: "bg-[rgba(34,197,94,0.12)] border border-[rgba(34,197,94,0.25)] text-[#22C55E] font-bold",
        minus: "bg-[rgba(239,68,68,0.12)] border border-[rgba(239,68,68,0.25)] text-[#EF4444] font-bold",
        zero: "bg-white/06 border border-white/12 text-white/50",
        rank1: "bg-[rgba(232,161,90,0.18)] border border-[rgba(232,161,90,0.40)] text-[#E8A15A] font-bold",
        rank2: "bg-[rgba(148,163,184,0.12)] text-[#94A3B8] font-semibold",
        rank3: "bg-[rgba(180,83,9,0.12)] text-[#B45309] font-semibold",
        rank4: "bg-white/06 text-white/30",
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
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
