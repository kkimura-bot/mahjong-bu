import { cn } from "@/lib/utils";

type PlayerAvatarProps = {
  initial: string;
  size?: "sm" | "md" | "lg" | "xl";
  isFirst?: boolean;
  /** プレイヤーIDに基づいて風牌を決定するためのID */
  playerId?: string;
  className?: string;
};

const sizeClasses = {
  sm: { outer: "w-7 h-9 text-[10px] rounded-[3px]", wind: "text-[7px] top-0.5 right-0.5" },
  md: { outer: "w-8 h-11 text-xs rounded-[4px]", wind: "text-[8px] top-0.5 right-0.5" },
  lg: { outer: "w-10 h-13 text-sm rounded-[5px]", wind: "text-[9px] top-0.5 right-0.5" },
  xl: { outer: "w-16 h-20 text-xl rounded-[7px]", wind: "text-xs top-1 right-1" },
};

/** プレイヤーIDから風牌を決定（固定） */
function getWindTile(playerId?: string): string {
  if (!playerId) return "";
  const map: Record<string, string> = {
    p1: "東",
    p2: "南",
    p3: "西",
    p4: "北",
  };
  // IDのハッシュで決定（4人以上対応）
  if (map[playerId]) return map[playerId];
  const charCode = playerId.charCodeAt(playerId.length - 1);
  return ["東", "南", "西", "北"][charCode % 4];
}

/**
 * 麻雀牌スタイルのプレイヤーアバター
 * - 白い牌の形状（長方形・丸角）
 * - プレイヤーごとに東南西北の風牌デコレーション
 * - 1位は金色の縁取り＋グロー
 */
export function PlayerAvatar({
  initial,
  size = "md",
  isFirst = false,
  playerId,
  className,
}: PlayerAvatarProps) {
  const s = sizeClasses[size];
  const windTile = getWindTile(playerId);

  return (
    <div
      className={cn(
        "relative flex items-center justify-center font-bold flex-shrink-0",
        s.outer,
        // 牌の質感：クリーム色背景 + 影
        "bg-[#F5F0E8]",
        "shadow-[0_2px_6px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.8)]",
        // 1位は金色縁取り
        isFirst
          ? "border-2 border-[#E8A15A] shadow-[0_0_16px_rgba(232,161,90,0.50),0_2px_6px_rgba(0,0,0,0.4)]"
          : "border border-[rgba(255,255,255,0.30)]",
        className
      )}
    >
      {/* 内側の枠線装飾 */}
      <div
        className={cn(
          "absolute inset-[2px] rounded-[inherit]",
          "border",
          isFirst ? "border-[#E8A15A]/40" : "border-[rgba(0,0,0,0.08)]"
        )}
      />

      {/* イニシャル文字 */}
      <span
        className={cn(
          "relative z-10 leading-none select-none",
          isFirst ? "text-[#E8A15A]" : "text-[#1A1A2E]"
        )}
        style={{
          fontFamily: "Noto Sans JP, sans-serif",
          textShadow: isFirst ? "0 0 8px rgba(232,161,90,0.6)" : "none",
        }}
      >
        {initial}
      </span>

      {/* 風牌デコレーション（右上） */}
      {windTile && (
        <span
          className={cn(
            "absolute leading-none select-none font-bold",
            s.wind,
            isFirst ? "text-[#E8A15A]" : "text-[rgba(100,80,60,0.7)]"
          )}
          style={{ fontFamily: "Noto Sans JP, sans-serif" }}
        >
          {windTile}
        </span>
      )}
    </div>
  );
}
