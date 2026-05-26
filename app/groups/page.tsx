"use client";

/**
 * グループ一覧ページ — ログイン後のランディングページ
 * ユーザーが所属するグループを一覧表示し、グループ作成・選択ができる
 */

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/auth-context";
import { MahjongTileIcon } from "@/components/mahjong/mahjong-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { getUserGroups, createGroup } from "@/lib/firestore/groups";
import { seedDefaultRules } from "@/lib/firestore/rules";

// Firestore から取得したグループデータの型
type GroupData = {
  id: string;
  name: string;
  memberCount: number;
  tipEnabled: boolean;
  [key: string]: unknown;
};

// ============================================================
// メインページ
// ============================================================

export default function GroupsPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [groups, setGroups] = useState<GroupData[]>([]);
  const [isFetching, setIsFetching] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // 認証チェック: 未ログインなら / にリダイレクト
  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/");
    }
  }, [user, isLoading, router]);

  // グループ一覧取得
  useEffect(() => {
    if (!user) return;
    setIsFetching(true);
    getUserGroups(user.uid)
      .then((data) => {
        const typed = (data as GroupData[]).filter(Boolean);
        setGroups(typed);
      })
      .catch(() => {
        setGroups([]);
      })
      .finally(() => {
        setIsFetching(false);
      });
  }, [user]);

  // 認証ローディング中
  if (isLoading) {
    return <LoadingScreen />;
  }

  // 未ログイン（リダイレクト待ち）
  if (!user) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen bg-[#0D1529] flex flex-col">
      {/* ヘッダー */}
      <header className="px-5 pt-12 pb-6">
        <div className="flex items-center gap-3 mb-1">
          <MahjongTileIcon size="md" />
          <span
            className="text-2xl font-bold text-white tracking-wide"
            style={{ textShadow: "0 0 16px rgba(232,161,90,0.40)" }}
          >
            麻雀部
          </span>
        </div>
        <p className="text-white/50 text-sm pl-1">
          {user.displayName}
        </p>
      </header>

      {/* コンテンツ */}
      <main className="flex-1 px-4 pb-10">
        <h2 className="text-white/70 text-xs font-semibold tracking-widest uppercase mb-4 px-1">
          グループを選ぶ
        </h2>

        {/* ローディング */}
        {isFetching ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : groups.length === 0 ? (
          /* グループなし */
          <EmptyState onCreateClick={() => setShowCreateModal(true)} />
        ) : (
          /* グループカード一覧 */
          <div className="flex flex-col gap-3 mb-6">
            {groups.map((group) => (
              <GroupCard
                key={group.id}
                group={group}
                onClick={() => router.push(`/g/${group.id}`)}
              />
            ))}
          </div>
        )}

        {/* グループ作成ボタン（グループがある場合のみ表示） */}
        {!isFetching && groups.length > 0 && (
          <div className="mt-4">
            <Button
              size="lg"
              onClick={() => setShowCreateModal(true)}
              className="w-full"
            >
              <span className="text-lg mr-1">+</span>
              グループを作る
            </Button>
          </div>
        )}
      </main>

      {/* グループ作成モーダル */}
      <CreateGroupModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        userId={user.uid}
        userDisplayName={user.displayName}
        onCreated={(groupId) => {
          router.push(`/g/${groupId}`);
        }}
      />
    </div>
  );
}

// ============================================================
// グループカード
// ============================================================

function GroupCard({
  group,
  onClick,
}: {
  group: GroupData;
  onClick: () => void;
}) {
  const tileEmojis = ["🀀", "🀁", "🀂", "🀃"];
  // グループIDの文字コードから固定のタイル絵文字を選ぶ
  const emojiIndex =
    group.id.charCodeAt(0) % tileEmojis.length;
  const emoji = tileEmojis[emojiIndex];

  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-[14px] bg-[#1A2540] border border-[#E8A15A]/20 px-5 py-4 transition-all duration-150 hover:bg-[#1E2D50] hover:border-[#E8A15A]/40 active:scale-[0.98]"
    >
      <div className="flex items-center gap-4">
        {/* タイル絵文字 */}
        <span className="text-3xl">{emoji}</span>

        {/* グループ情報 */}
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-base truncate">
            {group.name}
          </p>
          <p className="text-white/45 text-sm mt-0.5">
            メンバー {group.memberCount ?? 1}人
            {group.tipEnabled && (
              <span className="ml-2 text-[#E8A15A] text-xs">チップあり</span>
            )}
          </p>
        </div>

        {/* シェブロン */}
        <svg
          className="w-5 h-5 text-white/30 flex-shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </button>
  );
}

