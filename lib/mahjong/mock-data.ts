/**
 * 麻雀部 モックデータ
 * バックエンドなし・Firebase不使用のフロントオンリーモード用
 */

import { calcGameResult, parseUma } from "./calculator";

// --- 型定義 ---

export type Player = {
  id: string;
  name: string;
  avatarInitial: string;
};

export type GameEntry = {
  playerId: string;
  rawScore: number;
  point: number;
  rank: number;
  profit: number;
};

export type GameRule = {
  uma: string;       // "10-30" | "10-20" | "20-40" | "なし"
  oka: boolean;
  startingScore: number;
  returnScore: number;
  rate: number;      // 中/pt (0 = レートなし)
  playerCount: 3 | 4;
};

export type Game = {
  id: string;
  groupId: string;
  playedAt: string;  // ISO8601
  playerCount: 3 | 4;
  entries: GameEntry[];
  rules: GameRule;
};

export type Group = {
  id: string;
  name: string;
  memberIds: string[];
  defaultRule: GameRule;
};

export type PlayerStats = {
  playerId: string;
  totalPoint: number;
  totalProfit: number;
  gameCount: number;
  avgRank: number;
  rank: number;
  rankCounts: { 1: number; 2: number; 3: number; 4: number };
  // 累積ポイント推移（対局順）
  pointHistory: number[];
};

// --- モックプレイヤー ---

export const MOCK_PLAYERS: Player[] = [
  { id: "p1", name: "航也", avatarInitial: "K" },
  { id: "p2", name: "田中", avatarInitial: "T" },
  { id: "p3", name: "鈴木", avatarInitial: "S" },
  { id: "p4", name: "佐藤", avatarInitial: "A" },
];

// --- モックグループ ---

export const MOCK_GROUP: Group = {
  id: "demo",
  name: "麻雀部",
  memberIds: ["p1", "p2", "p3", "p4"],
  defaultRule: {
    uma: "10-30",
    oka: true,
    startingScore: 25000,
    returnScore: 30000,
    rate: 50,
    playerCount: 4,
  },
};

// --- ゲームデータを生成するヘルパー ---

function makeGame(
  id: string,
  playedAt: string,
  rawScores: [string, number][],
  rule: GameRule
): Game {
  const { uma, oka, startingScore, returnScore, rate, playerCount } = rule;
  const umaArr = parseUma(uma, playerCount);

  const results = calcGameResult({
    rawScores: rawScores.map(([playerId, score], idx) => ({
      memberId: playerId,
      score,
      seat: idx + 1,
    })),
    rule: {
      playerCount,
      startingScore,
      returnScore,
      uma: umaArr,
      oka,
      rate,
    },
  });

  return {
    id,
    groupId: "demo",
    playedAt,
    playerCount,
    entries: results.map((r) => ({
      playerId: r.memberId,
      rawScore: r.rawScore,
      point: r.point,
      rank: r.rank,
      profit: r.profit,
    })),
    rules: rule,
  };
}

const DEFAULT_RULE: GameRule = {
  uma: "10-30",
  oka: true,
  startingScore: 25000,
  returnScore: 30000,
  rate: 50,
  playerCount: 4,
};

// --- モックゲームデータ（15半荘分）---

