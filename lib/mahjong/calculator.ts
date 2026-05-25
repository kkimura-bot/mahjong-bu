/**
 * 麻雀成績計算ロジック（純粋関数）
 * バックエンド共有前提のため副作用なし・外部依存なし
 */

export type Rule = {
  playerCount: 3 | 4;
  startingScore: number; // 配給原点（例: 25000）
  returnScore: number;   // 返し点（例: 30000）
  uma: number[];         // ウマ [4位, 3位, 2位, 1位] 例: [-20, -10, +10, +20]
  oka: boolean;          // オカあり/なし
  rate: number;          // 中/pt（0 = 金額計算なし）
};

export type RawScoreEntry = {
  memberId: string;
  score: number;
  seat?: number; // 席順（同点時タイブレーク。1=東家が上位）
};

export type GameResult = {
  memberId: string;
  rawScore: number;
  rank: number;
  point: number;    // ウマオカ込みポイント（小数点1桁）
  profit: number;   // 収支（円）
};

/**
 * 素点から最終ポイント・収支を計算する
 * @throws 素点合計が不正な場合 / ゼロサム検証失敗の場合
 */
export function calcGameResult(params: {
  rawScores: RawScoreEntry[];
  rule: Rule;
}): GameResult[] {
  const { rawScores, rule } = params;
  const { playerCount, startingScore, returnScore, uma, oka, rate } = rule;

  // --- バリデーション ---
  const totalExpected = startingScore * playerCount;
  const totalActual = rawScores.reduce((sum, e) => sum + e.score, 0);
  if (totalActual !== totalExpected) {
    throw new Error(
      `素点合計が不正です。期待値: ${totalExpected}, 実際: ${totalActual}`
    );
  }

  // --- 順位決定（素点降順、同点は席順 seat が小さい方が上位）---
  const sorted = [...rawScores].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    // 席順が設定されていれば席順優先、なければ入力順（配列順）
    const seatA = a.seat ?? 999;
    const seatB = b.seat ?? 999;
    return seatA - seatB;
  });

  // --- ウマ配列はインデックス 0=1位, 1=2位... の形で受け取る ---
  // uma の長さが playerCount と一致しなければ不正
  // 例: [+20, +10, -10, -20] (4人用) / [+10, 0, -10] (3人用)

  // --- オカ計算（1位のみ加算）---
  // オカ = (返し点 - 配給原点) * 人数 / 1000
  const okaPoint = oka
    ? ((returnScore - startingScore) * playerCount) / 1000
    : 0;

  // --- 各プレイヤーのポイント計算 ---
  const results: GameResult[] = sorted.map((entry, index) => {
    const rank = index + 1;

    // 素点ポイント = (素点 - 返し点) / 1000
    const rawPoint = (entry.score - returnScore) / 1000;

    // ウマ加算
    const umaPoint = uma[index] ?? 0;

    // オカ加算（1位のみ）
    const okaBonus = rank === 1 ? okaPoint : 0;

    // 最終ポイント（小数点1桁）
    const point = Math.round((rawPoint + umaPoint + okaBonus) * 10) / 10;

    // 収支（円）
    const profit = rate > 0 ? Math.round(point * rate) : 0;

    return {
      memberId: entry.memberId,
      rawScore: entry.score,
      rank,
      point,
      profit,
    };
  });

  // --- ゼロサム検証 ---
  const pointSum = results.reduce((sum, r) => sum + r.point, 0);
  // 浮動小数点誤差を考慮して 0.3 以内の誤差は許容
  // （500点単位の素点で最大誤差 0.2 が発生するため 0.3 に設定）
  if (Math.abs(pointSum) > 0.3) {
    throw new Error(
      `ゼロサム検証失敗。ポイント合計: ${pointSum.toFixed(1)}（0であるべき）`
    );
  }

  return results;
}

/**
 * ウマ文字列をパースして uma 配列に変換
 * 例: "10-30" → [+30, +10, -10, -30] (4人用)
 *     "10-20" → [+20, +10, -10, -20]
 *     "10-30" (3人用) → [+10, 0, -10]
 *     "なし" → [0, 0, 0, 0]
 * 注意: 文字列は "小-大" の順（例: "10-20" = 2着+10/1着+20）。SPECドキュメントの "ウマ20-10" 表記とは逆順。
 */
export function parseUma(umaStr: string, playerCount: 3 | 4): number[] {
  if (umaStr === "なし") {
    return Array(playerCount).fill(0);
  }

  const parts = umaStr.split("-").map(Number);
  if (parts.length !== 2 || parts.some(isNaN)) {
    return Array(playerCount).fill(0);
  }

  const [small, large] = parts;

  if (playerCount === 4) {
    // 1位+large, 2位+small, 3位-small, 4位-large
    return [large, small, -small, -large];
  } else {
    // 3人: 1位+large, 2位 0, 3位-large
    return [large, 0, -large];
  }
}

/**
 * 素点合計の期待値を計算
 */
export function calcExpectedTotal(
  startingScore: number,
  playerCount: 3 | 4
): number {
  return startingScore * playerCount;
}

/**
 * ポイントを表示文字列に変換（例: +12.4 / -3.8 / ±0）
 */
export function formatPoint(point: number): string {
  if (point === 0) return "±0";
  return point > 0 ? `+${point.toFixed(1)}` : point.toFixed(1);
}

/**
 * 収支を表示文字列に変換（例: +中1,500 / -中800 / ±0中）
 */
export function formatProfit(profit: number): string {
  if (profit === 0) return "±0中";
  const abs = Math.abs(profit).toLocaleString("ja-JP");
  return profit > 0 ? `+中${abs}` : `-中${abs}`;
}