// ============================================================
// 空状態
// ============================================================

function EmptyState({ onCreateClick }: { onCreateClick: () => void }) {
  return (
    <div className="flex flex-col items-center py-16 px-6 text-center">
      {/* 装飾牌 */}
      <div className="text-6xl mb-6 opacity-30">🀄</div>
      <p className="text-white/60 text-base mb-2">
        まだグループがありません
      </p>
      <p className="text-white/35 text-sm mb-8 leading-relaxed">
        グループを作って仲間を招待しよう。
        <br />
        成績・収支を一緒に管理できます。
      </p>
      <Button
        size="lg"
        onClick={onCreateClick}
        className="w-full max-w-xs"
      >
        <span className="text-lg mr-1">+</span>
        グループを作る
      </Button>
    </div>
  );
}

// ============================================================
// グループ作成モーダル
// ============================================================

function CreateGroupModal({
  open,
  onClose,
  userId,
  userDisplayName,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  userId: string;
  userDisplayName: string;
  onCreated: (groupId: string) => void;
}) {
  const [name, setName] = useState("");
  const [tipEnabled, setTipEnabled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    setName("");
    setTipEnabled(false);
    setError(null);
    onClose();
  };

  const handleCreate = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("グループ名を入力してください");
      return;
    }
    if (trimmed.length > 30) {
      setError("グループ名は30文字以内にしてください");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const groupId = await createGroup({
        name: trimmed,
        ownerId: userId,
        ownerDisplayName: userDisplayName,
        tipEnabled,
      });
      // グループ作成成功 → 即ナビゲート（seedDefaultRules はバックグラウンドで実行）
      handleClose();
      onCreated(groupId);
      seedDefaultRules(groupId).catch((err) => {
        console.warn("[seedDefaultRules] バックグラウンドで失敗:", err);
      });
    } catch (err: unknown) {
      console.error("[CreateGroup] 失敗:", err);
      const code = (err as { code?: string }).code ?? '';
      if (code === 'permission-denied') {
        setError("権限エラーが発生しました。再ログインしてお試しください");
      } else if (code === 'unavailable' || code === 'deadline-exceeded') {
        setError("ネットワークエラーです。接続を確認してお試しください");
      } else {
        setError("グループの作成に失敗しました。もう一度お試しください");
      }
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>グループを作る</DialogTitle>
          <DialogDescription>
            グループ名を入力してください。作成後に仲間を招待できます。
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5 space-y-5">
          {/* エラー表示 */}
          {error && (
            <div className="rounded-[8px] bg-[rgba(239,68,68,0.10)] border border-[rgba(239,68,68,0.25)] px-4 py-3">
              <p className="text-[#EF4444] text-sm">{error}</p>
            </div>
          )}

          {/* グループ名入力 */}
          <div>
            <label
              className="text-white/60 text-xs mb-1.5 block"
              htmlFor="group-name"
            >
              グループ名 <span className="text-[#E8A15A]">*</span>
            </label>
            <Input
              id="group-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="例：仲間内麻雀部"
              maxLength={30}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing && !isSubmitting) handleCreate();
              }}
            />
          </div>

          {/* チップあり設定 */}
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative">
              <input
                type="checkbox"
                checked={tipEnabled}
                onChange={(e) => setTipEnabled(e.target.checked)}
                className="sr-only peer"
              />
              {/* カスタムチェックボックス */}
              <div className="w-5 h-5 rounded-[4px] border border-white/20 bg-[rgba(255,255,255,0.06)] peer-checked:bg-[#E8A15A] peer-checked:border-[#E8A15A] transition-colors duration-150 flex items-center justify-center">
                {tipEnabled && (
                  <svg
                    className="w-3 h-3 text-[#0D1529]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>
            </div>
            <div>
              <span className="text-white text-sm font-medium">チップあり</span>
              <p className="text-white/40 text-xs mt-0.5">
                チップの計算を有効にします（後から変更可）
              </p>
            </div>
          </label>

          {/* 作成ボタン */}
          <Button
            size="lg"
            onClick={handleCreate}
            disabled={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? "作成中..." : "作成する"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================
// ローディングスクリーン
// ============================================================

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#0D1529] flex items-center justify-center">
      <Spinner />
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
