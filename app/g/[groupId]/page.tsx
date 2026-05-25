import Link from "next/link";
import {
  MOCK_GAMES,
  MOCK_GROUP,
  MOCK_PLAYERS,
  calcPlayerStats,
  getRecentGamesForPlayer,
  CURRENT_PLAYER_ID,
} from "@/lib/mahjong/mock-data";
import { BottomNav } from "@/components/mahjong/bottom-nav";
import { GroupHeader } from "@/components/mahjong/group-header";
import { GameCard } from "@/components/mahjong/game-card";
import { PlayerAvatar } from "@/components/mahjong/player-avatar";
import { RankBadge } from "@/components/mahjong/rank-badge";
import { PointValue, ProfitValue } from "@/components/mahjong/score-badge";

export default function GroupHomePage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  // params は Next.js App Router では非同期（但しサーバーコンポーネントでは同期的に使える場合もある）
  // ここでは static な mock data を使うため groupId は "demo" 固定で動作
  const groupId = "demo";

  const stats = calcPlayerStats(MOCK_GAMES, MOCK_PLAYERS);
  const myStats = stats.find((s) => s.playerId === CURRENT_PLAYER_ID)!;
  const me = MOCK_PLAYERS.find((p) => p.id === CURRENT_PLAYER_ID)!;

  const recentGames = getRecentGamesForPlayer(MOCK_GAMES, CURRENT_PLAYER_ID, 5);
  const top3Stats = stats.slice(0, 3);

  const hasGames = MOCK_GAMES.length > 0;

  return (
    <div className="min-h-screen bg-[#0D1529] pb-24">
      <GroupHeader />

      {hasGames ? (
        <>
          {/* マイサマリーカード */}
          <div className="mt-4 mx-4">
            <div
              className="p-5 rounded-[16px] border border-white/10 relative overflow-hidden"
              style={{
                background: "linear-gradient(135deg, #1E2D50 0%, #162040 100%)",
              }}
            >
              {/* 牌パターン背景（薄く） */}
              <div
                className="absolute inset-0 pointer-events-none select-none"
                aria-hidden="true"
                style={{
                  fontSize: "28px",
                  lineHeight: "1",
                  letterSpacing: "4px",
                  padding: "8px",
                  opacity: 0.06,
                  color: "#E8A15A",
                  wordBreak: "break-all",
                  overflow: "hidden",
                  userSelect: "none",
                }}
              >
                {"🀇🀙🀐🀀🀄🀁🀅🀈🀚🀑🀂🀃🀆🀉🀛🀒🀊🀜🀓🀋🀝🀔🀌🀞🀕🀍🀟🀖🀎🀠🀗🀏🀡🀘"}
              </div>

              {/* 上段：アバター・名前・順位 */}
              <div className="flex items-center gap-3 relative z-10">
                <PlayerAvatar
                  initial={me.avatarInitial}
                  size="lg"
                  isFirst={myStats.rank === 1}
                  playerId={me.id}
                />
                <span className="text-white font-semibold text-base">{me.name}</span>
                <div className="ml-auto">
                  <RankBadge rank={myStats.rank} />
                </div>
              </div>

              {/* メイン数値 */}
              <div className="mt-4 grid grid-cols-3 gap-3 relative z-10">
                <div>
                  <div className="text-white/50 text-[10px] uppercase tracking-wide mb-1">
                    総合ポイント
                  </div>
                  <PointValue
                    value={myStats.totalPoint}
                    className="font-bold text-3xl block"
                  />
                </div>
                <div>
                  <div className="text-white/50 text-[10px] mb-1">収支</div>
                  <ProfitValue
                    value={myStats.totalProfit}
                    className="font-bold text-xl block"
                  />
                </div>
                <div>
                  <div className="text-white/50 text-[10px] mb-1">半荘数</div>
                  <span className="text-white text-xl font-bold font-score">
                    {myStats.gameCount}
                  </span>
                </div>
              </div>

              {/* 下段 */}
              <div className="mt-3 flex items-center gap-4 pt-3 border-t border-white/08 relative z-10">
                <span className="text-white/60 text-sm">
                  平均 {myStats.avgRank.toFixed(1)}位
                </span>
                <span className="text-white/60 text-sm">
                  {myStats.gameCount > 0
                    ? `${(myStats.totalPoint / myStats.gameCount) > 0 ? "+" : ""}${(myStats.totalPoint / myStats.gameCount).toFixed(1)}/半荘`
                    : "データなし"}
                </span>
              </div>
            </div>
          </div>

          {/* 直近の半荘 */}
          <div className="mt-5 px-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-white/60 text-xs font-medium tracking-wide flex items-center gap-1.5">
                <span>🀐</span>
                <span>直近の半荘</span>
              </span>
              <Link
                href={`/g/${groupId}/games`}
                className="text-[#E8A15A] text-xs font-medium"
              >
                すべて見る
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              {recentGames.map((game) => (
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

          {/* ランキングプレビュー */}
          <div className="mt-5 px-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-white/60 text-xs font-medium tracking-wide flex items-center gap-1.5">
                <span>🀄</span>
                <span>ランキング</span>
              </span>
              <Link
                href={`/g/${groupId}/ranking`}
                className="text-[#E8A15A] text-xs font-medium"
              >
                全員見る
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              {top3Stats.map((s) => {
                const player = MOCK_PLAYERS.find((p) => p.id === s.playerId)!;
                const isFirst = s.rank === 1;
                return (
                  <div
                    key={s.playerId}
                    className={`flex items-center gap-3 p-3 rounded-xl ${
                      isFirst
                        ? "bg-[rgba(232,161,90,0.08)] border border-[rgba(232,161,90,0.20)]"
                        : "bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.06)]"
                    }`}
                  >
                    <div className="w-7 text-center">
                      <RankBadge rank={s.rank} compact />
                    </div>
                    <PlayerAvatar
                      initial={player.avatarInitial}
                      size="md"
                      isFirst={isFirst}
                      playerId={player.id}
                    />
                    <span className="text-white text-sm font-medium flex-1">
                      {player.name}
                    </span>
                    <PointValue
                      value={s.totalPoint}
                      className="font-bold text-sm"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        /* 空状態（麻雀感UP） */
        <div className="flex flex-col items-center justify-center pt-24 px-8">
          {/* 大きな🀄 + 牌の散らし */}
          <div className="relative mb-4">
            <span
              className="block text-center select-none"
              style={{
                fontSize: "80px",
                lineHeight: "1",
                filter: "drop-shadow(0 0 20px rgba(232,161,90,0.35))",
                opacity: 0.85,
              }}
            >
              🀄
            </span>
            {/* 周囲に小さい牌を散らす */}
            <span
              className="absolute -top-2 -left-4 text-2xl opacity-30 select-none"
              style={{ transform: "rotate(-15deg)" }}
            >
              🀇
            </span>
            <span
              className="absolute -top-2 -right-4 text-2xl opacity-25 select-none"
              style={{ transform: "rotate(12deg)" }}
            >
              🀙
            </span>
            <span
              className="absolute -bottom-2 -left-6 text-xl opacity-20 select-none"
              style={{ transform: "rotate(-8deg)" }}
            >
              🀐
            </span>
            <span
              className="absolute -bottom-2 -right-6 text-xl opacity-20 select-none"
              style={{ transform: "rotate(10deg)" }}
            >
              🀀
            </span>
          </div>

          <p
            className="text-white font-bold text-lg text-center mt-2"
            style={{ textShadow: "0 0 20px rgba(232,161,90,0.3)" }}
          >
            まだ半荘がありません
          </p>
          <p className="text-white/40 text-sm text-center mt-1">
            最初の対局を記録して牌譜を残そう
          </p>
          <Link
            href={`/g/${groupId}/games/new`}
            className="mt-6 px-6 py-3 bg-[#E8A15A] text-[#0D1529] font-bold rounded-[10px] text-sm"
            style={{ boxShadow: "0 4px 20px rgba(232,161,90,0.4)" }}
          >
            🀄 最初の対局を打つ
          </Link>
        </div>
      )}

      <BottomNav groupId={groupId} />
    </div>
  );
}
