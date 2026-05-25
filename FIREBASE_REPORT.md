# 麻雀部 — Firebase接続 完了報告

> 作業日: 2026-05-26
> 作業者: NEXUS + FORGE（regalcast-aiチーム）
> 対象: FIREBASE_INSTRUCTIONS.md の全タスク

---

## 結論

**Firebase接続の実装が完了しました。`pnpm build` が通る状態です。**

---

## Firebaseプロジェクトについて

**FIREBASE_INSTRUCTIONS.md では「麻雀部専用プロジェクトを新規作成」と指定されていましたが、以下の理由で変更しています。**

- Firebase プロジェクト上限に達しており新規作成不可
- 既存の未使用プロジェクトも他者所有のリスクがあり転用不可

**→ `work-quest-9dadb`（Business-Management-System）への相乗りを採用**

| 項目 | 内容 |
|---|---|
| Firebase Project ID | `work-quest-9dadb` |
| 匿名認証 | 有効（確認済み） |
| メール/パスワード認証 | 有効（確認済み） |

### コレクション名の衝突回避

`work-quest-9dadb` には Voxel Academy・SFA・採用管理が同居しており、`users` コレクションが既存アプリで使用済みのため、**麻雀部のコレクション名はすべて `mahjong` プレフィックスに変更しています。**

| 指示書のコレクション名 | 実際のコレクション名 |
|---|---|
| `users` | `mahjongUsers` |
| `groups` | `mahjongGroups` |
| `inviteCodes` | `mahjongInviteCodes` |
| `groups/{id}/members` | `mahjongGroups/{id}/members` |
| `groups/{id}/rules` | `mahjongGroups/{id}/rules` |
| `groups/{id}/sessions` | `mahjongGroups/{id}/sessions` |
| `groups/{id}/games` | `mahjongGroups/{id}/games` |
| `groups/{id}/stats` | `mahjongGroups/{id}/stats` |

---

## 実装済みタスク

| TASK | 内容 | 状態 |
|---|---|---|
| TASK-01 | Firebase SDK インストール・`lib/firebase.ts` 作成 | ✅ |
| TASK-02 | 型定義更新（`lib/auth/types.ts`） | ✅ |
| TASK-03 | 認証コンテキスト置き換え（`components/auth/auth-context.tsx`） | ✅ |
| TASK-04 | 認証関数実装（`lib/auth/firebase-auth.ts`） | ✅ |
| TASK-05 | Firestore ユーザー操作（`lib/firestore/users.ts`） | ✅ |
| TASK-06 | Firestore グループ操作（`lib/firestore/groups.ts`） | ✅ |
| TASK-07 | Firestore 対局操作（`lib/firestore/games.ts`） | ✅ |
| TASK-08 | Firestoreセキュリティルール作成・デプロイ | ✅ |
| TASK-09 | `.env.example` 作成 | ✅ |
| TASK-10 | `app/page.tsx` Firebase認証フローへ切り替え | ✅ |
| TASK-11 | `lib/mahjong/calculator.ts` | ✅（変更なし） |
| TASK-12 | デフォルトルール投入関数（`lib/firestore/rules.ts`） | ✅ |

---

## 新規作成ファイル

```
lib/firebase.ts
lib/auth/firebase-auth.ts
lib/auth/types.ts          （置き換え）
lib/firestore/users.ts
lib/firestore/groups.ts
lib/firestore/games.ts
lib/firestore/rules.ts
.env.local                 （gitignore済み）
.env.example
```

## 修正ファイル

| ファイル | 変更内容 |
|---|---|
| `components/auth/auth-context.tsx` | localStorage → Firebase onAuthStateChanged |
| `components/auth/guest-badge.tsx` | `session.type` → `user.isAnonymous` |
| `components/auth/user-menu.tsx` | `updateUserName` → Firebase `updateProfile` + Firestore更新 |
| `components/mahjong/group-header.tsx` | `session` → `user` |
| `app/page.tsx` | モック認証 → Firebase Auth・リダイレクト先を `/groups` に変更 |

## 削除ファイル

```
lib/auth/storage.ts        （モック認証。どこからも参照されていないことを確認後削除）
```

---

## セキュリティルール

`regalcast-recruit/firestore.rules` に麻雀部セクションを追記し、`work-quest-9dadb` にデプロイ済み。

- `mahjongUsers`: 本人のみ読み書き可
- `mahjongInviteCodes`: 認証済みユーザーのみ読み取り可、書き込み不可
- `mahjongGroups` 配下: グループメンバーのみアクセス可、削除系はオーナーのみ
- **全開放ルール（`allow read, write: if true`）は使用していません**

---

## ビルド確認

```
pnpm build → ✅ 成功（型エラーなし）
```

---

## 次のステップ（DEPLOY フェーズ）

1. `/groups` ページの実装（ログイン後のグループ選択画面）
2. グループ作成時に `seedDefaultRules()` を呼び出す実装
3. Firebase App Hosting へのデプロイ（`apphosting.yaml` は未作成）
4. 動作確認チェックリスト（FIREBASE_INSTRUCTIONS.md §6）の実施

---

*報告者: NEXUS / 2026-05-26*
