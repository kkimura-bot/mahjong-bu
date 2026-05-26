"use client";

/**
 * グループホーム用ヘッダー
 * ゲスト時はゲストバッジ、ユーザー時はユーザーメニューを表示する
 */

import Link from "next/link";
import { GuestBadge } from "@/components/auth/guest-badge";
import { UserMenu } from "@/components/auth/user-menu";
import { useAuth } from "@/components/auth/auth-context";
import { MahjongLogo } from "@/components/mahjong/mahjong-logo";

/** 背景に麻雀牌のシルエットを薄く散りばめるSVGパターン */
function TilePatternBg() {
  const tiles = ["東", "南", "西", "北", "中", "發", "白", "一", "九"];
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {tiles.map((tile, i) => {
        const x = (i % 9) * 12.5 + 4;
        const y = i < 5 ? 30 : 15;
        return (
          <text
            key={i}
            x={`${x}%`}
            y={y}
            fill="rgba(232,161,90,0.07)"
            fontSize="14"
            fontWeight="bold"
            fontFamily="Noto Sans JP, sans-serif"
            textAnchor="middle"
          >
            {tile}
          </text>
        );
      })}
    </svg>
  );
}

export function GroupHeader() {
  const { user } = useAuth();

  return (
    <header
      className="sticky top-0 z-40 h-14 px-4 flex items-center justify-between bg-[rgba(13,21,41,0.90)] backdrop-blur-[12px] border-b border-white/06"
    >
      <TilePatternBg />

      {/* 左：グループ一覧に戻る */}
      <Link
        href="/groups"
        className="w-10 h-10 flex items-center justify-center relative z-10 text-white/50 hover:text-white/80 transition-colors"
        aria-label="グループ一覧"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 15l-5-5 5-5" />
        </svg>
      </Link>

      {/* 中央ロゴ */}
      <div className="flex-1 flex items-center justify-center relative z-10">
        <MahjongLogo size="sm" />
      </div>

      {/* 右：ゲスト or ユーザーメニュー */}
      <div className="w-auto flex items-center justify-end relative z-10 min-w-[40px]">
        {user?.isAnonymous && <GuestBadge />}
        {user && !user.isAnonymous && <UserMenu />}
        {/* 未認証 or ロード中は空 */}
      </div>
    </header>
  );
}
