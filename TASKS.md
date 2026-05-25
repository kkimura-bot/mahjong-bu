# 麻雀成績管理アプリ タスク一覧

> 作成: ARCHITECT / 2026-05-25
> 要件定義: 同ディレクトリ `SPEC.md`
> 凡例: 優先度 P0=ブロッカー/最優先, P1=MVP必須, P2=MVP推奨, P3=フェーズ2

---

## 依存関係マップ（実装順の指針）

```
[共通基盤]  T-INIT → T-FIRE → T-AUTH
                              ↓
[計算ロジック] B-CALC (★最初に・FRONT/BACK共通で使う土台)
                              ↓
[グループ/招待] B-GROUP / F-GROUP
                              ↓
[ルール]    B-RULE / F-RULE
                              ↓
[対局入力]  B-GAME / F-GAME-INPUT (★最重要画面)
                              ↓
[集計・可視化] B-STATS / F-RANKING / F-STATS / F-MEMBER
                              ↓
[仕上げ]    F-DARK / F-PWA / 対戦相手別
```

DESIGNER の `globals.css` テーマ定義が F-INIT 以降のブロッカー。

---

## 共通基盤タスク

| ID | 担当 | 優先 | タスク | 依存 | 完了条件 |
|---|---|---|---|---|---|
| T-INIT | FRONT | P0 | `projects/mahjong/` に Next.js(App Router)+TS+Tailwind v4+shadcn/ui を初期化。booking の構成を踏襲 | - | `npm run dev` が起動。トップページ表示 |
| T-FIRE | BACK | P0 | Firebase 専用プロジェクト接続。`lib/firebase.ts`・`.env.example`・offline persistence 有効化 | T-INIT | クライアントから Firestore 接続成功 |
| T-AUTH | BACK+FRONT | P0 | Google 認証。`/login`・認証コンテキスト・未認証リダイレクト・`users` ドキュメント自動作成 | T-FIRE | ログイン/ログアウトが動作 |

---

## BACK タスク

### 計算ロジック（★最優先・全機能の土台）

| ID | 優先 | タスク | 完了条件 |
|---|---|---|---|
| B-CALC-01 | P0 | `lib/mahjong/calc.ts` に純粋関数 `calcGameResult(rawScores, rule)` 実装。素点→順位→素点ポイント→ウマ→オカ→最終ポイント。SPEC §4.2 準拠 | ゼロサム検証が通る |
| B-CALC-02 | P0 | 3人麻雀対応（playerCount で分岐） | 三麻ケースで Σ=0 |
| B-CALC-03 | P0 | チップ計算 `calcTip(tipCounts, rule)`・金額換算 `calcMoney(point, tipAmount, rule)` | チップもゼロサム |
| B-CALC-04 | P0 | バリデーション `validateScores`（素点合計＝配給原点×人数、トビ判定 `isBust`） | 不一致を検出 |
| B-CALC-05 | P0 | 同点時順位ルール（seat / inputOrder）SPEC §4.6 | 同点ケースで正しい順位 |
| B-CALC-06 | P0 | Vitest で上記すべてのユニットテスト。SPEC §4.2 実例を含む正常系＋境界値 | テスト全通過・カバレッジ計算部100% |

### グループ・招待

| ID | 優先 | タスク | 完了条件 |
|---|---|---|---|
| B-GROUP-01 | P1 | グループ作成 API/関数。`groups` + owner を `members` に追加 + `inviteCode` 生成 + `inviteCodes` 逆引き登録 | 作成後に owner がメンバー化 |
| B-GROUP-02 | P1 | 招待コードからグループ参加。`inviteCodes/{code}` 解決→`members` 追加→`users.groupIds` 更新 | 参加でメンバー反映 |
| B-GROUP-03 | P1 | メンバー管理（表示名編集・退会=`isActive:false`・ゲストメンバー登録） | ゲスト登録/退会が動作 |
| B-GROUP-04 | P1 | 招待コード再生成（owner のみ） | 旧コード無効・新コード有効 |

