import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { Game, Player } from "@/lib/mahjong/mock-data";
import { PointValue, ProfitValue } from "./score-badge";

type GameCardProps = {
  game: Game;
  players: Player[];
  currentPlayerId: string;
  groupId: string;
};

/**
 * ゲームIDから牌絵文字をランダムに返す（IDベースで固定）
 * 萬子・筒子・索子のいずれかから選ぶ
 */
function getTileEmoji(gameId: string): string {
  const manzu = ["🀇", "🀈", "🀉", "🀊", "🀋", "🀌", "🀍", "🀎", "🀏"];
  const pinzu = ["🀙", "🀚", "🀛", "🀜", "🀝", "🀞", "🀟", "🀠", "🀡"];
  const souzu = ["🀐", "🀑", "🀒", "🀓", "🀔", "🀕", "🀖", "🀗", "🀘"];
  const all = [...manzu, ...pinzu, ...souzu];
  // IDの末尾数値をインデックスとして使う（固定）
  const num = parseInt(gameId.replace(/\D/g, ""), 10) || 0;
  return all[num % all.length];
}

/**
 * 半荘番号を牌っぽい装飾で返す
 * ゲームIDの数値部分を利用
 */
function getGameNumber(gameId: string): string {
  const num = parseInt(gameId.replace(/\D/g, ""), 10) || 0;
  return `第${num}局`;
}

export function GameCard({
  game,
  players,
  currentPlayerId,
  groupId,
}: GameCardProps) {
  const date = new Date(game.playedAt);
  const day = format(date, "d");
  const month = format(date, "MMM", { locale: ja });
  const tileEmoji = getTileEmoji(game.id);
  const gameNumber = getGameNumber(game.id);

  const currentEntry = game.entries.find((e) => e.playerId === currentPlayerId);

  const getPlayer = (id: string) => players.find((p) => p.id === id);

  return (
    <Link
      href={`/g/${groupId}/games/${game.id}`}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl",
        "bg-[#18243D] border border-white/08",
        "hover:border-white/16 transition-colors duration-150",
        "relative overflow-hidden"
      )}
    >
      {/* カード右上：半荘番号の牌風装飾 */}
      <div className="absolute top-1.5 right-9 flex items-center gap-1 opacity-40">
        <span className="text-[9px] text-white/60 font-score">{gameNumber}</span>
      </div>

      {/* 左端：牌絵文字アクセント */}
      <div className="w-7 flex-shrink-0 flex flex-col items-center gap-0.5">
        <span className="text-xl leading-none">{tileEmoji}</span>
      </div>

      {/* 日付 */}
      <div className="w-9 text-center flex-shrink-0">
        <div className="text-white font-bold text-base leading-none">{day}</div>
        <div className="text-white/40 text-[10px] uppercase">{month}</div>
      </div>

      {/* 参加者一覧 */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap gap-1.5">
          {game.entries
            .sort((a, b) => a.rank - b.rank)
            .map((entry) => {
              const player = getPlayer(entry.playerId);
              if (!player) return null;
              const isCurrentPlayer = entry.playerId === currentPlayerId;
              const isRank1 = entry.rank === 1;

              return (
                <span
                  key={entry.playerId}
                  className={cn(
                    "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs",
                    isCurrentPlayer
                      ? "bg-[rgba(232,161,90,0.15)] text-[#E8A15A] border border-[rgba(232,161,90,0.30)]"
                      : "bg-white/06 text-white/70"
                  )}
                >
                  {/* 1位には🀄（中牌）を使う */}
                  {isRank1 && (
                    <span className="text-xs leading-none">🀄</span>
                  )}
                  {player.name}
                </span>
              );
            })}
        </div>
        <div className="text-white/40 text-[10px] mt-1">四人打ち</div>
      </div>

      {/* 自分の成績 */}
      {currentEntry ? (
        <div className="w-16 text-right flex-shrink-0">
          <PointValue
            value={currentEntry.point}
            className="font-bold text-base block"
          />
          <ProfitValue
            value={currentEntry.profit}
            className="text-xs block mt-0.5 text-white/50"
          />
        </div>
      ) : (
        <div className="w-16 text-right flex-shrink-0">
          <span className="text-white/30 text-sm">-</span>
        </div>
      )}

      <ChevronRight className="w-4 h-4 text-white/20 flex-shrink-0" />
    </Link>
  );
}
