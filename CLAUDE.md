# 麻雀部 — プロジェクト引き継ぎ書

> 最終更新: 2026-05-25 by NEXUS
> **次回セッション開始時、NEXUSはこのファイルを必ず最初に読むこと**

---

## 🎯 このアプリの一言定義

**「帳簿ではなく、仲間内でゲームとして麻雀を楽しむプラットフォーム」**
身内（友達グループ）専用。全国公開・グローバルランキングは作らない。

---

## 📍 現在の進捗状況（2026-05-25時点）

### 完了済み
- ✅ RECON: 競合8サービス調査・差別化方針策定
- ✅ ARCHITECT: SPEC.md・TASKS.md・Firestoreスキーマ設計
- ✅ DESIGNER: UI_DESIGN.md（Navy×Goldダーク・麻雀テイスト）
- ✅ FRONT: モックフロント実装（Firebaseなし・localStorageのみ）

### 未着手（次回以降）
- ⬜ INSPECTOR: 品質・セキュリティレビュー
- ⬜ BACK: Firebase接続・本物の認証・Firestoreデータ永続化
- ⬜ DEPLOY: 公開（🔴 RED → 航也さんのGOが必要）

---

## 🖥️ ローカル起動方法

```bash
cd /Users/koyakimura/projects/saikyo-dev-team/projects/mahjong
PORT=3001 pnpm dev
# → http://localhost:3001/g/demo
```

**別PCの場合（初回セットアップ）:**
```bash
cd /Users/koyakimura/projects/saikyo-dev-team/projects/mahjong
pnpm install
PORT=3001 pnpm dev
```

---

## 📁 重要ファイル一覧

| ファイル | 内容 |
|---|---|
| `SPEC.md` | 要件定義・Firestoreスキーマ・画面構成・計算ロジック仕様 |
| `TASKS.md` | タスク分割（FRONT/BACK向け実装指示） |
| `UI_DESIGN.md` | デザイン仕様・カラートークン・各画面レイアウト |
| `lib/mahjong/calculator.ts` | 計算ロジック純粋関数（ウマ/オカ/ゼロサム検証） |
| `lib/mahjong/mock-data.ts` | モックデータ（グループ・メンバー4人・15半荘分） |
| `app/g/[groupId]/games/new/page.tsx` | 対局入力画面（最重要・3ステップフロー） |
| `components/auth/auth-context.tsx` | 認証状態管理（localStorage/sessionStorageモック） |
| `app/globals.css` | カラートークン定義（`--color-j-*`） |

---

## 🃏 実装済み画面（モック）

| URL | 画面 |
|---|---|
| `http://localhost:3001/` | ウェルカム（ゲスト/ログイン/新規登録） |
| `http://localhost:3001/g/demo` | グループHOME |
| `http://localhost:3001/g/demo/games/new` | 対局入力（3ステップ） |
| `http://localhost:3001/g/demo/ranking` | ランキング |
| `http://localhost:3001/g/demo/games` | 対局履歴 |
| `http://localhost:3001/g/demo/games/[id]` | 対局詳細 |

---

## 🔑 デザイン仕様（重要）

- **テーマ**: Navy×Goldダーク・eスポーツ感・麻雀テイスト
- **カラー主要**: bg=`#0D1529` / gold=`#E8A15A` / plus=`#22C55E` / minus=`#EF4444`
- **通貨記号**: ¥は使わない。**「中」を使う**（例: `+中1,200`）
- **麻雀牌絵文字**: 🀇〜🀡・🀀🀁🀂🀃・🀄🀅🀆 をUI装飾に活用
- **プレイヤーアバター**: 牌スタイル（縦長・クリーム色）＋風牌バッジ（東南西北）

---

## 🔐 認証フロー（現在モック）

| 種別 | 仕組み | 制限 |
|---|---|---|
| ゲスト | sessionStorage（ブラウザ閉じると消える） | グループ作成・参加不可 |
| 登録ユーザー | localStorage（名前+PW、平文モック） | 制限なし |

**本番実装時（BACK向けメモ）:**
- ゲスト → Firebase Anonymous Auth
- 登録ユーザー → `{username}@mahjong-bu.internal` の形式でFirebase Auth Email/Password
- 名前変更 → Firebase Auth displayName + Firestore users/{uid}.displayName 更新

---

## ⚙️ 計算ロジック仕様（超重要）

```
素点ポイント = (素点 - 返し点) / 1000
最終PT = 素点ポイント + ウマ + オカ（1位のみ）
オカ = (返し点 - 配給原点) × 人数 / 1000
収支 = 最終PT × レート
ゼロサム検証: Σ最終PT === 0
```

デフォルト設定: 配給原点25000 / 返し点30000 / ウマ20-10 / レート50中/pt

---

## 🟡 航也さんへの未決定事項（次回確認）

1. **Firebaseプロジェクト**: 金銭情報を扱うため専用プロジェクト新規作成推奨
2. **ホスティング**: Vercel推奨（booking と揃える）
3. **同点時の順位ルール**: デフォルト「席順優先」で設計済み（変更あれば申告）
4. **レート単位**: 「50中/pt」がデフォルト

---

## 🚀 次回セッションでやること（推奨順）

### ① まず INSPECTOR を呼ぶ
```
今のフロントをレビューして → TypeScriptエラー・計算ロジック正確性・セキュリティ確認
```

### ② 上記①〜④の未決定事項を航也さんに確認

### ③ BACK を呼ぶ（Firebase接続）
- `projects/mahjong/` に Firebase SDK を追加
- Firebase Auth（匿名認証 + カスタムユーザー名Auth）
- Firestore 書き込み・読み取り実装
- セキュリティルール（グループメンバーシップ制御）

### ④ INSPECTOR を再度呼ぶ（BACK実装後）
- Firestoreセキュリティルールの全開放チェック（最重要）

### ⑤ DEPLOY（航也さんGOサイン後）