export const MOCK_GAMES: Game[] = [
  // 2026-05-25 (今日) 2半荘
  makeGame(
    "g15",
    "2026-05-25T22:00:00+09:00",
    [["p1", 38000], ["p2", 26000], ["p3", 22000], ["p4", 14000]],
    DEFAULT_RULE
  ),
  makeGame(
    "g14",
    "2026-05-25T20:30:00+09:00",
    [["p3", 41000], ["p1", 28000], ["p2", 19000], ["p4", 12000]],
    DEFAULT_RULE
  ),

  // 2026-05-18 3半荘
  makeGame(
    "g13",
    "2026-05-18T21:30:00+09:00",
    [["p2", 44000], ["p4", 27000], ["p1", 18000], ["p3", 11000]],
    DEFAULT_RULE
  ),
  makeGame(
    "g12",
    "2026-05-18T19:45:00+09:00",
    [["p1", 35000], ["p3", 30000], ["p4", 24000], ["p2", 11000]],
    DEFAULT_RULE
  ),
  makeGame(
    "g11",
    "2026-05-18T18:00:00+09:00",
    [["p4", 42000], ["p2", 28000], ["p3", 20000], ["p1", 10000]],
    DEFAULT_RULE
  ),

  // 2026-05-11 2半荘
  makeGame(
    "g10",
    "2026-05-11T21:00:00+09:00",
    [["p1", 40000], ["p4", 25000], ["p2", 22000], ["p3", 13000]],
    DEFAULT_RULE
  ),
  makeGame(
    "g09",
    "2026-05-11T19:30:00+09:00",
    [["p3", 36000], ["p1", 29000], ["p4", 21000], ["p2", 14000]],
    DEFAULT_RULE
  ),

  // 2026-05-04 3半荘（ウマ10-20）
  makeGame(
    "g08",
    "2026-05-04T21:30:00+09:00",
    [["p2", 38000], ["p3", 26000], ["p1", 22000], ["p4", 14000]],
    { ...DEFAULT_RULE, uma: "10-20" }
  ),
  makeGame(
    "g07",
    "2026-05-04T20:00:00+09:00",
    [["p1", 43000], ["p2", 27000], ["p3", 18000], ["p4", 12000]],
    { ...DEFAULT_RULE, uma: "10-20" }
  ),
  makeGame(
    "g06",
    "2026-05-04T18:30:00+09:00",
    [["p4", 39000], ["p1", 28000], ["p2", 21000], ["p3", 12000]],
    { ...DEFAULT_RULE, uma: "10-20" }
  ),

  // 2026-04-27 2半荘
  makeGame(
    "g05",
    "2026-04-27T21:00:00+09:00",
    [["p1", 36000], ["p3", 28000], ["p2", 23000], ["p4", 13000]],
    DEFAULT_RULE
  ),
  makeGame(
    "g04",
    "2026-04-27T19:30:00+09:00",
    [["p2", 41000], ["p4", 26000], ["p1", 20000], ["p3", 13000]],
    DEFAULT_RULE
  ),

  // 2026-04-20 3半荘
  makeGame(
    "g03",
    "2026-04-20T21:00:00+09:00",
    [["p3", 37000], ["p2", 28000], ["p4", 22000], ["p1", 13000]],
    DEFAULT_RULE
  ),
  makeGame(
    "g02",
    "2026-04-20T19:30:00+09:00",
    [["p1", 45000], ["p3", 26000], ["p2", 17000], ["p4", 12000]],
    DEFAULT_RULE
  ),
  makeGame(
    "g01",
    "2026-04-20T18:00:00+09:00",
    [["p4", 40000], ["p1", 29000], ["p2", 20000], ["p3", 11000]],
    DEFAULT_RULE
  ),
];

// --- 集計関数 ---

/**
 * 全プレイヤーの成績を集計してPlayerStats配列を返す
 * rankは総ポイント順で付与
 */
export function calcPlayerStats(
  games: Game[],
  players: Player[]
): PlayerStats[] {
  const statsMap = new Map<
    string,
    {
      totalPoint: number;
      totalProfit: number;
      gameCount: number;
      rankSum: number;
      rankCounts: { 1: number; 2: number; 3: number; 4: number };
      pointHistory: number[];
    }
  >();

  // 初期化
  for (const p of players) {
    statsMap.set(p.id, {
      totalPoint: 0,
      totalProfit: 0,
      gameCount: 0,
      rankSum: 0,
      rankCounts: { 1: 0, 2: 0, 3: 0, 4: 0 },
      pointHistory: [],
    });
  }

  // 時系列順（古い順）でゲームを処理
  const sortedGames = [...games].sort(
    (a, b) => new Date(a.playedAt).getTime() - new Date(b.playedAt).getTime()
  );

  for (const game of sortedGames) {
    for (const entry of game.entries) {
      const stats = statsMap.get(entry.playerId);
      if (!stats) continue;

      stats.totalPoint = Math.round((stats.totalPoint + entry.point) * 10) / 10;
      stats.totalProfit += entry.profit;
      stats.gameCount++;
      stats.rankSum += entry.rank;
      stats.rankCounts[entry.rank as 1 | 2 | 3 | 4]++;
      stats.pointHistory.push(stats.totalPoint);
    }
  }

  // PlayerStats配列を作成
  const result: PlayerStats[] = players.map((p) => {
    const stats = statsMap.get(p.id)!;
    return {
      playerId: p.id,
      totalPoint: stats.totalPoint,
      totalProfit: stats.totalProfit,
      gameCount: stats.gameCount,
      avgRank:
        stats.gameCount > 0
          ? Math.round((stats.rankSum / stats.gameCount) * 100) / 100
          : 0,
      rank: 0, // あとで設定
      rankCounts: stats.rankCounts,
      pointHistory: stats.pointHistory,
    };
  });

  // 総ポイント降順でrankを設定
  result.sort((a, b) => b.totalPoint - a.totalPoint);
  result.forEach((s, i) => {
    s.rank = i + 1;
  });

  return result;
}

/**
 * 特定プレイヤーの直近N件の対局を取得
 */
export function getRecentGamesForPlayer(
  games: Game[],
  playerId: string,
  limit: number = 5
): Game[] {
  return [...games]
    .filter((g) => g.entries.some((e) => e.playerId === playerId))
    .sort((a, b) => new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime())
    .slice(0, limit);
}

/**
 * プレイヤーIDからプレイヤーを取得
 */
export function getPlayer(playerId: string): Player | undefined {
  return MOCK_PLAYERS.find((p) => p.id === playerId);
}

/**
 * ゲームIDからゲームを取得
 */
export function getGame(gameId: string): Game | undefined {
  return MOCK_GAMES.find((g) => g.id === gameId);
}

// 現在のユーザーのID（モック）
export const CURRENT_PLAYER_ID = "p1";