### ルール

| ID | 優先 | タスク | 完了条件 |
|---|---|---|---|
| B-RULE-01 | P1 | ルールプリセット CRUD（`rules` サブコレクション） | 作成/編集/一覧が動作 |
| B-RULE-02 | P1 | デフォルトルールのプリセット投入（東風テンイチ等 数種） | グループ作成時に初期ルール存在 |

### 対局

| ID | 優先 | タスク | 完了条件 |
|---|---|---|---|
| B-GAME-01 | P1 | 対局保存（`games`）。`B-CALC` の結果を `results` に確定保存＋`ruleSnapshot` 保存 | 保存後に再計算不要 |
| B-GAME-02 | P1 | セッション管理（`sessions` 作成・`gameCount` 更新・「もう半荘」で参加者引き継ぎ） | 同セッションに連続保存 |
| B-GAME-03 | P1 | 対局編集・削除。delete は owner or createdBy のみ | 権限外は拒否 |
| B-GAME-04 | P1 | 対局履歴取得（期間/メンバー絞り込み・ページング） | 絞り込み結果が正しい |

### 集計

| ID | 優先 | タスク | 完了条件 |
|---|---|---|---|
| B-STATS-01 | P1 | 集計関数 `aggregateStats(games, memberId)`：総ポイント/平均順位/順位率/トビ率/収支。純粋関数＋テスト | 手計算と一致 |
| B-STATS-02 | P2 | 対戦相手別成績集計 | 相手別の対戦数/成績が正しい |
| B-STATS-03 | P2 | 派生集計 `stats/{memberId}` への書き込み（対局保存時更新）※規模次第で導入 | 集約値が対局と整合 |

### セキュリティ・基盤

| ID | 優先 | タスク | 完了条件 |
|---|---|---|---|
| B-SEC-01 | P0 | Firestore Security Rules（SPEC §5.4）。メンバーシップ判定・delete権限・未認証全拒否 | emulator テストで検証 |
| B-SEC-02 | P1 | `.env.example` 整備・`.gitignore` に `.env*`（実値コミット禁止） | 鍵がコミットされない |

---

## FRONT タスク

### 基盤・認証

| ID | 優先 | タスク | 依存 | 完了条件 |
|---|---|---|---|---|
| F-INIT-01 | P0 | App Router レイアウト・ナビ・shadcn/ui セットアップ | T-INIT, DESIGNER theme | 共通レイアウト表示 |
| F-AUTH-01 | P0 | `/login` Google ログインUI・認証ガード・ログイン後 `/groups` 遷移 | T-AUTH | ログインフロー完走 |

### グループ・招待

| ID | 優先 | タスク | 完了条件 |
|---|---|---|---|
| F-GROUP-01 | P1 | `/groups` 一覧＋新規作成導線 | 所属グループ表示 |
| F-GROUP-02 | P1 | `/groups/new` 作成フォーム（名前・初期ルール・チップON/OFF） | 作成→HOMEへ |
| F-GROUP-03 | P1 | `/join/[code]` 参加確認画面・招待URL/コードコピーUI | 参加→HOMEへ |
| F-GROUP-04 | P1 | `/g/[groupId]/settings` メンバー管理・ルール管理・招待・チップ設定 | 各管理が動作 |

### 対局入力（★最重要画面）

| ID | 優先 | タスク | 完了条件 |
|---|---|---|---|
| F-GAME-01 | P0 | `/g/[groupId]/games/new` 入力フォーム：参加者選択・素点入力・4人/3人切替 | 素点入力できる |
| F-GAME-02 | P0 | 合計OK/NG リアルタイム表示（`validateScores` 利用） | 不一致を即警告 |
| F-GAME-03 | P0 | 計算プレビュー（順位・最終ポイント・金額を確定前表示）`calcGameResult` 利用 | プレビュー正確 |
| F-GAME-04 | P1 | チップ入力（グループ設定ON時のみ表示） | チップ反映 |
| F-GAME-05 | P1 | 「もう半荘」連続入力（参加者引き継ぎ・seq インクリメント） | 連続入力できる |
| F-GAME-06 | P1 | オフライン下書き保持（ローカルキャッシュ） | オフラインで入力継続 |

