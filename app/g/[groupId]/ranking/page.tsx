"use client";

import { useState } from "react";
import {
  MOCK_GAMES,
  MOCK_PLAYERS,
  PlayerStats,
  calcPlayerStats,
  CURRENT_PLAYER_ID,
} from "@/lib/mahjong/mock-data";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { BottomNav } from "@/components/mahjong/bottom-nav";
import { PageHeader } from "@/components/mahjong/page-header";
import { PlayerAvatar } from "@/components/mahjong/player-avatar";
import { PointValue, ProfitValue } from "@/components/mahjong/score-badge";
import { cn } from "@/lib/utils";

type TabKey = "point" | "profit" | "avgRank";

const TABS: { key: TabKey; label: string }[] = [
  { key: "point", label: "総ポイント" },
  { key: "profit", label: "収支" },
  { key: "avgRank", label: "平均順位" },
];

// 上位3位のグラフ用カラー
const CHART_COLORS = ["#E8A15A", "#94A3B8", "#B45309", "#6B7280"];

export default function RankingPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("point");
  const groupId = "demo";

  const allStats = calcPlayerStats(MOCK_GAMES, MOCK_PLAYERS);

  // タブに応じてソート
  const sortedStats = [...allStats].sort((a, b) => {
    if (activeTab === "point") return b.totalPoint - a.totalPoint;
    if (activeTab === "profit") return b.totalProfit - a.totalProfit;
    // 平均順位は数値が小さい方が上
    if (activeTab === "avgRank")
      return a.avgRank - b.avgRank;
    return 0;
  });

  const top1 = sortedStats[0];
  const rest = sortedStats.slice(1);
  const top1Player = MOCK_PLAYERS.find((p) => p.id === top1.playerId)!;

  // スコア推移グラフ用データ（時系列順の累積ポイント）
  const sortedGames = [...MOCK_GAMES].sort(
    (a, b) => new Date(a.playedAt).getTime() - new Date(b.playedAt).getTime()
  );

  const chartData = sortedGames.map((game, gameIndex) => {
    const entry: Record<string, number | string> = { name: `#${gameIndex + 1}` };
    // 各プレイヤーの累積ポイントを計算
    for (const player of MOCK_PLAYERS) {
      const gamesUpToNow = sortedGames.slice(0, gameIndex + 1);
      let cumPoint = 0;
      for (const g of gamesUpToNow) {
        const e = g.entries.find((e) => e.playerId === player.id);
        if (e) cumPoint = Math.round((cumPoint + e.point) * 10) / 10;
      }
      entry[player.id] = cumPoint;
    }
    return entry;
  });

  const getTabValue = (stats: PlayerStats) => {
    if (activeTab === "point") return stats.totalPoint;
    if (activeTab === "profit") return stats.totalProfit;
    return stats.avgRank;
  };

  return (
    <div className="min-h-screen bg-[#0D1529] pb-24">
      <PageHeader title="ランキング" />

      {/* タブバー */}
      <div className="sticky top-14 bg-[#0D1529] z-30 border-b border-white/08 px-4">
        <div className="flex">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "flex-1 pb-3 pt-2 text-sm font-medium transition-colors",
                activeTab === tab.key
                  ? "text-[#E8A15A] font-bold border-b-2 border-[#E8A15A]"
                  : "text-white/40"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1位ヒーロー演出 */}
      <div className="mx-4 mt-5 mb-3">
        <div
          className="p-5 rounded-[16px] text-center"
          style={{
            background: "rgba(232,161,90,0.08)",
            border: "1px solid rgba(232,161,90,0.25)",
            boxShadow: "0 0 24px rgba(232,161,90,0.15)",
          }}
        >
          {/* タイトル装飾（牌でデコレーション） */}
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-lg opacity-40 select-none">🀅</span>
            <span className="text-2xl select-none" style={{ filter: "drop-shadow(0 0 8px rgba(232,161,90,0.6))" }}>🀄</span>
            <span className="text-lg opacity-40 select-none">🀅</span>
          </div>
          <PlayerAvatar
            initial={top1Player.avatarInitial}
            size="xl"
            isFirst
            playerId={top1Player.id}
            className="mx-auto"
          />
          <div className="text-white font-bold text-lg mt-2">
            {top1Player.name}
          </div>
          <div className="inline-flex items-center gap-1 mt-1 rounded-full px-2.5 py-0.5 text-xs font-bold bg-[rgba(232,161,90,0.18)] border border-[rgba(232,161,90,0.40)] text-[#E8A15A]">
            <span className="text-sm">🀄</span>
            1位
          </div>

          {/* 3列数値 */}
          <div className="mt-4 grid grid-cols-3 divide-x divide-white/08">
            <div className="text-center py-2">
              <div className="text-white/50 text-[10px] uppercase tracking-wide mb-1">
                総ポイント
              </div>
              <PointValue
                value={top1.totalPoint}
                className="font-bold text-xl block"
              />
            </div>
            <div className="text-center py-2">
              <div className="text-white/50 text-[10px] mb-1">収支</div>
              <ProfitValue
                value={top1.totalProfit}
                className="font-bold text-xl block"
              />
            </div>
            <div className="text-center py-2">
              <div className="text-white/50 text-[10px] mb-1">対局数</div>
              <span className="text-white font-bold text-xl font-score">
                {top1.gameCount}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2位以下リスト */}
      <div className="px-4 flex flex-col gap-2 mb-6">
        {rest.map((stats, idx) => {
          const rank = idx + 2;
          const player = MOCK_PLAYERS.find((p) => p.id === stats.playerId)!;
          const isCurrentPlayer = stats.playerId === CURRENT_PLAYER_ID;

          const rankStyle =
            rank === 2
              ? "bg-[rgba(148,163,184,0.08)] border border-[rgba(148,163,184,0.15)]"
              : rank === 3
              ? "bg-[rgba(180,83,9,0.08)] border border-[rgba(180,83,9,0.15)]"
              : "bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.06)]";

          // 2位は🀅（發）、3位は🀆（白）
          const rankTileEmoji =
            rank === 2 ? "🀅" : rank === 3 ? "🀆" : null;

          const rankTextColor =
            rank === 2
              ? "text-[#94A3B8]"
              : rank === 3
              ? "text-[#B45309]"
              : "text-white/30";

          return (
            <div
              key={stats.playerId}
              className={cn(
                "flex items-center gap-3 p-4 rounded-xl",
                rankStyle,
                isCurrentPlayer && "border-[rgba(232,161,90,0.20)]"
              )}
            >
              <div className={cn("w-7 text-center font-bold text-sm", rankTextColor)}>
                {rankTileEmoji ? (
                  <span className="text-lg leading-none select-none">{rankTileEmoji}</span>
                ) : (
                  rank
                )}
              </div>
              <PlayerAvatar
                initial={player.avatarInitial}
                size="lg"
                isFirst={false}
                playerId={player.id}
              />
              <span className="text-white text-base font-medium flex-1">
                {player.name}
              </span>
              <div className="text-right">
                {activeTab === "point" && (
                  <>
                    <PointValue
                      value={stats.totalPoint}
                      className="font-bold text-base block"
                    />
                    <span className="text-white/40 text-xs font-score">
                      {stats.gameCount}戦
                    </span>
                  </>
                )}
                {activeTab === "profit" && (
                  <>
                    <ProfitValue
                      value={stats.totalProfit}
                      className="font-bold text-base block"
                    />
                    <span className="text-white/40 text-xs font-score">
                      {stats.gameCount}戦
                    </span>
                  </>
                )}
                {activeTab === "avgRank" && (
                  <>
                    <span className="font-score font-bold text-base text-white block">
                      {stats.avgRank.toFixed(2)}
                    </span>
                    <span className="text-white/40 text-xs font-score">
                      {stats.gameCount}戦
                    </span>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* スコア推移グラフ */}
      <div className="mx-4 mb-6">
        <div className="text-white/60 text-xs font-medium uppercase tracking-wide mb-3">
          スコア推移
        </div>
        <div className="bg-[#18243D] border border-white/08 rounded-xl p-4">
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis
                dataKey="name"
                tick={{ fill: "rgba(255,255,255,0.40)", fontSize: 10 }}
                axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
              />
              <YAxis
                tick={{ fill: "rgba(255,255,255,0.40)", fontSize: 10 }}
                axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
              />
              <Tooltip
                contentStyle={{
                  background: "#18243D",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "8px",
                  color: "#FFFFFF",
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: "10px", color: "rgba(255,255,255,0.60)" }}
              />
              {MOCK_PLAYERS.map((player, idx) => (
                <Line
                  key={player.id}
                  type="monotone"
                  dataKey={player.id}
                  name={player.name}
                  stroke={CHART_COLORS[idx]}
                  strokeWidth={2}
                  dot={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <BottomNav groupId={groupId} />
    </div>
  );
}
