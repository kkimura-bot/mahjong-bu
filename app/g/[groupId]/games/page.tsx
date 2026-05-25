"use client";

import { useState } from "react";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import {
  MOCK_GAMES,
  MOCK_PLAYERS,
  CURRENT_PLAYER_ID,
  Game,
} from "@/lib/mahjong/mock-data";
import { BottomNav } from "@/components/mahjong/bottom-nav";
import { PageHeader } from "@/components/mahjong/page-header";
import { GameCard } from "@/components/mahjong/game-card";
import { cn } from "@/lib/utils";

type FilterKey = "all" | "thisMonth" | "lastMonth" | "myGames";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "全期間" },
  { key: "thisMonth", label: "今月" },
  { key: "lastMonth", label: "先月" },
  { key: "myGames", label: "自分参加" },
];

function groupGamesByMonth(games: Game[]): Map<string, Game[]> {
  const grouped = new Map<string, Game[]>();
  for (const game of games) {
    const monthKey = format(new Date(game.playedAt), "yyyy年M月");
    if (!grouped.has(monthKey)) {
      grouped.set(monthKey, []);
    }
    grouped.get(monthKey)!.push(game);
  }
  return grouped;
}

export default function GamesPage() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const groupId = "demo";

  const now = new Date();
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

  const filteredGames = [...MOCK_GAMES]
    .sort(
      (a, b) =>
        new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime()
    )
    .filter((game) => {
      const gameDate = new Date(game.playedAt);
      if (activeFilter === "thisMonth") return gameDate >= thisMonthStart;
      if (activeFilter === "lastMonth")
        return gameDate >= lastMonthStart && gameDate <= lastMonthEnd;
      if (activeFilter === "myGames")
        return game.entries.some((e) => e.playerId === CURRENT_PLAYER_ID);
      return true;
    });

  const groupedGames = groupGamesByMonth(filteredGames);

  return (
    <div className="min-h-screen bg-[#0D1529] pb-24">
      <PageHeader title="対局履歴" />

      {/* フィルタバー */}
      <div className="sticky top-14 bg-[#0D1529] z-30 px-4 py-2 border-b border-white/06">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {FILTERS.map((filter) => (
            <button
              key={filter.key}
              onClick={() => setActiveFilter(filter.key)}
              className={cn(
                "flex-shrink-0 px-3 py-1.5 rounded-full text-xs transition-colors",
                activeFilter === filter.key
                  ? "bg-[rgba(232,161,90,0.15)] border border-[rgba(232,161,90,0.35)] text-[#E8A15A] font-medium"
                  : "bg-white/06 border border-white/10 text-white/60"
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* 月別対局リスト */}
      <div className="px-4 pt-3">
        {filteredGames.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-16">
            <span className="text-white/20 text-4xl mb-3">🀄</span>
            <p className="text-white/40 text-sm">対局が見つかりません</p>
          </div>
        ) : (
          Array.from(groupedGames.entries()).map(([monthKey, games]) => (
            <div key={monthKey} className="mb-6">
              <div className="text-white/40 text-xs font-medium uppercase tracking-wide mb-2">
                {monthKey}
              </div>
              <div className="flex flex-col gap-2">
                {games.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    players={MOCK_PLAYERS}
                    currentPlayerId={CURRENT_PLAYER_ID}
                    groupId={groupId}
                  />
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      <BottomNav groupId={groupId} />
    </div>
  );
}