### 履歴・詳細

| ID | 優先 | タスク | 完了条件 |
|---|---|---|---|
| F-HIST-01 | P1 | `/g/[groupId]/games` 履歴一覧（セッション/半荘・新着順・絞り込み） | 一覧表示・絞り込み |
| F-HIST-02 | P1 | `/g/[groupId]/games/[gameId]` 詳細・編集・削除UI | 編集/削除動作 |

### 集計・可視化

| ID | 優先 | タスク | 完了条件 |
|---|---|---|---|
| F-RANK-01 | P1 | `/g/[groupId]/ranking` 総ポイント/平均順位/収支タブ。1位演出 | ランキング表示 |
| F-STATS-01 | P1 | `/g/[groupId]/stats` スコア推移グラフ（Recharts・メンバー別累積） | 推移表示 |
| F-STATS-02 | P1 | 順位率の可視化（ドーナツ/積み上げ） | 順位率表示 |
| F-MEMBER-01 | P1 | `/g/[groupId]/members/[memberId]` 個人ダッシュボード（順位率/平均順位/トビ率/収支） | 個人成績表示 |
| F-MEMBER-02 | P2 | 対戦相手別成績UI | 相手別表示 |
| F-HOME-01 | P1 | `/g/[groupId]` HOME サマリー（自分の収支/順位/直近対局＋ナビ） | サマリー表示 |

### 仕上げ

| ID | 優先 | タスク | 完了条件 |
|---|---|---|---|
| F-DARK-01 | P2 | ダーク/ライト切替（テーマトークン） | 切替動作・永続化 |
| F-PWA-01 | P2 | PWA manifest・ホーム追加・オフラインキャッシュ | ホーム追加可能 |
| F-LP-01 | P2 | `/` ランディング（紹介＋ログイン導線） | LP表示 |

---

## フェーズ2タスク（概要のみ・着手時に再分割）

| ID | 担当 | タスク |
|---|---|---|
| P2-BADGE | BACK+FRONT | バッジ/称号システム（役満・連続トップ等のグループ内実績） |
| P2-LEAGUE | BACK+FRONT | リーグ/大会管理（期間区切り順位表） |
| P2-SHARE | FRONT | 結果画像生成シェア（satori/Canvas → LINE/X） |
| P2-PLACE | BACK+FRONT | 場所別/ルール別成績分析 |

---

## マイルストーン

| MS | 内容 | 含むタスク |
|---|---|---|
| MS1 基盤 | 初期化・認証・計算ロジック＋テスト | T-INIT, T-FIRE, T-AUTH, B-CALC-*, B-SEC-* |
| MS2 グループ | グループ作成・招待・ルール | B-GROUP-*, B-RULE-*, F-GROUP-* |
| MS3 入力 | 対局入力（最重要画面）・履歴 | B-GAME-*, F-GAME-*, F-HIST-* |
| MS4 可視化 | ランキング・グラフ・個人成績・収支 | B-STATS-*, F-RANK-*, F-STATS-*, F-MEMBER-*, F-HOME-* |
| MS5 仕上げ | ダークモード・PWA・LP | F-DARK-*, F-PWA-*, F-LP-* |

---

## INSPECTOR への事前共有（レビュー観点）

1. **計算の正しさ**: B-CALC のゼロサム検証・ユニットテストが最重要。ここが崩れると全データが信用を失う
2. **権限**: Firestore Rules でグループ外メンバーがデータを読めないこと・delete権限
3. **金銭情報**: 専用Firebase分離・未認証アクセス全拒否
4. **rule スナップショット**: ルール変更後も過去対局の計算が再現できること
5. **入力ミス検知**: 素点合計不一致・トビの扱いが正しいこと
