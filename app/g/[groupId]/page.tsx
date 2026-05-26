"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { getGroupMembers, getGroupRules } from "@/lib/firestore/groups";
import { getGroupGames } from "@/lib/firestore/games";
import { BottomNav } from "@/components/mahjong/bottom-nav";
import { GroupHeader } from "@/components/mahjong/group-header";

type GroupData = {
  name: string;
  ownerId: string;
  inviteCode: string;
  tipEnabled: boolean;
  memberCount: number;
};

type Member = {
  id: string;
  displayName: string;
  role: string;
  userId: string;
};

export default function GroupHomePage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = use(params);
  const [group, setGroup] = useState<GroupData | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [gameCount, setGameCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!groupId) return;
    Promise.all([
      getDoc(doc(db, "mahjongGroups", groupId)),
      getGroupMembers(groupId),
      getGroupGames(groupId, 100),
    ])
      .then(([groupSnap, membersData, gamesData]) => {
        if (groupSnap.exists()) setGroup(groupSnap.data() as GroupData);
        setMembers(membersData as Member[]);
        setGameCount(gamesData.length);
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [groupId]);

  return (
    <div className="min-h-screen bg-[#0D1529] pb-24">
      <GroupHeader />

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner />
        </div>
      ) : (
        <>
          {/* グループ名・招待コード */}
          {group && (
            <div className="px-5 pt-5 pb-2">
              <h1 className="text-white text-xl font-bold">{group.name}</h1>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-white/40 text-xs">招待コード</span>
                <span className="text-[#E8A15A] font-mono font-bold text-sm tracking-widest">
                  {group.inviteCode}
                </span>
                {group.tipEnabled && (
                  <span className="ml-2 text-xs text-[#E8A15A] border border-[#E8A15A]/40 rounded px-1.5 py-0.5">
                    チップあり
                  </span>
                )}
              </div>
            </div>
          )}

          {gameCount === 0 ? (
            /* 空状態 */
            <div className="flex flex-col items-center justify-center pt-16 px-8">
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
                <span className="absolute -top-2 -left-4 text-2xl opacity-30 select-none" style={{ transform: "rotate(-15deg)" }}>🀇</span>
                <span className="absolute -top-2 -right-4 text-2xl opacity-25 select-none" style={{ transform: "rotate(12deg)" }}>🀙</span>
                <span className="absolute -bottom-2 -left-6 text-xl opacity-20 select-none" style={{ transform: "rotate(-8deg)" }}>🀐</span>
                <span className="absolute -bottom-2 -right-6 text-xl opacity-20 select-none" style={{ transform: "rotate(10deg)" }}>🀀</span>
              </div>
              <p className="text-white font-bold text-lg text-center mt-2" style={{ textShadow: "0 0 20px rgba(232,161,90,0.3)" }}>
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
          ) : (
            /* 対局あり */
            <div className="px-4 pt-4">
              <div className="rounded-[14px] bg-[#1A2540] border border-[#E8A15A]/20 p-5 text-center">
                <p className="text-white/60 text-sm mb-1">総対局数</p>
                <p className="text-white text-4xl font-bold font-score">{gameCount}</p>
                <Link
                  href={`/g/${groupId}/games`}
                  className="mt-4 inline-block text-[#E8A15A] text-sm font-medium"
                >
                  対局履歴を見る →
                </Link>
              </div>
            </div>
          )}

          {/* メンバー一覧 */}
          {members.length > 0 && (
            <div className="px-4 mt-6">
              <h2 className="text-white/60 text-xs font-semibold tracking-widest uppercase mb-3">
                メンバー ({members.length}人)
              </h2>
              <div className="flex flex-col gap-2">
                {members.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/[0.06]"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#E8A15A]/20 flex items-center justify-center text-[#E8A15A] text-sm font-bold flex-shrink-0">
                      {m.displayName.slice(0, 1)}
                    </div>
                    <span className="text-white text-sm flex-1">{m.displayName}</span>
                    {m.role === "owner" && (
                      <span className="text-white/30 text-xs">オーナー</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <BottomNav groupId={groupId} />
    </div>
  );
}

function Spinner() {
  return (
    <div
      className="w-8 h-8 rounded-full border-2 border-white/15 border-t-[#E8A15A] animate-spin"
      aria-label="読み込み中"
    />
  );
}
