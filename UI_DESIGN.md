# 麻雀部 — デザイン仕様書

> **Author**: DESIGNER
> **Date**: 2026-05-25
> **Project**: mahjong (麻雀部)
> **Theme**: RegalCast Navy × Gold — ダーク基調 eスポーツ拡張版
> **Stack**: Next.js + Tailwind v4 + shadcn/ui（booking と同一スタック）

---

## 0. テーマ方針

**このアプリの位置付け**: 身内向けゲームアプリ = 公開系に分類。brand.md の「公開サービス・会社系」に該当するため **Navy × Gold（RegalCastブランド）** を適用する。

ただし booking とは表現方向が異なる。booking は「予約サービス」なので清潔感優先だが、麻雀部 は「ゲームスコア管理」なのでeスポーツ感・没入感を前面に出す。以下の方針で差別化する。

| 項目 | booking（参考） | 麻雀部（今回） |
|---|---|---|
| Navy 背景 | 明るめのNavy (#1E2D54) | 深いNavy (#0D1529) + さらに深い (#080E1A) |
| Gold | CTAのみ | CTA + 1位演出 + プラス収支 |
| カード背景 | rgba(255,255,255,0.08) | rgba(255,255,255,0.06) — より沈んだ感じ |
| ボーダー | rgba(255,255,255,0.12) | rgba(255,255,255,0.08) — より薄く |
| プラス/マイナス | なし | プラス=#22C55E（Green）/ マイナス=#EF4444（Red） |
| 1位演出 | なし | Gold グロー + 王冠アイコン |

**絶対禁止**: Workspace系（#1a73e8 等）の色を一切使わない。全画面 Navy × Gold ベースで統一。

---

## 1. CSS変数定義（`app/globals.css` 実装用）

Tailwind v4 CSS-first の `@theme` ブロックに以下を記述する。booking の globals.css をベースに 麻雀部 専用トークンを追加する形とする。

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+JP:wght@400;500;700&display=swap');
@import "tailwindcss";

@theme {
  /* ============================================================
     JANSCO — Navy × Gold ダーク eスポーツ拡張
  ============================================================ */

  /* --- ベース背景レイヤー --- */
  --color-j-bg:              #0D1529;   /* 全面最深背景（booking の #141D3D より深い） */
  --color-j-bg-mid:          #111C36;   /* セクション区切りの背景 */
  --color-j-bg-card:         #18243D;   /* カード背景 */
  --color-j-bg-card-hover:   #1E2D50;   /* カードhover */
  --color-j-bg-input:        rgba(255, 255, 255, 0.06); /* フォームフィールド背景 */
  --color-j-bg-overlay:      rgba(255, 255, 255, 0.04); /* 極薄オーバーレイ */

  /* --- Gold（アクセント） --- */
  --color-j-gold:            #E8A15A;   /* CTA・1位強調・アクセント */
  --color-j-gold-hover:      #D4904A;   /* Gold hover（10%暗く） */
  --color-j-gold-muted:      rgba(232, 161, 90, 0.15); /* Gold 薄め背景 */
  --color-j-gold-glow:       0 0 20px rgba(232, 161, 90, 0.40); /* 1位グロー */

  /* --- テキスト --- */
  --color-j-text:            #FFFFFF;
  --color-j-text-muted:      rgba(255, 255, 255, 0.60);
  --color-j-text-dim:        rgba(255, 255, 255, 0.35);

  /* --- ボーダー --- */
  --color-j-border:          rgba(255, 255, 255, 0.08);
  --color-j-border-strong:   rgba(255, 255, 255, 0.16);

  /* --- 麻雀専用セマンティクス --- */
  --color-j-plus:            #22C55E;   /* プラス収支（Green） */
  --color-j-plus-muted:      rgba(34, 197, 94, 0.15);
  --color-j-minus:           #EF4444;   /* マイナス収支（Red） */
  --color-j-minus-muted:     rgba(239, 68, 68, 0.15);
  --color-j-rank-1:          #E8A15A;   /* 1位 = Gold */
  --color-j-rank-2:          #94A3B8;   /* 2位 = Silver */
  --color-j-rank-3:          #B45309;   /* 3位 = Bronze */
  --color-j-rank-4:          rgba(255, 255, 255, 0.30); /* 4位 = Dim */
  --color-j-neutral:         rgba(255, 255, 255, 0.50); /* ±0 */
  --color-j-ok:              #22C55E;   /* 素点合計OK */
  --color-j-ng:              #EF4444;   /* 素点合計NG */

  /* --- フォント --- */
  --font-sans: "Inter", "Noto Sans JP", ui-sans-serif, system-ui, sans-serif;

  /* --- Border Radius --- */
  --radius-sm:   8px;
  --radius-md:   12px;
  --radius-lg:   16px;
  --radius-xl:   20px;
  --radius-full: 9999px;

  /* --- Shadow --- */
  --shadow-card:      0 1px 3px rgba(0, 0, 0, 0.30), 0 1px 2px rgba(0, 0, 0, 0.20);
  --shadow-modal:     0 8px 40px rgba(0, 0, 0, 0.50);
  --shadow-gold-glow: 0 0 20px rgba(232, 161, 90, 0.40);

  /* --- Z-index --- */
  --z-header:  40;
  --z-modal:   100;
  --z-toast:   200;
  --z-sticky:  30;
}

/* shadcn/ui CSS変数をダークテーマで上書き（常時ダーク） */
:root {
  --background:             #0D1529;
  --foreground:             #FFFFFF;
  --card:                   #18243D;
  --card-foreground:        #FFFFFF;
  --popover:                #18243D;
  --popover-foreground:     #FFFFFF;
  --primary:                #E8A15A;
  --primary-foreground:     #0D1529;
  --secondary:              rgba(255, 255, 255, 0.08);
  --secondary-foreground:   #FFFFFF;
  --muted:                  rgba(255, 255, 255, 0.06);
  --muted-foreground:       rgba(255, 255, 255, 0.60);
  --accent:                 rgba(232, 161, 90, 0.15);
  --accent-foreground:      #E8A15A;
  --destructive:            #EF4444;
  --border:                 rgba(255, 255, 255, 0.08);
  --input:                  rgba(255, 255, 255, 0.06);
  --ring:                   rgba(232, 161, 90, 0.40);
  --radius:                 0.75rem;
}

/* ベースリセット */
body {
  font-family: var(--font-sans);
  background-color: #0D1529;
  color: #FFFFFF;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* 数値フォント（スコア表示用） */
.font-score {
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum";
}

/* Gold グロー（1位演出） */
.glow-gold {
  box-shadow: var(--shadow-gold-glow);
}

/* プラス/マイナスカラーユーティリティ */
.text-plus  { color: #22C55E; }
.text-minus { color: #EF4444; }
.text-zero  { color: rgba(255, 255, 255, 0.50); }
.bg-plus-muted  { background-color: rgba(34, 197, 94, 0.15); }
.bg-minus-muted { background-color: rgba(239, 68, 68, 0.15); }
```

---

## 2. コンポーネント方針

### 2.1 shadcn/ui 使用コンポーネント一覧

FRONTが `pnpm dlx shadcn@latest add` で追加すべきコンポーネント。

```
必須（MVP）:
  - button
  - input
  - label
  - form（react-hook-form 統合）
  - card
  - badge
  - table
  - tabs
  - dialog
  - alert-dialog
  - sheet
  - avatar
  - separator
  - skeleton
  - tooltip
  - sonner（toast）
  - select
  - toggle
  - progress
```

### 2.2 ボタンスタイル

shadcn/ui `Button` コンポーネントをカスタマイズして使う。

```
【Primary（Gold CTA）】
  - bg: #E8A15A
  - text: #0D1529 font-bold
  - hover: bg-[#D4904A]
  - border-radius: 8px
  - padding: px-5 py-3 (標準) / px-4 py-2.5 (small)
  - font-size: text-base font-bold
  - min-height: 44px（モバイルタップ確保）
  - transition: transition-colors duration-150

【Secondary（Ghost on Navy）】
  - bg: rgba(255,255,255,0.08)
  - border: 1px solid rgba(255,255,255,0.16)
  - text: #FFFFFF font-medium
  - hover: bg-[rgba(255,255,255,0.13)]
  - border-radius: 8px
  - padding: px-5 py-2.5

【Destructive（削除・キャンセル）】
  - bg: rgba(239,68,68,0.12)
  - border: 1px solid rgba(239,68,68,0.30)
  - text: #EF4444 font-medium
  - hover: bg-[rgba(239,68,68,0.20)]
  - border-radius: 8px

【CTA Large（対局入力開始ボタン等）】
  - w-full py-4
  - bg: #E8A15A
  - text: #0D1529 text-lg font-bold
  - border-radius: 12px
  - shadow: 0 4px 16px rgba(232,161,90,0.30)
  - hover: shadow-[0_6px_24px_rgba(232,161,90,0.40)] -translate-y-0.5
  - transition: all duration-150
```

### 2.3 カードコンポーネント

```
【標準カード（StatsCard / GameCard）】
  - bg: #18243D
  - border: 1px solid rgba(255,255,255,0.08)
  - border-radius: 12px
  - padding: p-4 (コンパクト) / p-5 (標準)
  - hover: border-[rgba(255,255,255,0.16)] transition-colors duration-150

【ハイライトカード（1位プレイヤー / 重要情報）】
  - bg: rgba(232,161,90,0.08)
  - border: 1px solid rgba(232,161,90,0.25)
  - border-radius: 12px
  - box-shadow: 0 0 16px rgba(232,161,90,0.15)
  - padding: p-5

【入力カード（対局入力フォーム内）】
  - bg: rgba(255,255,255,0.04)
  - border: 1px solid rgba(255,255,255,0.08)
  - border-radius: 12px
  - padding: p-4
  - focus-within: border-[rgba(232,161,90,0.40)]
```

### 2.4 フォームフィールド

```
Label:
  - text: rgba(255,255,255,0.65) text-xs font-medium uppercase tracking-wide mb-1.5

Input（数値入力）:
  - bg: rgba(255,255,255,0.06)
  - border: 1px solid rgba(255,255,255,0.10)
  - border-radius: 8px
  - padding: px-4 py-3
  - text: #FFFFFF text-2xl font-bold text-center
    ※ 素点入力は数値が大きく読めるように text-2xl
  - placeholder: text-white/25 text-xl
  - focus: border-[#E8A15A] ring-2 ring-[#E8A15A]/20 outline-none
  - font: tabular-nums（font-score クラスを付ける）
  - inputMode: "numeric"（モバイルで数値キーボード起動）
  - min-height: 56px（指が太くても押しやすい高さ）

エラーメッセージ:
  - text: #EF4444 text-xs mt-1 flex items-center gap-1
  - icon: lucide AlertCircle w-3.5 h-3.5
```

### 2.5 スコアバッジ（収支 / ポイント表示）

```
プラス値:
  - bg: rgba(34,197,94,0.12)
  - border: 1px solid rgba(34,197,94,0.25)
  - text: #22C55E font-bold
  - border-radius: 9999px
  - padding: px-3 py-0.5
  - 値の前に "+" を付ける（例: "+3.2pt"）

マイナス値:
  - bg: rgba(239,68,68,0.12)
  - border: 1px solid rgba(239,68,68,0.25)
  - text: #EF4444 font-bold
  - border-radius: 9999px
  - padding: px-3 py-0.5
  - 値をそのまま表示（例: "-1.8pt"）

ゼロ:
  - bg: rgba(255,255,255,0.06)
  - border: 1px solid rgba(255,255,255,0.12)
  - text: rgba(255,255,255,0.50)
  - "±0"

値の形式: ポイントは小数点1桁固定（例: "+3.2"） / 収支は円記号付き（例: "+¥1,500"）
```

### 2.6 順位表示バッジ

```
1位:
  - bg: rgba(232,161,90,0.18)
  - border: 1px solid rgba(232,161,90,0.40)
  - text: #E8A15A font-bold
  - border-radius: 9999px
  - padding: px-2.5 py-0.5
  - 王冠アイコン: lucide Crown w-3.5 h-3.5 mr-1 text-[#E8A15A]
  - text: "1位"

2位:
  - bg: rgba(148,163,184,0.12)
  - text: #94A3B8 font-semibold
  - text: "2位"

3位:
  - bg: rgba(180,83,9,0.12)
  - text: #B45309 font-semibold（銅色）
  - text: "3位"

4位:
  - bg: rgba(255,255,255,0.06)
  - text: rgba(255,255,255,0.30)
  - text: "4位"
```

### 2.7 ボトムナビゲーション（モバイル共通）

モバイルファーストのため、PCサイドバーではなくボトムナビを採用する。

```
コンテナ:
  - 固定: fixed bottom-0 left-0 right-0
  - bg: #111C36
  - border-top: 1px solid rgba(255,255,255,0.08)
  - backdrop-filter: blur(16px) saturate(180%)
  - padding: pb-[env(safe-area-inset-bottom)]（iPhone のホームバー対策）
  - height: h-16 + safe-area-bottom
  - z-index: var(--z-header)

ナビアイテム（4つ）:
  - flex-1 flex flex-col items-center justify-center gap-1
  - 最小タップ領域: min-h-[44px]

  非アクティブ:
    - icon: lucide, w-5 h-5, text-white/40
    - label: text-[10px] text-white/40

  アクティブ:
    - icon: text-[#E8A15A]
    - label: text-[10px] text-[#E8A15A] font-medium

ナビ項目（左から順）:
  1. ホーム      (lucide Home)      → /g/[groupId]
  2. 対局入力    (lucide Plus)       → /g/[groupId]/games/new
     ※ 中央の「+」は特別扱い: w-12 h-12 bg-[#E8A15A] rounded-full
       text-[#0D1529]、-translate-y-3（浮き上がり）shadow-[0_4px_16px_rgba(232,161,90,0.4)]
  3. ランキング  (lucide Trophy)    → /g/[groupId]/ranking
  4. 履歴       (lucide History)   → /g/[groupId]/games

ページヘッダー（各画面上部）:
  - position: sticky top-0
  - bg: rgba(13,21,41,0.85) backdrop-filter: blur(12px)
  - border-bottom: 1px solid rgba(255,255,255,0.06)
  - height: h-14
  - padding: px-4
  - z-index: var(--z-header)
  - 左: グループ名 or "麻雀部" text-white font-bold text-base
  - 右: 必要に応じてアクションアイコン
```

---

## 3. 画面別レイアウト設計

### 3.1 グループHOME `/g/[groupId]`

最重要サマリー画面。雀荘でさっと開いて自分の状況を把握できることが目標。

```
全体:
  - bg: #0D1529 min-height: 100vh
  - padding-bottom: pb-24（ボトムナビ分 + safe-area）

── ヘッダー（sticky top-0）──────────────────────────────
  height: h-14
  左: グループ名 "麻雀部" text-white font-bold text-base
  右: lucide Settings w-5 h-5 text-white/40 （タップでグループ設定モーダル）

── マイサマリーカード ────────────────────────────────────

  位置: mt-4 mx-4
  コンテナ:
    - bg: linear-gradient(135deg, #1E2D50 0%, #162040 100%)
    - border: 1px solid rgba(255,255,255,0.10)
    - border-radius: 16px
    - padding: p-5
    - 自分の成績が一番目立つ場所

  [上段] flex items-center gap-3
    アバター:
      - w-10 h-10 rounded-full
      - border: 2px solid #E8A15A（1位時） / border-white/20（それ以外）
      - bg: rgba(232,161,90,0.20) fallback
      - イニシャル: text-[#E8A15A] font-bold
    名前:
      - text-white font-semibold text-base
    順位バッジ（§2.6）: ml-auto

  [メイン数値] mt-4 grid grid-cols-3 gap-3

    カラム1 — 総ポイント（最大フォント）:
      label: "総合ポイント" text-white/50 text-[10px] uppercase tracking-wide
      value: "+12.4" or "-3.8"
        - font-score text-3xl font-bold
        - color: #22C55E（プラス） or #EF4444（マイナス） or white/50（±0）

    カラム2 — 通算収支:
      label: "収支" text-white/50 text-[10px]
      value: "+¥3,000" or "-¥500"
        - font-score text-xl font-bold（ポイントより小さく）
        - color: プラス/マイナス同上

    カラム3 — 対局数:
      label: "対局数" text-white/50 text-[10px]
      value: "24" text-white text-xl font-bold

  [下段] mt-3 flex items-center gap-4 pt-3 border-t border-white/08
    平均順位: "平均 2.3位" text-white/60 text-sm
    平均ポイント: "+0.52/半荘" text-white/60 text-sm

── 直近の対局 ───────────────────────────────────────────

  位置: mt-5 px-4

  セクションヘッダー:
    flex items-center justify-between mb-3
    左: "直近の対局" text-white/60 text-xs font-medium uppercase tracking-wide
    右: "すべて見る" → /g/[groupId]/games
      - text-[#E8A15A] text-xs font-medium

  対局カードリスト（flex flex-col gap-2）:
    各カード（直近5件まで）→ GameCard コンポーネント（§GameCardコンポーネント参照）

── ランキングプレビュー（上位3名）──────────────────────

  位置: mt-5 px-4 mb-4

  セクションヘッダー:
    flex items-center justify-between mb-3
    左: "ランキング" text-white/60 text-xs font-medium uppercase tracking-wide
    右: "全員見る" → /g/[groupId]/ranking
      - text-[#E8A15A] text-xs font-medium

  上位3名リスト（flex flex-col gap-2）:
    各行（ミニランキング行）:
      コンテナ:
        - flex items-center gap-3 p-3 rounded-xl
        - 1位のみ: bg-[rgba(232,161,90,0.08)] border border-[rgba(232,161,90,0.20)]
        - 2位3位: bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.06)]

      左: 順位バッジ（§2.6） w-7 text-center
      アバター: w-8 h-8 rounded-full
        - 1位: border-[1.5px] border-[#E8A15A]
        - その他: border-white/20
      名前: text-white text-sm font-medium flex-1
      ポイント: font-score font-bold text-sm（color: プラス/マイナス）

── [空状態] データなし時 ────────────────────────────────

  lucide Layers w-12 h-12 text-white/20 mx-auto mt-16 mb-3
  "まだ対局がありません" text-white/40 text-sm text-center
  "最初の対局を記録しよう" text-white/25 text-xs text-center mt-1
  CTA: "対局を入力する" → /g/[groupId]/games/new
    Button Primary Large w-40 mx-auto mt-6
```

### GameCard コンポーネント（共通）

対局一覧・HOME直近対局で使う共通カード。

```
コンテナ:
  - bg: #18243D
  - border: 1px solid rgba(255,255,255,0.08)
  - border-radius: 12px
  - padding: px-4 py-3
  - hover: border-[rgba(255,255,255,0.16)]
  - tap → 対局詳細ページへ

レイアウト: flex items-center gap-3

左: 日付ブロック（w-10 text-center flex-shrink-0）
  - 日: text-white font-bold text-lg leading-none
  - 月: text-white/40 text-[10px] uppercase

中央: 参加者一覧（flex-1）
  - flex flex-wrap gap-1.5
  - 各参加者チップ（inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs）
    - 自分: bg-[rgba(232,161,90,0.15)] text-[#E8A15A] border border-[rgba(232,161,90,0.30)]
    - 他人: bg-[rgba(255,255,255,0.06)] text-white/70 border-transparent
  - 1位プレイヤーチップの前に lucide Crown w-3 h-3 text-[#E8A15A]
  - 半荘数: "3半荘" text-white/40 text-[10px] mt-1

右: 自分の成績（w-16 text-right flex-shrink-0）
  - ポイント: font-score font-bold text-base（プラス/マイナスカラー）
  - 収支: font-score text-xs text-white/50 mt-0.5（プラス/マイナスカラー）

右端: lucide ChevronRight w-4 h-4 text-white/20
```

---

### 3.2 対局入力画面 `/g/[groupId]/games/new`

★ 最重要画面。雀荘での実際の入力シーンを想定。片手操作・ミス入力の防止・計算の即時確認が絶対条件。

詳細 UX 設計は Section 4 に分離。ここではレイアウト大枠のみ記述する。

```
全体:
  - bg: #0D1529 min-height: 100dvh
  - overflow: hidden（スクロールはフォーム内に閉じる）

── ヘッダー（sticky top-0）──────────────────────────────
  height: h-14
  左: lucide X w-5 h-5 text-white/60（タップで入力キャンセル → HOME）
  中央: "対局入力" text-white font-bold text-base
  右: 4人/3人切替トグル（§4参照）

── ステップインジケーター ─────────────────────────────
  （ステップ1: 参加者 / ステップ2: 素点 / ステップ3: 確認）

  位置: h-1 bg-white/10 w-full
  進捗バー: bg-[#E8A15A] h-full transition-all duration-300
  ステップ数: 3ステップ → 33% / 66% / 100%

── メインフォームエリア（flex-1 overflow-y-auto）──────────
  padding: px-4 pt-4 pb-32

  ステップ1: 参加者選択 → Section 4.1
  ステップ2: 素点入力  → Section 4.2
  ステップ3: 確認画面  → Section 4.3

── 下部 CTA エリア（固定 fixed bottom-0）────────────────
  bg: rgba(13,21,41,0.90) backdrop-blur-md
  border-top: 1px solid rgba(255,255,255,0.06)
  padding: px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))]

  ステップ2時: 素点合計チェッカー（§4.2参照）
  CTAボタン: w-full Primary Large
```

---

### 3.3 ランキング画面 `/g/[groupId]/ranking`

```
全体:
  - bg: #0D1529 min-height: 100vh
  - padding-bottom: pb-24

── ヘッダー ──────────────────────────────────────────────
  sticky top-0 h-14
  中央: "ランキング" text-white font-bold

── タブバー（3タブ）────────────────────────────────────
  sticky top-14 bg-[#0D1529] z-[var(--z-sticky)]
  border-bottom: 1px solid rgba(255,255,255,0.08)
  padding: px-4

  タブコンテナ: flex gap-0 border-b border-white/08

  タブアイテム（各1/3幅）:
    非アクティブ:
      - text-white/40 text-sm font-medium
      - pb-3 pt-2
    アクティブ:
      - text-[#E8A15A] text-sm font-bold
      - border-bottom: 2px solid #E8A15A
      - pb-3 pt-2

  タブ1: "総ポイント"
  タブ2: "収支"
  タブ3: "平均順位"

── 1位プレイヤー（ヒーロー演出）──────────────────────────

  位置: mx-4 mt-5 mb-3

  コンテナ（ハイライトカード §2.3）:
    - bg: rgba(232,161,90,0.08)
    - border: 1px solid rgba(232,161,90,0.25)
    - border-radius: 16px
    - padding: p-5
    - box-shadow: 0 0 24px rgba(232,161,90,0.15)

  [上段] text-center
    王冠アイコン: lucide Crown w-6 h-6 text-[#E8A15A] mx-auto mb-2
    アバター:
      - w-16 h-16 rounded-full mx-auto
      - border: 2px solid #E8A15A
      - box-shadow: 0 0 16px rgba(232,161,90,0.40)
    名前: text-white font-bold text-lg mt-2 text-center
    "1位" バッジ: mx-auto mt-1 （§2.6）

  [数値群] mt-4 grid grid-cols-3 gap-0 divide-x divide-white/08
    各カラム: text-center py-2
      label: text-white/50 text-[10px] uppercase tracking-wide
      value: font-score font-bold text-xl mt-1（色はセマンティクス準拠）

── 2位以下リスト ─────────────────────────────────────────

  位置: px-4 flex flex-col gap-2

  各行（RankingRow コンポーネント）:
    コンテナ:
      - flex items-center gap-3 p-4 rounded-xl
      - 2位: bg-[rgba(148,163,184,0.08)] border border-[rgba(148,163,184,0.15)]
      - 3位: bg-[rgba(180,83,9,0.08)] border border-[rgba(180,83,9,0.15)]
      - 4位以下: bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.06)]

    左: 順位番号 w-7 text-center
      - 2位: text-[#94A3B8] font-bold text-sm
      - 3位: text-[#B45309] font-bold text-sm
      - 4位以下: text-white/30 text-sm

    アバター: w-10 h-10 rounded-full
      - 2位: border border-[#94A3B8]/30
      - 3位: border border-[#B45309]/30

    名前: text-white text-base font-medium flex-1

    数値エリア（text-right）:
      メイン値: font-score font-bold text-base（セマンティクスカラー）
      サブ値: font-score text-xs text-white/40 mt-0.5

    ※ 自分の行のみ: 全体に border-[rgba(232,161,90,0.20)] を追加でハイライト
```

---

### 3.4 対局履歴 `/g/[groupId]/games`

```
全体:
  - bg: #0D1529 min-height: 100vh
  - padding-bottom: pb-24

── ヘッダー ──────────────────────────────────────────────
  sticky top-0 h-14
  中央: "対局履歴" text-white font-bold

── フィルタバー ─────────────────────────────────────────

  sticky top-14 bg-[#0D1529] z-[var(--z-sticky)]
  padding: px-4 py-2 border-b border-white/06

  横スクロール可能チップ（flex gap-2 overflow-x-auto scrollbar-hide）:
    各フィルタチップ（shadcn Toggle 風）:
      非アクティブ:
        - bg: rgba(255,255,255,0.06) border border-white/10
        - text: text-white/60 text-xs px-3 py-1.5 rounded-full
      アクティブ:
        - bg: rgba(232,161,90,0.15) border border-[rgba(232,161,90,0.35)]
        - text: text-[#E8A15A] text-xs font-medium

    フィルタ項目: "全期間" / "今月" / "先月" / "自分参加" / "4人" / "3人"

── 月別グループ + 対局リスト ─────────────────────────────

  padding: px-4 pt-3

  月ヘッダー: "2026年5月" text-white/40 text-xs font-medium uppercase tracking-wide mb-2
  対局カードリスト: flex flex-col gap-2 mb-6 （GameCard §3.1参照）

  ── 月ごとにセクションを繰り返す ──

  ── ロード中スケルトン ──
    3枚の Skeleton カード:
      - bg: rgba(255,255,255,0.06) animate-pulse
      - height: h-16 rounded-xl mb-2
```

---

### 3.5 対局詳細 `/g/[groupId]/games/[gameId]`

```
全体:
  - bg: #0D1529 min-height: 100vh

── ヘッダー ──────────────────────────────────────────────
  sticky top-0 h-14
  左: lucide ArrowLeft w-5 h-5 text-white/60（戻る）
  中央: "2026/05/25" text-white font-bold（対局日）
  右: lucide MoreVertical w-5 h-5 text-white/40（削除メニュー）

── 半荘サマリーカード ────────────────────────────────────

  mx-4 mt-4

  コンテナ:
    - bg: #18243D border border-white/08 rounded-xl p-5

  [ヘッダー行] flex items-center justify-between
    日時: text-white/60 text-sm "2026/05/25 21:00"
    半荘: "2半荘" text-white/50 text-sm

  [結果テーブル] mt-4

  ヘッダー行: flex items-center text-white/40 text-[10px] uppercase tracking-wide pb-2 border-b border-white/06
    - 順位 (w-10) / 名前 (flex-1) / 素点 (w-16 text-right) / PT (w-14 text-right) / 収支 (w-16 text-right)

  各プレイヤー行: flex items-center py-3 border-b border-white/04
    last:border-0

    順位: w-10 → 順位バッジ（コンパクト版）§2.6
    アバター: w-6 h-6 rounded-full mr-2
    名前: text-white text-sm font-medium flex-1
      - 自分: text-[#E8A15A] font-bold
    素点: w-16 text-right font-score text-sm text-white/70
    PT:   w-14 text-right font-score text-sm font-bold（セマンティクスカラー）
    収支: w-16 text-right font-score text-xs（セマンティクスカラー）

── 対局ルール表示 ────────────────────────────────────────

  mx-4 mt-4

  コンテナ:
    - bg: rgba(255,255,255,0.04) border border-white/06 rounded-xl px-5 py-4

  flex flex-wrap gap-x-6 gap-y-2:
    各項目: text-white/50 text-xs
      - "ウマ: 10-30" / "オカ: あり" / "3人打ち" etc
      - ラベル text-white/30 + 値 text-white/50

── 削除確認（shadcn AlertDialog）────────────────────────

  ヘッダー右の MoreVertical → 「対局を削除」
  AlertDialog タイトル: "この対局を削除しますか？"
  内容: "この操作は取り消せません。全参加者の成績から除外されます。"
  確認ボタン: "削除する" Destructive
  キャンセル: "取消" Secondary
```

---

## 4. 対局入力画面 詳細 UX 設計（★最重要）

### 4.0 概要・設計哲学

雀荘でスマホを持ちながら入力するシーンを想定する。

- **片手操作を前提**: 親指で届く領域にボタンを配置する（画面下部に固める）
- **入力ミスの検知**: 素点合計が正しくなければ次へ進めない
- **リアルタイム計算**: 素点を1桁入力するたびにポイントが更新される
- **「もう半荘」フロー**: 同一セッションで連続入力できる（参加者を維持したまま）
- **inputMode="numeric"**: 全ての数値フィールドでモバイルの数値キーパッドを起動する

入力フロー: `参加者選択（Step1）→ 素点入力（Step2）→ 確認・確定（Step3）`

---

### 4.1 Step 1: 参加者選択

```
タイトル: "参加者を選んでください" text-white text-lg font-bold mt-2 mb-1
サブ: "今回の半荘に参加するメンバーを選択" text-white/50 text-sm mb-5

── 人数切替トグル（ヘッダーに配置）─────────────────────

  ヘッダー右側に常時表示
  コンテナ: flex rounded-lg overflow-hidden border border-white/10
  
  "4人" ボタン:
    - active: bg-[#E8A15A] text-[#0D1529] font-bold
    - inactive: bg-transparent text-white/50
    - padding: px-4 py-1.5 text-sm

  "3人" ボタン:
    - 同上

── メンバーグリッド ─────────────────────────────────────

  grid grid-cols-3 gap-3（3列 = 最大9人まで表示可）

  各メンバーカード:
    コンテナ:
      - flex flex-col items-center gap-2 p-3 rounded-xl
      - 未選択: bg-[rgba(255,255,255,0.05)] border border-white/08
        text-white/50
      - 選択済み:
        - bg-[rgba(232,161,90,0.12)] border border-[rgba(232,161,90,0.35)]
        - text-[#E8A15A]
        - チェックアイコン: lucide CheckCircle2 w-4 h-4 text-[#E8A15A] absolute top-1.5 right-1.5
      - position: relative（チェックアイコン用）
      - min-height: 80px（タップしやすいサイズ）
      - transition: all duration-150

    アバター: w-10 h-10 rounded-full
      - 選択済み: border-2 border-[#E8A15A]
      - 未選択: border border-white/20
    名前: text-sm font-medium text-center（1行、長い名前は truncate）

  ※ 選択数が指定人数（4人or3人）になったら自動でStep2へ進む

── 選択カウンター（ボトム固定エリア）─────────────────────

  fixed bottom-0 内の CTAエリア:
    "[N]/[最大] 人選択中" text-white/50 text-sm mb-3 text-center
    人数が揃っていない時:
      - "次へ" ボタン: disabled opacity-50 cursor-not-allowed
    人数が揃った時:
      - "次へ（素点入力）" Button Primary Large
      - 軽いバイブレーション（navigator.vibrate(30)）
```

---

### 4.2 Step 2: 素点入力

```
タイトル: "各自の素点を入力してください" text-white text-lg font-bold mb-1
サブ: 4人時 "合計 100,000点（25,000点×4）" / 3人時 "合計 105,000点（35,000点×3）"
  - text-white/40 text-xs mb-4

── 素点入力エリア ───────────────────────────────────────

  flex flex-col gap-3

  各プレイヤー行（PlayerScoreInput コンポーネント）:

    コンテナ:
      - flex items-center gap-3
      - bg: rgba(255,255,255,0.04)
      - border: 1px solid rgba(255,255,255,0.08)
      - border-radius: 12px
      - padding: px-4 py-3
      - focus-within: border-[rgba(232,161,90,0.40)] bg-[rgba(232,161,90,0.04)]
      - transition: all duration-150

    左: アバター + 名前
      - アバター: w-8 h-8 rounded-full flex-shrink-0
      - 名前: text-white text-sm font-medium w-16 truncate

    中央: 入力フィールド（flex-1）
      - Input コンポーネント（§2.4 数値入力スタイル）
      - placeholder: "25,000" or "35,000"（基準素点）
      - inputMode: "numeric"
      - type: "text"（カンマ区切り表示のため）
        ※ 内部的には数値だが表示は "25,000" 形式
        ※ onFocus で全選択（selectAll）して入力しやすく
      - text-2xl font-bold text-center font-score
      - 入力済み値の色: 白
      - placeholder の色: rgba(255,255,255,0.25)

    右: リアルタイムポイントプレビュー（w-16 text-right）
      - この行の計算ポイント（素点確定前は "--"）
      - 素点入力済みかつ合計OK時: font-score text-base font-bold（セマンティクスカラー）
      - 素点未入力 or 合計NG時: "--" text-white/25 text-sm

── 素点合計チェッカー（fixed bottom CTAエリア内）────────────

  ※ これが入力の中心的なフィードバック

  コンテナ（CTAエリア上部）:
    - rounded-xl
    - OK時: bg-[rgba(34,197,94,0.10)] border border-[rgba(34,197,94,0.30)]
    - NG時: bg-[rgba(239,68,68,0.10)] border border-[rgba(239,68,68,0.25)]
    - 未入力時: bg-[rgba(255,255,255,0.05)] border border-white/10
    - padding: px-4 py-2.5 mb-3
    - transition: all duration-200

  レイアウト（flex items-center justify-between）:
    左: ステータスアイコン + テキスト
      OK時:
        - lucide CheckCircle2 w-4 h-4 text-[#22C55E] + "合計 OK" text-[#22C55E] text-sm font-medium
      NG時（赤）:
        - lucide AlertCircle w-4 h-4 text-[#EF4444] + "合計 NG" text-[#EF4444] text-sm font-medium
      未入力時:
        - lucide Calculator w-4 h-4 text-white/40 + "合計 --" text-white/40 text-sm

    右: 現在の合計点 + 目標
      - "92,000 / 100,000" font-score text-sm
        - 現在値のカラー: OK時#22C55E / NG時#EF4444 / 未入力時白/40
      - "▲ 8,000" 差分（NG時のみ表示）text-[#EF4444] text-xs

  CTA ボタン:
    - OK時: "計算結果を確認" Button Primary Large → Step3へ
    - NG時: "計算結果を確認" disabled opacity-40 cursor-not-allowed
    - 未入力時: disabled

── ルール設定（折りたたみ式、入力エリア下部）──────────────

  コンポーネント: RulesAccordion（shadcn のような開閉UI、カスタム実装）

  閉じた状態（デフォルト）:
    - flex items-center gap-2 px-1 py-2
    - lucide ChevronDown w-4 h-4 text-white/40 + "ルール設定" text-white/40 text-xs
    - "ウマ10-30 / オカあり" text-white/30 text-xs（現在の設定サマリー）

  開いた状態:
    コンテナ: bg-[rgba(255,255,255,0.04)] border border-white/08 rounded-xl p-4 mt-2

    [ウマ設定] flex items-center gap-3
      label: "ウマ" text-white/60 text-xs w-10
      ウマプリセットチップ（横スクロール flex gap-2）:
        - "5-10" / "10-20" / "10-30" / "20-40" / "なし"
        - チップスタイル: 選択中は §2.3 ハイライトカード風、未選択は bg-white/06

    [オカ] flex items-center gap-3 mt-3
      label: "オカ" text-white/60 text-xs w-10
      shadcn Switch:
        - on: bg-[#E8A15A]
        - off: bg-white/20

    [持ち点] flex items-center gap-3 mt-3
      label: "持点" text-white/60 text-xs w-10
      プリセット（4人時 "25,000" "30,000" / 3人時 "35,000" "30,000"）
      チップ形式（上記ウマと同様）

    [レート] flex items-center gap-3 mt-3
      label: "レート" text-white/60 text-xs w-10
      Inputフィールド（数値） + "円/pt"
      - 例: "100" → 1ptにつき100円
      - 入力しない場合は収支計算なし
```

---

### 4.3 Step 3: 確認・確定

```
タイトル: "計算結果を確認" text-white text-xl font-bold mb-1
サブ: "内容を確認して確定してください" text-white/50 text-sm mb-5

── 計算結果テーブル ─────────────────────────────────────

  コンテナ:
    - bg: #18243D border border-white/08 rounded-xl p-4

  ヘッダー行: flex text-white/40 text-[10px] uppercase tracking-wide pb-3 border-b border-white/06
    - "順位" (w-10) / "名前" (flex-1) / "素点" (w-16 text-right) / "PT" (w-14 text-right) / "収支" (w-16 text-right)

  各プレイヤー行: flex items-center py-3 border-b border-white/04 last:border-0

    順位バッジ: w-10 → §2.6 （自動ソート済み）
    アバター: w-8 h-8 rounded-full mr-2
    名前: text-white text-sm font-medium flex-1
    素点: w-16 text-right font-score text-sm text-white/60
    PT:   w-14 text-right font-score text-base font-bold（セマンティクスカラー）
    収支: w-16 text-right font-score text-xs mt-0.5（セマンティクスカラー）

  ※ 1位行はハイライト（背景 rgba(232,161,90,0.06)）

── ルール確認バー ────────────────────────────────────────

  mt-3 flex flex-wrap gap-x-4 gap-y-1 px-4 py-3
  bg: rgba(255,255,255,0.03) border border-white/06 rounded-lg

  各項目: text-white/40 text-[10px]
    例: "ウマ 10-30" / "オカ あり" / "4人打ち" / "レート 100円/pt"

── CTA エリア（fixed bottom）────────────────────────────

  "確定する" Button Primary Large w-full
    - 押下後: ローディング（lucide Loader2 animate-spin w-4 h-4 mr-2）
    - 成功後: Sonner toast「対局を記録しました」+ HOME or 「もう半荘」選択へ

── 「もう半荘」フロー ────────────────────────────────────

  確定成功後、shadcn Dialog（ボトムシート風）を表示:

  Dialog 内容:
    コンテナ:
      - bg: #18243D
      - border-top: 1px solid rgba(255,255,255,0.08)
      - border-radius: 20px 20px 0 0
      - padding: px-5 pt-5 pb-[max(24px,env(safe-area-inset-bottom))]

    "記録しました！" text-white font-bold text-lg text-center mb-1
    lucide CheckCircle2 w-12 h-12 text-[#22C55E] mx-auto mb-3

    "もう半荘やる？" text-white/60 text-sm text-center mb-5

    [もう半荘ボタン]:
      - "もう半荘（同じメンバー）" Button Primary Large w-full mb-3
      - → Step2（素点入力）に戻る。参加者は維持、素点・ルールはリセット

    [終了ボタン]:
      - "このセッションを終了" Button Secondary w-full
      - → HOME へ遷移

    ※ 15秒後に自動で HOME へ遷移（カウントダウン表示）
      "15秒後に自動でホームへ" text-white/30 text-[10px] text-center mt-3

── 編集・戻る ────────────────────────────────────────────

  確認画面ヘッダー 右: "修正" text-[#E8A15A] text-sm → Step2 に戻る
```

---

## 5. モックデータ設計

FRONTが実装する `lib/mahjong/mock-data.ts` の構造。バックエンドなしで全画面が動く状態にする。

```typescript
// /lib/mahjong/mock-data.ts

// --- 型定義 ---

export type Player = {
  id: string
  name: string
  avatarInitial: string   // イニシャル（アバター画像がない場合のfallback）
}

export type GameEntry = {
  playerId: string
  rawScore: number        // 素点
  point: number           // ウマオカ込みポイント（小数点1桁）
  rank: number            // 1〜4
  profit: number          // 収支（円）。レートなしなら0
}

export type Game = {
  id: string
  groupId: string
  playedAt: string        // ISO8601
  playerCount: 3 | 4
  entries: GameEntry[]
  rules: {
    uma: string           // "10-30" | "10-20" | "なし" etc
    oka: boolean
    startingScore: number // 持ち点
    rate: number          // 円/pt。0 = レートなし
  }
}

export type PlayerStats = {
  playerId: string
  totalPoint: number
  totalProfit: number
  gameCount: number
  avgRank: number
  rank: number            // グループ内順位
}

// --- モックデータ ---

export const MOCK_PLAYERS: Player[] = [
  { id: "p1", name: "航也", avatarInitial: "K" },
  { id: "p2", name: "田中", avatarInitial: "T" },
  { id: "p3", name: "鈴木", avatarInitial: "S" },
  { id: "p4", name: "佐藤", avatarInitial: "A" },
  { id: "p5", name: "山田", avatarInitial: "Y" },
]

export const MOCK_GAMES: Game[] = [
  {
    id: "g1",
    groupId: "group1",
    playedAt: "2026-05-25T21:00:00+09:00",
    playerCount: 4,
    entries: [
      { playerId: "p1", rawScore: 38000, point: 28.0, rank: 1, profit: 2800 },
      { playerId: "p2", rawScore: 26000, point: 3.0,  rank: 2, profit: 300  },
      { playerId: "p3", rawScore: 22000, point: -8.0, rank: 3, profit: -800 },
      { playerId: "p4", rawScore: 14000, point: -23.0,rank: 4, profit: -2300},
    ],
    rules: { uma: "10-30", oka: true, startingScore: 25000, rate: 100 },
  },
  // ... 追加データ
]

// --- ユーティリティ ---

// ポイント計算関数（フロント側でリアルタイム計算に使う）
export function calcPoints(params: {
  rawScores: { playerId: string; score: number }[]
  startingScore: number
  uma: number[]     // [2位ウマ, 1位ウマ] 例: [10, 30]
  oka: boolean
  rate: number
}): GameEntry[] { ... }

// 集計関数
export function calcPlayerStats(games: Game[], players: Player[]): PlayerStats[] { ... }
```

---

## 6. レスポンシブ戦略

このアプリは **モバイルオンリー想定** だが、PCでもレイアウトが崩れないようにする。

| ブレークポイント | 扱い | 方針 |
|---|---|---|
| (無) < 640px | モバイル（主戦場） | フルワイド・ボトムナビ |
| sm: ≥ 640px | 大きいスマホ / 縦タブレット | max-w-sm mx-auto（中央寄せ）|
| md: ≥ 768px | タブレット横 / PC | max-w-md mx-auto |
| lg: ≥ 1024px | PC | max-w-lg mx-auto、ボトムナビ維持 |

PC では全体を `max-w-lg mx-auto` で中央に寄せる。PCサイドバーは作らない（モバイルアプリの外観を維持する）。

```css
/* app/layout.tsx のメインコンテナ */
.app-container {
  max-width: 640px;
  margin: 0 auto;
  position: relative;
  min-height: 100vh;
}
```

### タップターゲット最小サイズ

全インタラクティブ要素に `min-h-[44px] min-w-[44px]` を確保する。特に:
- ボトムナビアイコン: `min-h-[44px]`
- 素点入力フィールド: `min-h-[56px]`（余裕をもたせる）
- メンバー選択カード: `min-h-[80px]`

---

## 7. アニメーション・マイクロインタラクション

```
【対局確定後のスコア表示】
  各プレイヤーのポイントが 0 から実際の値に向かってカウントアップ:
  - 1位から順番に、100ms ずつ遅延して表示
  - カウントアップ時間: 600ms per プレイヤー
  - 実装: CSS @keyframes + JS で値を段階的に更新、または framer-motion の animate

【1位バッジ出現】
  - scale: 0 → 1 (duration-300 ease-out) + opacity: 0 → 1
  - 王冠アイコン: bounce-in (scale 1.2 → 1 bounce)

【素点合計チェッカー（NG→OK）】
  - border/bg のカラー変化: transition-all duration-200
  - OK時: 軽いバイブレーション navigator.vibrate([30, 10, 30])

【メンバー選択チェック】
  - チェックアイコン出現: scale-in duration-150
  - 4人揃った瞬間: navigator.vibrate(50)

【ページ遷移】
  - 対局履歴 → 詳細: slide-up（translateY 20px → 0 duration-200）
```

---

## 8. FRONTへの引き継ぎ注意事項

1. **globals.css の `@theme` を最初に実装する** — `--color-j-*` トークンを定義してから各コンポーネントに着手する。`--color-j-plus` と `--color-j-minus` は麻雀のコンテキストに沿ったセマンティクスカラーなので、ハードコードせず必ずトークン経由で参照する。

2. **shadcn の `:root` CSS変数を常時ダーク設定で上書きする** — 麻雀部 はダークモード固定なので `.dark` クラスは使わない。Section 1 の `:root {}` 定義をそのまま globals.css に書く。`<html>` に `class="dark"` を付ける必要はない。

3. **数値表示は全て `font-score` クラスを付ける** — `font-variant-numeric: tabular-nums` により数値が跳ねず、スコアが読みやすくなる。忘れずに。

4. **素点入力フィールドの inputMode** — `<input type="text" inputMode="numeric">` を使う。`type="number"` にするとカンマ区切り表示ができないため禁止。入力値は `parseInt(value.replace(/,/g, ''), 10)` でパースする。

5. **ポイント計算はフロント側で実装する** — バックエンドなしのモック段階では `lib/mahjong/mock-data.ts` の `calcPoints()` 関数をフロントで呼ぶ。素点入力のたびに `useEffect` または入力ハンドラから再計算する。

6. **素点合計チェック式** —  
   - 4人: `entries.reduce((sum, e) => sum + e.rawScore, 0) === 100000`  
   - 3人: `entries.reduce((sum, e) => sum + e.rawScore, 0) === 105000`  
   ただし持ち点設定が変わった場合は `startingScore × playerCount` に変化するため、ルール設定から動的に導く。

7. **「もう半荘」の状態管理** — React Context か Zustand で `currentSession`（参加者・ルール設定）を保持する。セッション終了（ホームへ戻る）時にクリアする。

8. **ボトムナビの safe-area 対応** — `padding-bottom: env(safe-area-inset-bottom)` を必ず付ける。iPhone のホームバーと被らないようにする。`pb-[max(12px,env(safe-area-inset-bottom))]` がモバイルで最も安全な指定。

9. **Sonner トーストのテーマ** — `<Toaster theme="dark" position="bottom-center" />` をルートの `layout.tsx` に1つだけ配置する。ボトムナビの上に重なるため `offset={80}` 等で位置を調整する。

10. **PC表示時のレイアウト** — `app/layout.tsx` の body 直下を `<div className="max-w-[640px] mx-auto relative min-h-screen">` でラップすることで、PC でもモバイルアプリ的な外観を維持する。ボトムナビは固定幅の中に収める（`max-w-[640px] mx-auto` の中に `fixed` を効かせるため、親に `relative` と `overflow-hidden` を付ける）。

11. **mock-data.ts の calcPoints 実装について** — ウマオカ計算は以下の順序で行う:  
    a. 素点から持ち点（startingScore）を引く → 生点差  
    b. 4位〜1位の順で降順ソート  
    c. オカ（返し点分）を1位に加算: `(startingScore - 30000) / 1000 * playerCount` ※30000返しの場合  
    d. ウマを加算（1位+uma[1], 2位+uma[0], 3位-uma[0], 4位-uma[1]）  
    e. 100で割って小数点1桁に丸め  
    ※ FRONT が実装に困ったら PROBE に相談すること。

---

**End of UI_DESIGN.md**
