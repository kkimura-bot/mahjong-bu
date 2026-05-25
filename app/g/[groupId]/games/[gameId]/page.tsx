"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, MoreVertical, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import { toast } from "sonner";
import {
  MOCK_GAMES,
  MOCK_PLAYERS,
  getGame,
  getPlayer,
  CURRENT_PLAYER_ID,
} from "@/lib/mahjong/mock-data";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { PageHeader } from "@/components/mahjong/page-header";
import { PlayerAvatar } from "@/components/mahjong/player-avatar";
import { RankBadge } from "@/components/mahjong/rank-badge";
import { PointValue, ProfitValue } from "@/components/mahjong/score-badge";
import { use } from "react";

export default function GameDetailPage({
  params,
}: {
  params: Promise<{ groupId: string; gameId: string }>;
}) {
  const { gameId, groupId } = use(params);
  const router = useRouter();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const game = getGame(gameId);

  if (!game) {
    return (
      <div className="min-h-screen bg-[#0D1529] flex items-center justify-center">
        <p className="text-white/40">対局が見つかりません</p>
      </div>
    );
  }

  const date = new Date(game.playedAt);
  const dateStr = format(date, "yyyy/MM/dd", { locale: ja });
  const timeStr = format(date, "HH:mm", { locale: ja });

  const sortedEntries = [...game.entries].sort((a, b) => a.rank - b.rank);

  const handleDelete = () => {
    // モックのため実際の削除はしない
    toast.success("対局を削除しました（モック）");
    setDeleteDialogOpen(false);
    router.push(`/g/${groupId}/games`);
  };

  return (
    <div className="min-h-screen bg-[#0D1529]">
      <PageHeader
        title={dateStr}
        left={
          <button
            onClick={() => router.back()}
            className="p-2 -ml-2"
          >
            <ArrowLeft className="w-5 h-5 text-white/60" />
          </button>
        }
        right={
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 -mr-2"
            >
              <MoreVertical className="w-5 h-5 text-white/40" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-10 bg-[#18243D] border border-white/08 rounded-xl shadow-[0_8px_40px_rgba(0,0,0,0.50)] overflow-hidden z-50">
                <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                  <AlertDialogTrigger asChild>
                    <button
                      className="flex items-center gap-2 px-4 py-3 text-[#EF4444] text-sm hover:bg-[rgba(239,68,68,0.08)] w-full text-left"
                      onClick={() => setMenuOpen(false)}
                    >
                      <Trash2 className="w-4 h-4" />
                      対局を削除
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>この対局を削除しますか？</AlertDialogTitle>
                      <AlertDialogDescription>
                        この操作は取り消せません。全参加者の成績から除外されます。
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>取消</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete}>
                        削除する
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            )}
          </div>
        }
      />

      <div className="px-4 pt-4 pb-8">
        {/* サマリーカード */}
        <div className="bg-[#18243D] border border-white/08 rounded-xl p-5">
          {/* ヘッダー */}
          <div className="flex items-center justify-between">
            <span className="text-white/60 text-sm">
              {dateStr} {timeStr}
            </span>
            <span className="text-white/50 text-sm">
              {game.playerCount}人打ち
            </span>
          </div>

          {/* 結果テーブル */}
          <div className="mt-4">
            {/* ヘッダー行 */}
            <div className="flex items-center text-white/40 text-[10px] uppercase tracking-wide pb-2 border-b border-white/06">
              <div className="w-10">順位</div>
              <div className="flex-1">名前</div>
              <div className="w-16 text-right">素点</div>
              <div className="w-14 text-right">PT</div>
              <div className="w-16 text-right">収支</div>
            </div>

            {/* プレイヤー行 */}
            {sortedEntries.map((entry) => {
              const player = getPlayer(entry.playerId);
              if (!player) return null;
              const isCurrentPlayer = entry.playerId === CURRENT_PLAYER_ID;
              const isFirst = entry.rank === 1;

              return (
                <div
                  key={entry.playerId}
                  className={`flex items-center py-3 border-b border-white/04 last:border-0 ${
                    isFirst ? "bg-[rgba(232,161,90,0.04)] -mx-5 px-5 rounded" : ""
                  }`}
                >
                  <div className="w-10">
                    <RankBadge rank={entry.rank} compact />
                  </div>
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <PlayerAvatar
                      initial={player.avatarInitial}
                      size="sm"
                      isFirst={isFirst}
                    />
                    <span
                      className={`text-sm font-medium truncate ${
                        isCurrentPlayer
                          ? "text-[#E8A15A] font-bold"
                          : "text-white"
                      }`}
                    >
                      {player.name}
                    </span>
                  </div>
                  <div className="w-16 text-right">
                    <span className="font-score text-sm text-white/70">
                      {entry.rawScore.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-14 text-right">
                    <PointValue
                      value={entry.point}
                      className="font-bold text-sm"
                    />
                  </div>
                  <div className="w-16 text-right">
                    <ProfitValue
                      value={entry.profit}
                      className="text-xs"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ルール表示 */}
        <div className="mt-4 bg-white/04 border border-white/06 rounded-xl px-5 py-4">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <span className="text-white/50 text-xs">
              <span className="text-white/30">ウマ</span> {game.rules.uma}
            </span>
            <span className="text-white/50 text-xs">
              <span className="text-white/30">オカ</span>{" "}
              {game.rules.oka ? "あり" : "なし"}
            </span>
            <span className="text-white/50 text-xs">
              <span className="text-white/30">持点</span>{" "}
              {game.rules.startingScore.toLocaleString()}
            </span>
            <span className="text-white/50 text-xs">
              <span className="text-white/30">返し</span>{" "}
              {game.rules.returnScore.toLocaleString()}
            </span>
            {game.rules.rate > 0 && (
              <span className="text-white/50 text-xs">
                <span className="text-white/30">レート</span>{" "}
                {game.rules.rate}中/pt
              </span>
            )}
            <span className="text-white/50 text-xs">
              <span className="text-white/30">人数</span>{" "}
              {game.playerCount}人打ち
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
