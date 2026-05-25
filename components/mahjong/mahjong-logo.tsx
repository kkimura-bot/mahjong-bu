import { cn } from "@/lib/utils";

type MahjongLogoProps = {
  /** タイルのサイズ */
  size?: "sm" | "md" | "lg";
  /** テキストを非表示にする */
  iconOnly?: boolean;
  className?: string;
};

const tileSize = {
  sm: { tile: "w-7 h-9", text: "text-base", radius: "rounded-[3px]" },
  md: { tile: "w-9 h-11", text: "text-xl", radius: "rounded-[4px]" },
  lg: { tile: "w-12 h-16", text: "text-3xl", radius: "rounded-[5px]" },
};

/**
 * 麻雀牌（中牌）をモチーフにしたSVGロゴ
 * ヘッダー等で「麻雀部」のブランドを表現する
 */
export function MahjongTileIcon({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const s = tileSize[size];
  return (
    <div
      className={cn(
        s.tile,
        s.radius,
        "relative flex items-center justify-center flex-shrink-0",
        "bg-[#F5F0E8] shadow-[0_2px_8px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.8)]",
        className
      )}
    >
      {/* 外枠の装飾ライン */}
      <div
        className={cn(
          "absolute inset-[2px]",
          s.radius,
          "border border-[#E8A15A]/60"
        )}
      />
      {/* 中の文字（赤） */}
      <span
        className={cn(
          s.text,
          "font-bold leading-none select-none z-10",
          "text-[#CC2211]"
        )}
        style={{ textShadow: "0 1px 2px rgba(0,0,0,0.15)" }}
      >
        中
      </span>
    </div>
  );
}

/**
 * ヘッダー用 「麻雀部」 ロゴコンポーネント
 * タイルアイコン + テキストの組み合わせ
 */
export function MahjongLogo({ size = "md", iconOnly = false, className }: MahjongLogoProps) {
  const textSizeClass =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <MahjongTileIcon size={size} />
      {!iconOnly && (
        <span
          className={cn(
            textSizeClass,
            "font-bold tracking-wide text-white"
          )}
          style={{
            textShadow: "0 0 12px rgba(232,161,90,0.4)",
          }}
        >
          麻雀部
        </span>
      )}
    </div>
  );
}
