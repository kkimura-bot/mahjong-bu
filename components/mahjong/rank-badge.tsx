import { Crown } from "lucide-react";
import { cn } from "@/lib/utils";

type RankBadgeProps = {
  rank: number;
  className?: string;
  compact?: boolean;
};

export function RankBadge({ rank, className, compact = false }: RankBadgeProps) {
  if (rank === 1) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold",
          "bg-[rgba(232,161,90,0.18)] border border-[rgba(232,161,90,0.40)] text-[#E8A15A]",
          className
        )}
      >
        <Crown className="w-3.5 h-3.5" />
        {!compact && "1位"}
      </span>
    );
  }

  if (rank === 2) {
    return (
      <span
        className={cn(
          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
          "bg-[rgba(148,163,184,0.12)] text-[#94A3B8]",
          className
        )}
      >
        {compact ? "2" : "2位"}
      </span>
    );
  }

  if (rank === 3) {
    return (
      <span
        className={cn(
          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
          "bg-[rgba(180,83,9,0.12)] text-[#B45309]",
          className
        )}
      >
        {compact ? "3" : "3位"}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs",
        "bg-white/06 text-white/30",
        className
      )}
    >
      {compact ? "4" : "4位"}
    </span>
  );
}
