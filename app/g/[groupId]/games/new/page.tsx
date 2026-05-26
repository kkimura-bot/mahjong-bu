"use client";

import { use, useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  CheckCircle2,
  AlertCircle,
  Calculator,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { collection, addDoc, serverTimestamp, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { getGroupMembers } from "@/lib/firestore/groups";
import { useAuth } from "@/components/auth/auth-context";
import type { Player } from "@/lib/mahjong/mock-data";
import {
  calcGameResult,
  parseUma,
  calcExpectedTotal,
  formatPoint,
  formatProfit,
} from "@/lib/mahjong/calculator";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { PlayerAvatar } from "@/components/mahjong/player-avatar";
import { RankBadge } from "@/components/mahjong/rank-badge";
import { PointValue, ProfitValue } from "@/components/mahjong/score-badge";
import { cn } from "@/lib/utils";

type Step = 1 | 2 | 3;

// 返し金額入力用の型
type ReturnEntry = {
  playerId: string;
  playerName: string;
  avatarInitial: string;
  sign: 1 | -1;      // +1 = 受け取り、-1 = 支払い
  amountInput: string; // 入力文字列（絶対値）
  amount: number | null; // パース済み絶対値
  calcProfit: number;  // 計算上の収支（参考値）
};

// ダイアログの表示フェーズ
type DialogPhase = "complete" | "return-input";

type RuleConfig = {
  playerCount: 3 | 4;
  uma: string;
  oka: boolean;
  startingScore: number;
  returnScore: number;
  rate: number;
};

type ScoreEntry = {
  player: Player;
  rawInput: string; // 表示用文字列（カンマ区切り）
  score: number | null; // パース済み数値
};

type CalcResult = {
  memberId: string;
  rawScore: number;
  rank: number;
  point: number;
  profit: number;
};

const UMA_OPTIONS = ["5-10", "10-20", "10-30", "20-40", "なし"];
const STARTING_SCORE_OPTIONS_4 = [25000, 30000];
const STARTING_SCORE_OPTIONS_3 = [35000, 30000];

function parseScoreInput(input: string): number | null {
  const cleaned = input.replace(/,/g, "").replace(/[^0-9]/g, "");
  if (!cleaned) return null;
  const n = parseInt(cleaned, 10);
  return isNaN(n) ? null : n;
}

function formatScoreInput(value: number | null): string {
  if (value === null) return "";
  return value.toLocaleString("ja-JP");
}

export default function NewGamePage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = use(params);
  const router = useRouter();
  const { user } = useAuth();

  const [players, setPlayers] = useState<Player[]>([]);
  const [step, setStep] = useState<Step>(1);
  const [selectedPlayers, setSelectedPlayers] = useState<Player[]>([]);
  const [rule, setRule] = useState<RuleConfig>({
    playerCount: 4,
    uma: "10-30",
    oka: true,
    startingScore: 25000,
    returnScore: 30000,
    rate: 0,
  });
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [calcResults, setCalcResults] = useState<CalcResult[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [dialogPhase, setDialogPhase] = useState<DialogPhase>("complete");
  const [countdown, setCountdown] = useState<number | null>(null);
  const [returnEntries, setReturnEntries] = useState<ReturnEntry[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // グループメンバーをFirestoreから取得
  useEffect(() => {
    getGroupMembers(groupId).then((members) => {
      setPlayers(
        (members as { id: string; displayName: string }[]).map((m) => ({
          id: m.id,
          name: m.displayName,
          avatarInitial: m.displayName.slice(0, 1),
        }))
      );
    }).catch(console.error);
  }, [groupId]);

  // アンマウント時にタイマーをクリアする
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const progressPercent = step === 1 ? 33 : step === 2 ? 66 : 100;

  // Step1: プレイヤー選択
  const togglePlayer = (player: Player) => {
    setSelectedPlayers((prev) => {
      const isSelected = prev.some((p) => p.id === player.id);
      if (isSelected) {
        return prev.filter((p) => p.id !== player.id);
      }
      if (prev.length >= rule.playerCount) return prev;
      const next = [...prev, player];
      // 人数が揃ったら自動でStep2へ
      if (next.length === rule.playerCount) {
        setTimeout(() => {
          if (typeof navigator !== "undefined" && navigator.vibrate) {
            navigator.vibrate(50);
          }
          setScores(
            next.map((p) => ({
              player: p,
              rawInput: "",
              score: null,
            }))
          );
          setStep(2);
        }, 150);
      }
      return next;
    });
  };

  // 素点合計の計算
  const filledScores = scores.filter((s) => s.score !== null);
  const currentTotal = filledScores.reduce(
    (sum, s) => sum + (s.score ?? 0),
    0
  );
  const expectedTotal = calcExpectedTotal(rule.startingScore, rule.playerCount);
  const allFilled = filledScores.length === rule.playerCount;
  const isOk = allFilled && currentTotal === expectedTotal;
  const isNg = allFilled && currentTotal !== expectedTotal;

  // Step2: isOk が true になったタイミングでプレビュー計算を実行
  useEffect(() => {
    if (isOk && scores.every((s) => s.score !== null)) {
      try {
        const umaArr = parseUma(rule.uma, rule.playerCount);
        const results = calcGameResult({
          rawScores: scores.map((s, idx) => ({
            memberId: s.player.id,
            score: s.score!,
            seat: idx + 1,
          })),
          rule: {
            playerCount: rule.playerCount,
            startingScore: rule.startingScore,
            returnScore: rule.returnScore,
            uma: umaArr,
            oka: rule.oka,
            rate: rule.rate,
          },
        });
        setCalcResults(results);
      } catch {
        setCalcResults([]);
      }
    } else {
      setCalcResults([]);
    }
  }, [isOk, scores, rule]);

  // Step2: スコア入力
  const handleScoreChange = (idx: number, value: string) => {
    const raw = value.replace(/[^0-9]/g, "");
    const num = raw ? parseInt(raw, 10) : null;
    const formatted = num !== null ? num.toLocaleString("ja-JP") : raw;

    setScores((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], rawInput: formatted, score: num };
      return next;
    });
  };

  // Step2 → Step3: 計算実行
  const handleCalcAndPreview = () => {
    if (!isOk) return;

    try {
      const umaArr = parseUma(rule.uma, rule.playerCount);
      const results = calcGameResult({
        rawScores: scores.map((s, idx) => ({
          memberId: s.player.id,
          score: s.score!,
          seat: idx + 1,
        })),
        rule: {
          playerCount: rule.playerCount,
          startingScore: rule.startingScore,
          returnScore: rule.returnScore,
          uma: umaArr,
          oka: rule.oka,
          rate: rule.rate,
        },
      });
      setCalcResults(results);
      setStep(3);
    } catch (e) {
      toast.error("計算エラーが発生しました");
    }
  };

  // Step3: 確定
  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "mahjongGroups", groupId, "games"), {
        sessionId: "",
        ruleId: "",
        ruleSnapshot: rule,
        seq: 1,
        results: calcResults,
        playedAt: Timestamp.now(),
        createdAt: serverTimestamp(),
        createdBy: user?.uid ?? "",
      });
    } catch {
      toast.error("保存に失敗しました");
      setIsSubmitting(false);
      return;
    }
    setIsSubmitting(false);
    toast.success("対局を記録しました");
    setConfirmDialogOpen(true);

    // 15秒カウントダウン
    let sec = 15;
    setCountdown(sec);
    timerRef.current = setInterval(() => {
      sec--;
      setCountdown(sec);
      if (sec <= 0) {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setConfirmDialogOpen(false);
        router.push(`/g/${groupId}`);
      }
    }, 1000);
  };

  // 「もう半荘」
  const handlePlayAgain = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setConfirmDialogOpen(false);
    setDialogPhase("complete");
    setReturnEntries([]);
    setScores(
      selectedPlayers.map((p) => ({
        player: p,
        rawInput: "",
        score: null,
      }))
    );
    setCalcResults([]);
    setStep(2);
  };

  // 「このセッションを終了」→ 返し金額入力フェーズへ
  const handleSessionEnd = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setCountdown(null);
    // 返し金額入力の初期データを計算結果から生成
    const entries: ReturnEntry[] = calcResults
      .sort((a, b) => a.rank - b.rank)
      .map((r) => {
        const player = players.find((p) => p.id === r.memberId);
        return {
          playerId: r.memberId,
          playerName: player?.name ?? r.memberId,
          avatarInitial: player?.avatarInitial ?? "?",
          sign: r.profit >= 0 ? 1 : -1,
          amountInput: r.profit !== 0 ? Math.abs(r.profit).toLocaleString("ja-JP") : "",
          amount: r.profit !== 0 ? Math.abs(r.profit) : null,
          calcProfit: r.profit,
        };
      });
    setReturnEntries(entries);
    setDialogPhase("return-input");
  };

  const handleGoHome = () => {
    setConfirmDialogOpen(false);
    setDialogPhase("complete");
    router.push(`/g/${groupId}`);
  };

  // 返し金額入力: 符号トグル
  const handleReturnSignToggle = (idx: number) => {
    setReturnEntries((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], sign: next[idx].sign === 1 ? -1 : 1 };
      return next;
    });
  };

  // 返し金額入力: 金額変更
  const handleReturnAmountChange = (idx: number, value: string) => {
    const raw = value.replace(/[^0-9]/g, "");
    const num = raw ? parseInt(raw, 10) : null;
    const formatted = num !== null ? num.toLocaleString("ja-JP") : raw;
    setReturnEntries((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], amountInput: formatted, amount: num };
      return next;
    });
  };

  // 返し金額の合計ゼロサム計算
  const returnTotal = returnEntries.reduce((sum, e) => {
    if (e.amount === null) return sum;
    return sum + e.sign * e.amount;
  }, 0);
  const returnIsZeroSum = returnTotal === 0;

  // 返し金額を記録してホームへ
  const handleReturnSave = () => {
    // モックのためlocalStateのみ管理。Firestoreには保存しない
    toast.success("返し金額を記録しました");
    setConfirmDialogOpen(false);
    setDialogPhase("complete");
    setReturnEntries([]);
    router.push(`/g/${groupId}`);
  };

  // 人数切替
  const switchPlayerCount = (count: 3 | 4) => {
    setRule((prev) => ({
      ...prev,
      playerCount: count,
      startingScore: count === 4 ? 25000 : 35000,
    }));
    setSelectedPlayers([]);
    setScores([]);
    setStep(1);
  };

  return (
    <div className="min-h-dvh bg-[#0D1529] flex flex-col overflow-hidden">
      {/* ヘッダー */}
      <header className="sticky top-0 z-40 h-14 px-4 flex items-center justify-between bg-[rgba(13,21,41,0.85)] backdrop-blur-[12px] border-b border-white/06">
        <button
          onClick={() => router.push(`/g/${groupId}`)}
          className="p-2 -ml-2 text-white/60 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        <h1 className="text-white font-bold text-base">対局入力</h1>
        {/* 人数切替トグル */}
        <div className="flex rounded-lg overflow-hidden border border-white/10">
          {([4, 3] as const).map((count) => (
            <button
              key={count}
              onClick={() => switchPlayerCount(count)}
              className={cn(
                "px-4 py-1.5 text-sm transition-colors",
                rule.playerCount === count
                  ? "bg-[#E8A15A] text-[#0D1529] font-bold"
                  : "bg-transparent text-white/50 hover:text-white/80"
              )}
            >
              {count}人
            </button>
          ))}
        </div>
      </header>

      {/* ステップインジケーター */}
      <div className="h-1 bg-white/10">
        <div
          className="h-full bg-[#E8A15A] transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* メインコンテンツ */}
      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-40">
        {/* Step1: 参加者選択 */}
        {step === 1 && (
          <div>
            <h2 className="text-white text-lg font-bold mt-2 mb-1">
              参加者を選んでください
            </h2>
            <p className="text-white/50 text-sm mb-5">
              今回の半荘に参加するメンバーを選択
            </p>

            <div className="grid grid-cols-3 gap-3">
              {players.length === 0 ? (
                <p className="col-span-3 text-white/40 text-sm text-center py-8">メンバーを読み込み中...</p>
              ) : null}
              {players.map((player) => {
                const isSelected = selectedPlayers.some(
                  (p) => p.id === player.id
                );
                return (
                  <button
                    key={player.id}
                    onClick={() => togglePlayer(player)}
                    className={cn(
                      "relative flex flex-col items-center gap-2 p-3 rounded-xl min-h-[80px] transition-all duration-150",
                      isSelected
                        ? "bg-[rgba(232,161,90,0.12)] border border-[rgba(232,161,90,0.35)] text-[#E8A15A]"
                        : "bg-white/05 border border-white/08 text-white/50"
                    )}
                  >
                    {isSelected && (
                      <CheckCircle2 className="absolute top-1.5 right-1.5 w-4 h-4 text-[#E8A15A]" />
                    )}
                    <PlayerAvatar
                      initial={player.avatarInitial}
                      size="lg"
                      isFirst={isSelected}
                    />
                    <span className="text-sm font-medium text-center truncate w-full">
                      {player.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step2: 素点入力 */}
        {step === 2 && (
          <div>
            <h2 className="text-white text-lg font-bold mb-1">
              各自の素点を入力してください
            </h2>
            <p className="text-white/40 text-xs mb-4">
              {rule.playerCount === 4
                ? `合計 100,000点（${rule.startingScore.toLocaleString()}点×4）`
                : `合計 105,000点（${rule.startingScore.toLocaleString()}点×3）`}
            </p>

            <div className="flex flex-col gap-3">
              {scores.map((scoreEntry, idx) => {
                // リアルタイムプレビュー計算
                let previewPoint: string | null = null;
                if (isOk) {
                  const result = calcResults.find(
                    (r) => r.memberId === scoreEntry.player.id
                  );
                  if (result) {
                    previewPoint = formatPoint(result.point);
                  }
                }

                return (
                  <div
                    key={scoreEntry.player.id}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-150",
                      "bg-white/04 border border-white/08",
                      "focus-within:border-[rgba(232,161,90,0.40)] focus-within:bg-[rgba(232,161,90,0.04)]"
                    )}
                  >
                    {/* アバター + 名前 */}
                    <div className="flex items-center gap-2 flex-shrink-0 w-20">
                      <PlayerAvatar
                        initial={scoreEntry.player.avatarInitial}
                        size="md"
                      />
                      <span className="text-white text-sm font-medium truncate">
                        {scoreEntry.player.name}
                      </span>
                    </div>

                    {/* 素点入力 */}
                    <input
                      type="text"
                      inputMode="numeric"
                      value={scoreEntry.rawInput}
                      onChange={(e) => handleScoreChange(idx, e.target.value)}
                      onFocus={(e) => e.target.select()}
                      placeholder={rule.startingScore.toLocaleString()}
                      className={cn(
                        "flex-1 bg-transparent text-white text-2xl font-bold text-center font-score",
                        "placeholder:text-white/25 placeholder:text-xl",
                        "focus:outline-none min-h-[56px]",
                        "border-0 p-0"
                      )}
                    />

                    {/* プレビューポイント */}
                    <div className="w-16 text-right flex-shrink-0">
                      {isOk && previewPoint ? (
                        <span
                          className={cn(
                            "font-score text-base font-bold",
                            previewPoint.startsWith("+")
                              ? "text-[#22C55E]"
                              : previewPoint.startsWith("-")
                              ? "text-[#EF4444]"
                              : "text-white/50"
                          )}
                        >
                          {previewPoint}
                        </span>
                      ) : (
                        <span className="text-white/25 text-sm">--</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ルール設定（折りたたみ） */}
            <div className="mt-4">
              <button
                onClick={() => setRulesOpen(!rulesOpen)}
                className="flex items-center gap-2 px-1 py-2 w-full"
              >
                {rulesOpen ? (
                  <ChevronUp className="w-4 h-4 text-white/40" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-white/40" />
                )}
                <span className="text-white/40 text-xs">ルール設定</span>
                <span className="text-white/30 text-xs ml-auto">
                  ウマ{rule.uma} / オカ{rule.oka ? "あり" : "なし"}
                </span>
              </button>

              {rulesOpen && (
                <div className="bg-white/04 border border-white/08 rounded-xl p-4 mt-2 space-y-4">
                  {/* ウマ */}
                  <div className="flex items-center gap-3">
                    <span className="text-white/60 text-xs w-10 flex-shrink-0">
                      ウマ
                    </span>
                    <div className="flex gap-2 flex-wrap">
                      {UMA_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          onClick={() =>
                            setRule((prev) => ({ ...prev, uma: opt }))
                          }
                          className={cn(
                            "px-3 py-1 rounded-full text-xs transition-colors",
                            rule.uma === opt
                              ? "bg-[rgba(232,161,90,0.15)] border border-[rgba(232,161,90,0.35)] text-[#E8A15A]"
                              : "bg-white/06 border border-white/10 text-white/60"
                          )}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* オカ */}
                  <div className="flex items-center gap-3">
                    <span className="text-white/60 text-xs w-10 flex-shrink-0">
                      オカ
                    </span>
                    <button
                      onClick={() =>
                        setRule((prev) => ({ ...prev, oka: !prev.oka }))
                      }
                      className={cn(
                        "relative w-12 h-6 rounded-full transition-colors",
                        rule.oka ? "bg-[#E8A15A]" : "bg-white/20"
                      )}
                    >
                      <span
                        className={cn(
                          "absolute top-1 w-4 h-4 bg-white rounded-full transition-transform",
                          rule.oka ? "translate-x-7" : "translate-x-1"
                        )}
                      />
                    </button>
                    <span className="text-white/50 text-xs">
                      {rule.oka ? "あり" : "なし"}
                    </span>
                  </div>

                  {/* 持点 */}
                  <div className="flex items-center gap-3">
                    <span className="text-white/60 text-xs w-10 flex-shrink-0">
                      持点
                    </span>
                    <div className="flex gap-2">
                      {(rule.playerCount === 4
                        ? STARTING_SCORE_OPTIONS_4
                        : STARTING_SCORE_OPTIONS_3
                      ).map((score) => (
                        <button
                          key={score}
                          onClick={() =>
                            setRule((prev) => ({
                              ...prev,
                              startingScore: score,
                            }))
                          }
                          className={cn(
                            "px-3 py-1 rounded-full text-xs transition-colors",
                            rule.startingScore === score
                              ? "bg-[rgba(232,161,90,0.15)] border border-[rgba(232,161,90,0.35)] text-[#E8A15A]"
                              : "bg-white/06 border border-white/10 text-white/60"
                          )}
                        >
                          {score.toLocaleString()}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* レート */}
                  <div className="flex items-center gap-3">
                    <span className="text-white/60 text-xs w-10 flex-shrink-0">
                      レート
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={rule.rate || ""}
                      onChange={(e) => {
                        const v = parseInt(e.target.value, 10);
                        setRule((prev) => ({
                          ...prev,
                          rate: isNaN(v) ? 0 : v,
                        }));
                      }}
                      className="w-20 bg-white/06 border border-white/10 rounded-lg px-3 py-1.5 text-white text-sm text-center focus:outline-none focus:border-[#E8A15A]"
                      placeholder="50"
                    />
                    <span className="text-white/50 text-xs">中/pt</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step3: 確認 */}
        {step === 3 && (
          <div>
            <h2 className="text-white text-xl font-bold mb-1">
              計算結果を確認
            </h2>
            <p className="text-white/50 text-sm mb-5">
              内容を確認して確定してください
            </p>

            <div className="bg-[#18243D] border border-white/08 rounded-xl p-4">
              {/* ヘッダー */}
              <div className="flex text-white/40 text-[10px] uppercase tracking-wide pb-3 border-b border-white/06">
                <div className="w-10">順位</div>
                <div className="flex-1">名前</div>
                <div className="w-16 text-right">素点</div>
                <div className="w-14 text-right">PT</div>
                <div className="w-16 text-right">収支</div>
              </div>

              {/* 計算結果行 */}
              {[...calcResults]
                .sort((a, b) => a.rank - b.rank)
                .map((result) => {
                  const player = players.find(
                    (p) => p.id === result.memberId
                  ) ?? { id: result.memberId, name: result.memberId, avatarInitial: "?" };
                  const isFirst = result.rank === 1;

                  return (
                    <div
                      key={result.memberId}
                      className={cn(
                        "flex items-center py-3 border-b border-white/04 last:border-0",
                        isFirst && "bg-[rgba(232,161,90,0.06)] -mx-4 px-4 rounded"
                      )}
                    >
                      <div className="w-10">
                        <RankBadge rank={result.rank} compact />
                      </div>
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <PlayerAvatar
                          initial={player.avatarInitial}
                          size="md"
                          isFirst={isFirst}
                        />
                        <span className="text-white text-sm font-medium">
                          {player.name}
                        </span>
                      </div>
                      <div className="w-16 text-right">
                        <span className="font-score text-sm text-white/60">
                          {result.rawScore.toLocaleString()}
                        </span>
                      </div>
                      <div className="w-14 text-right">
                        <PointValue
                          value={result.point}
                          className="font-bold text-base"
                        />
                      </div>
                      <div className="w-16 text-right">
                        <ProfitValue value={result.profit} className="text-xs" />
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* ルール確認バー */}
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 px-4 py-3 bg-white/03 border border-white/06 rounded-lg">
              <span className="text-white/40 text-[10px]">
                ウマ {rule.uma}
              </span>
              <span className="text-white/40 text-[10px]">
                オカ {rule.oka ? "あり" : "なし"}
              </span>
              <span className="text-white/40 text-[10px]">
                {rule.playerCount}人打ち
              </span>
              {rule.rate > 0 && (
                <span className="text-white/40 text-[10px]">
                  レート {rule.rate}中/pt
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 固定ボトムCTAエリア */}
      <div
        className="fixed bottom-0 left-0 right-0 z-40 bg-[rgba(13,21,41,0.90)] backdrop-blur-md border-t border-white/06 px-4 py-3"
        style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
      >
        <div className="max-w-[640px] mx-auto">
          {/* Step1: 選択カウンター + 次へボタン */}
          {step === 1 && (
            <>
              <p className="text-white/50 text-sm mb-3 text-center">
                {selectedPlayers.length}/{rule.playerCount} 人選択中
              </p>
              <Button
                size="lg"
                disabled={selectedPlayers.length !== rule.playerCount}
                onClick={() => {
                  setScores(
                    selectedPlayers.map((p) => ({
                      player: p,
                      rawInput: "",
                      score: null,
                    }))
                  );
                  setStep(2);
                }}
              >
                次へ（素点入力）
              </Button>
            </>
          )}

          {/* Step2: 合計チェッカー + 計算結果確認ボタン */}
          {step === 2 && (
            <>
              {/* 合計チェッカー */}
              <div
                className={cn(
                  "flex items-center justify-between px-4 py-2.5 mb-3 rounded-xl transition-all duration-200",
                  isOk
                    ? "bg-[rgba(34,197,94,0.10)] border border-[rgba(34,197,94,0.30)]"
                    : isNg
                    ? "bg-[rgba(239,68,68,0.10)] border border-[rgba(239,68,68,0.25)]"
                    : "bg-white/05 border border-white/10"
                )}
              >
                <div className="flex items-center gap-2">
                  {isOk ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
                      <span className="text-[#22C55E] text-sm font-medium">
                        合計 OK
                      </span>
                    </>
                  ) : isNg ? (
                    <>
                      <AlertCircle className="w-4 h-4 text-[#EF4444]" />
                      <span className="text-[#EF4444] text-sm font-medium">
                        合計 NG
                      </span>
                    </>
                  ) : (
                    <>
                      <Calculator className="w-4 h-4 text-white/40" />
                      <span className="text-white/40 text-sm">合計 --</span>
                    </>
                  )}
                </div>
                <div className="text-right">
                  <span
                    className={cn(
                      "font-score text-sm",
                      isOk
                        ? "text-[#22C55E]"
                        : isNg
                        ? "text-[#EF4444]"
                        : "text-white/40"
                    )}
                  >
                    {allFilled
                      ? currentTotal.toLocaleString()
                      : "--"}{" "}
                    / {expectedTotal.toLocaleString()}
                  </span>
                  {isNg && (
                    <div className="text-[#EF4444] text-xs">
                      ▲{" "}
                      {Math.abs(currentTotal - expectedTotal).toLocaleString()}
                    </div>
                  )}
                </div>
              </div>

              <Button
                size="lg"
                disabled={!isOk}
                onClick={handleCalcAndPreview}
              >
                計算結果を確認
              </Button>
            </>
          )}

          {/* Step3: 確定ボタン */}
          {step === 3 && (
            <div className="flex gap-3">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setStep(2)}
              >
                修正
              </Button>
              <Button
                className="flex-[2]"
                disabled={isSubmitting}
                onClick={handleConfirm}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    記録中...
                  </>
                ) : (
                  "確定する"
                )}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* 確定後のダイアログ（もう半荘 / 返し入力） */}
      <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <DialogContent className="rounded-[20px] p-0 border-0 overflow-hidden max-h-[90dvh] overflow-y-auto">
          <div className="bg-[#18243D] px-5 pt-5 pb-6">
            <DialogTitle className="sr-only">
              {dialogPhase === "complete" ? "記録完了" : "返し金額入力"}
            </DialogTitle>

            {/* フェーズ: 記録完了 */}
            {dialogPhase === "complete" && (
              <>
                <div className="text-center">
                  <CheckCircle2 className="w-12 h-12 text-[#22C55E] mx-auto mb-3" />
                  <h3 className="text-white font-bold text-lg mb-1">
                    記録しました！
                  </h3>
                  <p className="text-white/60 text-sm mb-6">もう半荘やる？</p>
                </div>

                <Button size="lg" onClick={handlePlayAgain} className="mb-3">
                  もう半荘（同じメンバー）
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={handleSessionEnd}
                >
                  このセッションを終了
                </Button>

                {countdown !== null && (
                  <p className="text-white/30 text-[10px] text-center mt-3">
                    {countdown}秒後に自動でホームへ
                  </p>
                )}
              </>
            )}

            {/* フェーズ: 返し金額入力 */}
            {dialogPhase === "return-input" && (
              <>
                <div className="mb-5">
                  <h3 className="text-white font-bold text-base mb-1">
                    返し金額を入力
                  </h3>
                  <p className="text-white/50 text-xs">
                    実際に受け取った / 支払った金額を入力してください
                  </p>
                </div>

                {/* プレイヤーごとの入力行 */}
                <div className="flex flex-col gap-2 mb-4">
                  {returnEntries.map((entry, idx) => {
                    const isPlus = entry.sign === 1;
                    return (
                      <div
                        key={entry.playerId}
                        className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/04 border border-white/08"
                      >
                        {/* アバター + 名前 */}
                        <div className="flex items-center gap-1.5 flex-shrink-0 w-[72px]">
                          <PlayerAvatar
                            initial={entry.avatarInitial}
                            size="sm"
                          />
                          <span className="text-white text-sm font-medium truncate">
                            {entry.playerName}
                          </span>
                        </div>

                        {/* 符号トグル */}
                        <button
                          onClick={() => handleReturnSignToggle(idx)}
                          className={cn(
                            "w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center text-base font-bold transition-colors",
                            isPlus
                              ? "bg-[rgba(34,197,94,0.15)] text-[#22C55E] border border-[rgba(34,197,94,0.30)]"
                              : "bg-[rgba(239,68,68,0.15)] text-[#EF4444] border border-[rgba(239,68,68,0.30)]"
                          )}
                        >
                          {isPlus ? "+" : "−"}
                        </button>

                        {/* 中マーク + 金額入力 */}
                        <div className="flex items-center flex-1 min-w-0">
                          <span className={cn(
                            "text-sm font-bold flex-shrink-0 mr-0.5",
                            isPlus ? "text-[#22C55E]" : "text-[#EF4444]"
                          )}>
                            中
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={entry.amountInput}
                            onChange={(e) => handleReturnAmountChange(idx, e.target.value)}
                            onFocus={(e) => e.target.select()}
                            placeholder={
                              entry.calcProfit !== 0
                                ? Math.abs(entry.calcProfit).toLocaleString("ja-JP")
                                : "0"
                            }
                            className={cn(
                              "flex-1 min-w-0 bg-transparent text-right font-score text-base font-bold focus:outline-none",
                              "placeholder:text-white/20",
                              isPlus ? "text-[#22C55E]" : "text-[#EF4444]"
                            )}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* ゼロサムチェック */}
                <div
                  className={cn(
                    "flex items-center justify-between px-4 py-2.5 mb-4 rounded-xl text-sm transition-all duration-200",
                    returnIsZeroSum
                      ? "bg-[rgba(34,197,94,0.10)] border border-[rgba(34,197,94,0.30)]"
                      : "bg-[rgba(239,68,68,0.10)] border border-[rgba(239,68,68,0.25)]"
                  )}
                >
                  <span className={returnIsZeroSum ? "text-[#22C55E]" : "text-[#EF4444]"}>
                    {returnIsZeroSum ? "合計 OK（ゼロサム）" : "合計が合いません"}
                  </span>
                  <span className={cn("font-score font-bold", returnIsZeroSum ? "text-[#22C55E]" : "text-[#EF4444]")}>
                    {returnTotal > 0 ? `+中${returnTotal.toLocaleString()}` : returnTotal < 0 ? `-中${Math.abs(returnTotal).toLocaleString()}` : "中0"}
                  </span>
                </div>

                {/* ボタン */}
                <div className="flex gap-3">
                  <Button
                    variant="secondary"
                    className="flex-1"
                    onClick={handleGoHome}
                  >
                    スキップ
                  </Button>
                  <Button
                    className="flex-[2]"
                    onClick={handleReturnSave}
                  >
                    記録する
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
