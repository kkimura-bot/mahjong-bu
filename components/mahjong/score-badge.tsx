import { cn } from "@/lib/utils";
import { formatPoint, formatProfit } from "@/lib/mahjong/calculator";

type ScoreBadgeProps = {
  value: number;
  type: "point" | "profit";
  className?: string;
};

export function ScoreBadge({ value, type, className }: ScoreBadgeProps) {
  const isPlus = value > 0;
  const isMinus = value < 0;

  const displayText =
    type === "point" ? formatPoint(value) : formatProfit(value);

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-0.5 text-xs font-bold font-score",
        isPlus && "bg-[rgba(34,197,94,0.12)] border border-[rgba(34,197,94,0.25)] text-[#22C55E]",
        isMinus && "bg-[rgba(239,68,68,0.12)] border border-[rgba(239,68,68,0.25)] text-[#EF4444]",
        !isPlus && !isMinus && "bg-white/06 border border-white/12 text-white/50",
        className
      )}
    >
      {displayText}
    </span>
  );
}

type PointValueProps = {
  value: number;
  className?: string;
  showPlus?: boolean;
};

export function PointValue({ value, className, showPlus = true }: PointValueProps) {
  const isPlus = value > 0;
  const isMinus = value < 0;
  const text = showPlus ? formatPoint(value) : value.toFixed(1);

  return (
    <span
      className={cn(
        "font-score",
        isPlus && "text-[#22C55E]",
        isMinus && "text-[#EF4444]",
        !isPlus && !isMinus && "text-white/50",
        className
      )}
    >
      {text}
    </span>
  );
}

export function ProfitValue({ value, className, showPlus = true }: PointValueProps) {
  const isPlus = value > 0;
  const isMinus = value < 0;
  const text = showPlus ? formatProfit(value) : `中${Math.abs(value).toLocaleString()}`;

  return (
    <span
      className={cn(
        "font-score",
        isPlus && "text-[#22C55E]",
        isMinus && "text-[#EF4444]",
        !isPlus && !isMinus && "text-white/50",
        className
      )}
    >
      {text}
    </span>
  );
}
