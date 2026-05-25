"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type BottomNavProps = {
  groupId: string;
};

/** 中牌アイコン（ホーム用） */
function IconChun({ active }: { active: boolean }) {
  return (
    <div
      className={cn(
        "w-6 h-8 rounded-[3px] flex items-center justify-center flex-shrink-0",
        "border transition-all duration-150",
        active
          ? "bg-[#F5F0E8] border-[#E8A15A] shadow-[0_0_8px_rgba(232,161,90,0.5)]"
          : "bg-white/08 border-white/20"
      )}
    >
      <span
        className={cn(
          "text-xs font-bold leading-none select-none",
          active ? "text-[#CC2211]" : "text-white/30"
        )}
      >
        中
      </span>
    </div>
  );
}

/** 牌山アイコン（ランキング用） */
function IconTileStack({ active }: { active: boolean }) {
  const color = active ? "#E8A15A" : "rgba(255,255,255,0.35)";
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      {/* 3段の牌を積んだシルエット */}
      <rect x="3" y="15" width="16" height="5" rx="1.5" fill={color} opacity={active ? 1 : 0.6} />
      <rect x="5" y="9" width="12" height="5" rx="1.5" fill={color} opacity={active ? 0.85 : 0.45} />
      <rect x="7" y="4" width="8" height="4" rx="1.5" fill={color} opacity={active ? 0.7 : 0.3} />
      {/* 王冠的なトップ飾り */}
      {active && (
        <polygon points="11,1 12.5,3.5 11,2.8 9.5,3.5" fill="#E8A15A" />
      )}
    </svg>
  );
}

/** 牌を並べたアイコン（履歴用） */
function IconTileRow({ active }: { active: boolean }) {
  const color = active ? "#E8A15A" : "rgba(255,255,255,0.35)";
  const opacity = active ? 1 : 0.6;
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      {/* 3枚の牌を横に並べる */}
      <rect x="1" y="6" width="6" height="10" rx="1.5" fill={color} opacity={opacity} />
      <rect x="8" y="6" width="6" height="10" rx="1.5" fill={color} opacity={opacity * 0.8} />
      <rect x="15" y="6" width="6" height="10" rx="1.5" fill={color} opacity={opacity * 0.6} />
      {/* 牌の縦ライン装飾 */}
      <line x1="4" y1="8" x2="4" y2="14" stroke={active ? "rgba(204,34,17,0.6)" : "rgba(255,255,255,0.15)"} strokeWidth="1" />
      <line x1="11" y1="8" x2="11" y2="14" stroke={active ? "rgba(204,34,17,0.5)" : "rgba(255,255,255,0.12)"} strokeWidth="1" />
      <line x1="18" y1="8" x2="18" y2="14" stroke={active ? "rgba(204,34,17,0.4)" : "rgba(255,255,255,0.1)"} strokeWidth="1" />
    </svg>
  );
}

/** 「打」の文字アイコン（入力ボタン用） */
function IconDa() {
  return (
    <span
      className="text-[#0D1529] font-bold leading-none select-none"
      style={{ fontSize: "20px", fontFamily: "Noto Sans JP, sans-serif" }}
    >
      打
    </span>
  );
}

export function BottomNav({ groupId }: BottomNavProps) {
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === `/g/${groupId}`) {
      return pathname === `/g/${groupId}`;
    }
    return pathname.startsWith(path);
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#111C36] border-t border-white/08"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="max-w-[640px] mx-auto flex h-16">
        {/* ホーム：中牌アイコン */}
        <Link
          href={`/g/${groupId}`}
          className="flex-1 flex flex-col items-center justify-center gap-1 min-h-[44px]"
        >
          <IconChun active={isActive(`/g/${groupId}`)} />
          <span
            className={cn(
              "text-[10px] transition-colors",
              isActive(`/g/${groupId}`)
                ? "text-[#E8A15A] font-medium"
                : "text-white/40"
            )}
          >
            ホーム
          </span>
        </Link>

        {/* 対局入力（中央の特別扱いボタン） */}
        <Link
          href={`/g/${groupId}/games/new`}
          className="flex-1 flex flex-col items-center justify-center gap-1 min-h-[44px]"
        >
          <div
            className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center -translate-y-3",
              "bg-[#E8A15A] shadow-[0_4px_16px_rgba(232,161,90,0.4)]",
              "transition-transform hover:scale-105"
            )}
          >
            <IconDa />
          </div>
        </Link>

        {/* ランキング：牌山アイコン */}
        <Link
          href={`/g/${groupId}/ranking`}
          className="flex-1 flex flex-col items-center justify-center gap-1 min-h-[44px]"
        >
          <IconTileStack active={isActive(`/g/${groupId}/ranking`)} />
          <span
            className={cn(
              "text-[10px] transition-colors",
              isActive(`/g/${groupId}/ranking`)
                ? "text-[#E8A15A] font-medium"
                : "text-white/40"
            )}
          >
            ランキング
          </span>
        </Link>

        {/* 履歴：牌並びアイコン */}
        <Link
          href={`/g/${groupId}/games`}
          className="flex-1 flex flex-col items-center justify-center gap-1 min-h-[44px]"
        >
          <IconTileRow active={isActive(`/g/${groupId}/games`)} />
          <span
            className={cn(
              "text-[10px] transition-colors",
              isActive(`/g/${groupId}/games`)
                ? "text-[#E8A15A] font-medium"
                : "text-white/40"
            )}
          >
            履歴
          </span>
        </Link>
      </div>
    </nav>
  );
}
