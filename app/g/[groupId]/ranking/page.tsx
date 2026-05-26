"use client";

import { use } from "react";
import Link from "next/link";
import { BottomNav } from "@/components/mahjong/bottom-nav";
import { PageHeader } from "@/components/mahjong/page-header";

export default function RankingPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = use(params);

  return (
    <div className="min-h-screen bg-[#0D1529] pb-24">
      <PageHeader title="ランキング"  />

      <div className="flex flex-col items-center justify-center pt-20 px-8 text-center">
        <div
          className="text-7xl mb-6 select-none"
          style={{ filter: "drop-shadow(0 0 16px rgba(232,161,90,0.3))", opacity: 0.6 }}
        >
          🀄
        </div>
        <p className="text-white/60 text-base mb-2">まだランキングデータがありません</p>
        <p className="text-white/35 text-sm leading-relaxed mb-8">
          対局を記録するとランキングが表示されます
        </p>
        <Link
          href={`/g/${groupId}/games/new`}
          className="px-6 py-3 bg-[#E8A15A] text-[#0D1529] font-bold rounded-[10px] text-sm"
          style={{ boxShadow: "0 4px 20px rgba(232,161,90,0.4)" }}
        >
          🀄 対局を記録する
        </Link>
      </div>

      <BottomNav groupId={groupId} />
    </div>
  );
}
