# 麻雀部 — Firebase接続 実装指示書

> 作成: NEXUS / 2026-05-26
> 対象: このファイルを渡されたAI（Firebase接続担当）
> **この指示書を最初から最後まで読んでから着手すること**

---

## 0. このタスクの全体像

Next.js製の麻雀成績管理アプリ「麻雀部」のフロントエンドが完成している。
現在は **localStorage/sessionStorage によるモック認証** で動作している。

このタスクでは：

1. Firebase Auth（匿名認証 + Email/Password）をモック認証に差し替える
2. Firestore へのデータ読み書き関数を実装する
3. セキュリティルールを書く
4. Firebase App Hosting の設定ファイルを作成する

**UIは一切変更しない。** バックエンドの接続層だけを実装する。

---

## 1. プロジェクト構成

```
projects/mahjong/               ← このディレクトリで作業する
  app/
    page.tsx                    ← ウェルカム画面（ゲスト/ログイン/登録）
    g/[groupId]/
      page.tsx                  ← グループHOME
      games/new/page.tsx        ← 対局入力（最重要画面）
      games/page.tsx            ← 対局履歴
      games/[gameId]/page.tsx   ← 対局詳細
      ranking/page.tsx          ← ランキング
  components/auth/
    auth-context.tsx            ← 認証状態グローバル管理（★要修正）
    guest-badge.tsx             ← ゲスト表示バッジ
    user-menu.tsx               ← ユーザーメニュー
  lib/
    auth/
      storage.ts                ← モック認証実装（★Firebase Authに置き換える）
      types.ts                  ← 型定義（★Firebase用に更新）
      validation.ts             ← バリデーション（変更不要）
    mahjong/
      calculator.ts             ← 計算ロジック（変更不要・完成済み）
      mock-data.ts              ← モックデータ（後でFirestoreに置き換え）
    firebase.ts                 ← ★新規作成（Firebase SDK初期化）
    firestore/                  ← ★新規作成（Firestoreアクセス関数群）
      users.ts
      groups.ts
      games.ts
      stats.ts
  firestore.rules               ← ★新規作成
  firebase.json                 ← ★新規作成
  apphosting.yaml               ← ★新規作成
  .env.example                  ← ★新規作成
  .gitignore                    ← 既存（.env.local が含まれている）
```

---

## 2. 前提条件（作業開始前に確認）

### 2-1. 技術スタック
- Next.js 16 / React 19 / TypeScript / Tailwind CSS v4
- パッケージマネージャ: **pnpm**
- ローカル起動: `PORT=3001 pnpm dev`（確認URL: `http://localhost:3001`）

### 2-2. Firebaseプロジェクト
- **麻雀部専用のFirebaseプロジェクト**を使う（金銭情報を扱うため既存プロジェクトと分離）
- Firebase Console でプロジェクトを作成し、以下を有効化する:
  - Firestore Database（本番モード）
  - Authentication（メール/パスワード + 匿名認証を有効化）
  - App Hosting
- Webアプリを登録して SDK Config を取得しておく

### 2-3. 環境変数
Firebase SDK Config の値を `.env.local`（gitignore済み）に書く。
後述の `.env.example` のフォーマットに従うこと。

---

## 3. 認証方式（重要・UIと一致させること）

現在の UI は以下の3種類の入り口がある：

| UI上の名前 | Firebase実装 | 説明 |
|---|---|---|
| ゲスト（体験） | `signInAnonymously()` | ブラウザを閉じると消えるセッション |
| 新規登録 | `createUserWithEmailAndPassword()` | メール = `{入力した名前}@mahjong-bu.internal` |
| ログイン | `signInWithEmailAndPassword()` | メール = `{入力した名前}@mahjong-bu.internal` |

**ユーザーにはメールアドレスを見せない。** 名前（ユーザー名）だけ入力させる。
Firebase Auth の Email には `{name}@mahjong-bu.internal` を使う。

---

## 4. Firestoreスキーマ

### コレクション構造

```
users/{userId}
  displayName: string
  photoURL: string | null
  email: string
  createdAt: Timestamp
  groupIds: string[]           // 所属グループID一覧（高速逆引き用）

groups/{groupId}
  name: string
  ownerId: string
  inviteCode: string           // 6〜8桁の招待コード
  defaultRuleId: string
  tipEnabled: boolean
  memberCount: number
  createdAt: Timestamp
  updatedAt: Timestamp

groups/{groupId}/members/{memberId}
  // memberId は userId と一致（アカウント連携済み）または自動生成ID（ゲスト）
  displayName: string
  userId: string | null        // null = ゲストメンバー（未連携）
  role: 'owner' | 'member'
  joinedAt: Timestamp
  isActive: boolean            // 退会したら false（履歴は残す）

groups/{groupId}/rules/{ruleId}
  name: string                 // 例: "東風 テンイチ ワンツー"
  playerCount: 3 | 4
  startingPoints: number       // 配給原点 (例 25000)
  returnPoints: number         // 返し点 (例 30000)
  uma: number[]                // 順位別ウマ [20,10,-10,-20]
  rate: number                 // レート係数（最終ポイント1あたりの円。例 50）
  tipUnit: number              // チップ1枚あたりの金額（円）。チップ無効なら0
  tipBasePoints: number        // チップ基準枚数（配り枚数）
  rankTieRule: 'seat' | 'inputOrder'
  createdAt: Timestamp

groups/{groupId}/sessions/{sessionId}
  name: string | null          // 例: "5/25 ○○荘"
  location: string | null
  date: Timestamp
  ruleId: string
  participantMemberIds: string[]
  gameCount: number
  createdBy: string
  createdAt: Timestamp

groups/{groupId}/games/{gameId}
  sessionId: string
  ruleId: string
  ruleSnapshot: {              // ★ルール変更後も過去の計算を再現するため保存
    playerCount: number
    startingPoints: number
    returnPoints: number
    uma: number[]
    rate: number
    tipUnit: number
    tipBasePoints: number
  }
  playedAt: Timestamp
  seq: number                  // セッション内の何半荘目か
  results: Array<{
    memberId: string
    displayName: string        // スナップショット
    seat: 'east'|'south'|'west'|'north' | null
    rawScore: number
    rank: 1|2|3|4
    point: number              // 最終ポイント（ウマ/オカ込み）
    tipCount: number
    tipAmount: number
    money: number              // point×rate + tipAmount
    isBust: boolean
  }>
  createdBy: string
  createdAt: Timestamp

groups/{groupId}/stats/{memberId}    // 派生集計（任意・パフォーマンス用）
  games: number
  totalPoint: number
  totalMoney: number
  avgRank: number
  rankCounts: { '1': number, '2': number, '3': number, '4': number }
  bustCount: number
  updatedAt: Timestamp

inviteCodes/{code}             // ルートに置きグローバルで一意検索
  groupId: string
  active: boolean
  createdAt: Timestamp
```

---

## 5. 実装タスク（この順番で実行すること）

---

### TASK-01: Firebase SDK のインストールと初期化

**インストール:**
```bash
cd /Users/koyakimura/projects/saikyo-dev-team/projects/mahjong
pnpm add firebase
```

**`.env.example` を新規作成:**
```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

**`lib/firebase.ts` を新規作成:**

```typescript
import { initializeApp, getApps, FirebaseApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]
export const auth = getAuth(app)
export const db = getFirestore(app)

// オフラインキャッシュ有効化（雀荘地下での入力を想定）
if (typeof window !== 'undefined') {
  enableIndexedDbPersistence(db).catch(() => {
    // 複数タブでは無効になる場合がある（許容）
  })
}
```

---

### TASK-02: 型定義の更新

**`lib/auth/types.ts` を以下に置き換える:**

```typescript
import type { User as FirebaseUser } from 'firebase/auth'

/** アプリ内で使う認証ユーザー型 */
export type AppUser = {
  uid: string
  displayName: string
  isAnonymous: boolean          // true = ゲスト
  firebaseUser: FirebaseUser
}

/** バリデーションエラー */
export type FieldErrors = {
  name?: string
  password?: string
  passwordConfirm?: string
}
```

---

### TASK-03: 認証コンテキストの置き換え

**`components/auth/auth-context.tsx` を以下に置き換える:**

```typescript
'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import type { AppUser } from '@/lib/auth/types'

type AuthContextValue = {
  user: AppUser | null
  isLoading: boolean
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          displayName: firebaseUser.displayName ?? 'ゲスト',
          isAnonymous: firebaseUser.isAnonymous,
          firebaseUser,
        })
      } else {
        setUser(null)
      }
      setIsLoading(false)
    })
    return unsubscribe
  }, [])

  const logout = async () => {
    await signOut(auth)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth は AuthProvider 内で使用してください')
  return ctx
}
```

---

### TASK-04: 認証関数の実装

**`lib/auth/firebase-auth.ts` を新規作成:**

```typescript
import {
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { createUserDocument } from '@/lib/firestore/users'

const DOMAIN = '@mahjong-bu.internal'

/** ゲストとして入室（匿名認証） */
export async function loginAsGuest(displayName: string): Promise<void> {
  const { user } = await signInAnonymously(auth)
  await updateProfile(user, { displayName: displayName || 'ゲスト' })
}

/** 新規登録（Email/Password。メールはユーザーに見せない） */
export async function registerUser(name: string, password: string): Promise<void> {
  const email = `${name}${DOMAIN}`
  const { user } = await createUserWithEmailAndPassword(auth, email, password)
  await updateProfile(user, { displayName: name })
  await createUserDocument(user.uid, { displayName: name, email, photoURL: null })
}

/** ログイン */
export async function loginUser(name: string, password: string): Promise<void> {
  const email = `${name}${DOMAIN}`
  await signInWithEmailAndPassword(auth, email, password)
}
```

---

### TASK-05: Firestore ユーザー操作関数

**`lib/firestore/users.ts` を新規作成:**

```typescript
import { doc, setDoc, getDoc, updateDoc, arrayUnion, Timestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'

export type UserDocument = {
  displayName: string
  photoURL: string | null
  email: string
  createdAt: Timestamp
  groupIds: string[]
}

/** ユーザードキュメントを作成（登録時に呼ぶ） */
export async function createUserDocument(
  uid: string,
  data: { displayName: string; email: string; photoURL: string | null }
): Promise<void> {
  await setDoc(doc(db, 'users', uid), {
    ...data,
    groupIds: [],
    createdAt: Timestamp.now(),
  })
}

/** ユーザードキュメントを取得 */
export async function getUserDocument(uid: string): Promise<UserDocument | null> {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? (snap.data() as UserDocument) : null
}

/** ユーザーのgroupIdsにグループを追加 */
export async function addGroupToUser(uid: string, groupId: string): Promise<void> {
  await updateDoc(doc(db, 'users', uid), { groupIds: arrayUnion(groupId) })
}
```

---

### TASK-06: Firestore グループ操作関数

**`lib/firestore/groups.ts` を新規作成:**

```typescript
import {
  collection, doc, getDoc, getDocs, setDoc, updateDoc, query, where,
  Timestamp, serverTimestamp,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { addGroupToUser } from './users'

/** 招待コードを生成（8桁英数字） */
function generateInviteCode(): string {
  return Math.random().toString(36).slice(2, 10).toUpperCase()
}

/** グループを作成する */
export async function createGroup(params: {
  name: string
  ownerId: string
  tipEnabled: boolean
}): Promise<string> {
  const groupRef = doc(collection(db, 'groups'))
  const groupId = groupRef.id
  const inviteCode = generateInviteCode()

  // グループ本体
  await setDoc(groupRef, {
    name: params.name,
    ownerId: params.ownerId,
    inviteCode,
    defaultRuleId: '',           // ルール作成後に更新する
    tipEnabled: params.tipEnabled,
    memberCount: 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  // 招待コード逆引き
  await setDoc(doc(db, 'inviteCodes', inviteCode), {
    groupId,
    active: true,
    createdAt: serverTimestamp(),
  })

  // 作成者をメンバーに追加
  await setDoc(doc(db, 'groups', groupId, 'members', params.ownerId), {
    displayName: '',             // 呼び出し元で更新すること
    userId: params.ownerId,
    role: 'owner',
    joinedAt: serverTimestamp(),
    isActive: true,
  })

  // ユーザーのgroupIdsに追加
  await addGroupToUser(params.ownerId, groupId)

  return groupId
}

/** 招待コードからグループに参加する */
export async function joinGroupByCode(code: string, uid: string, displayName: string): Promise<string> {
  const codeSnap = await getDoc(doc(db, 'inviteCodes', code.toUpperCase()))
  if (!codeSnap.exists() || !codeSnap.data().active) {
    throw new Error('招待コードが無効です')
  }

  const groupId: string = codeSnap.data().groupId
  const memberRef = doc(db, 'groups', groupId, 'members', uid)
  const existing = await getDoc(memberRef)

  if (!existing.exists()) {
    await setDoc(memberRef, {
      displayName,
      userId: uid,
      role: 'member',
      joinedAt: serverTimestamp(),
      isActive: true,
    })
    await updateDoc(doc(db, 'groups', groupId), {
      memberCount: (await getDoc(doc(db, 'groups', groupId))).data()!.memberCount + 1,
      updatedAt: serverTimestamp(),
    })
    await addGroupToUser(uid, groupId)
  }

  return groupId
}

/** ユーザーの所属グループ一覧を取得 */
export async function getUserGroups(uid: string) {
  const userSnap = await getDoc(doc(db, 'users', uid))
  if (!userSnap.exists()) return []
  const groupIds: string[] = userSnap.data().groupIds ?? []
  const groups = await Promise.all(
    groupIds.map(async (id) => {
      const snap = await getDoc(doc(db, 'groups', id))
      return snap.exists() ? { id, ...snap.data() } : null
    })
  )
  return groups.filter(Boolean)
}

/** グループのメンバー一覧を取得（isActive=true のみ） */
export async function getGroupMembers(groupId: string) {
  const snap = await getDocs(
    query(collection(db, 'groups', groupId, 'members'), where('isActive', '==', true))
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/** グループのルール一覧を取得 */
export async function getGroupRules(groupId: string) {
  const snap = await getDocs(collection(db, 'groups', groupId, 'rules'))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}
```

---

### TASK-07: Firestore 対局操作関数

**`lib/firestore/games.ts` を新規作成:**

```typescript
import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDocs,
  query, orderBy, limit, where, Timestamp, serverTimestamp, getDoc,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

/** セッションを作成する */
export async function createSession(groupId: string, params: {
  name: string | null
  location: string | null
  ruleId: string
  participantMemberIds: string[]
  createdBy: string
}): Promise<string> {
  const ref = await addDoc(collection(db, 'groups', groupId, 'sessions'), {
    ...params,
    date: Timestamp.now(),
    gameCount: 0,
    createdAt: serverTimestamp(),
  })
  return ref.id
}

/** 対局を保存する */
export async function saveGame(groupId: string, sessionId: string, gameData: {
  ruleId: string
  ruleSnapshot: object
  seq: number
  results: object[]
  createdBy: string
}): Promise<string> {
  // 対局を保存
  const ref = await addDoc(collection(db, 'groups', groupId, 'games'), {
    sessionId,
    ...gameData,
    playedAt: Timestamp.now(),
    createdAt: serverTimestamp(),
  })

  // セッションのgameCountを更新
  const sessionRef = doc(db, 'groups', groupId, 'sessions', sessionId)
  const sessionSnap = await getDoc(sessionRef)
  if (sessionSnap.exists()) {
    await updateDoc(sessionRef, { gameCount: (sessionSnap.data().gameCount ?? 0) + 1 })
  }

  return ref.id
}

/** グループの対局履歴を取得（新着順・最大100件） */
export async function getGroupGames(groupId: string, limitCount = 100) {
  const snap = await getDocs(
    query(
      collection(db, 'groups', groupId, 'games'),
      orderBy('playedAt', 'desc'),
      limit(limitCount)
    )
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/** 対局を削除する（owner または createdBy のみ） */
export async function deleteGame(groupId: string, gameId: string, requesterId: string, ownerId: string): Promise<void> {
  const snap = await getDoc(doc(db, 'groups', groupId, 'games', gameId))
  if (!snap.exists()) throw new Error('対局が存在しません')
  const data = snap.data()
  if (data.createdBy !== requesterId && ownerId !== requesterId) {
    throw new Error('削除権限がありません')
  }
  await deleteDoc(doc(db, 'groups', groupId, 'games', gameId))
}
```

---

### TASK-08: Firestoreセキュリティルール

**`firestore.rules` をプロジェクトルート（`projects/mahjong/`）に新規作成:**

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // ヘルパー関数: そのグループのメンバーか判定
    function isMember(groupId) {
      return request.auth != null &&
        exists(/databases/$(database)/documents/groups/$(groupId)/members/$(request.auth.uid));
    }

    // ヘルパー関数: そのグループのオーナーか判定
    function isOwner(groupId) {
      return request.auth != null &&
        get(/databases/$(database)/documents/groups/$(groupId)).data.ownerId == request.auth.uid;
    }

    // ============================================================
    // users コレクション
    // ============================================================
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow create: if request.auth != null && request.auth.uid == userId;
      allow update: if request.auth != null && request.auth.uid == userId;
      allow delete: if false;
    }

    // ============================================================
    // inviteCodes コレクション（参加フロー用）
    // ============================================================
    match /inviteCodes/{code} {
      allow read: if request.auth != null;   // 認証済みなら読める（参加フロー）
      allow write: if false;                  // 書き込みはサーバー側のみ
    }

    // ============================================================
    // groups コレクション
    // ============================================================
    match /groups/{groupId} {
      allow read: if isMember(groupId);
      allow create: if request.auth != null;
      allow update: if isOwner(groupId);
      allow delete: if false;

      // メンバー
      match /members/{memberId} {
        allow read: if isMember(groupId);
        allow create: if request.auth != null; // 参加フローで自分を追加
        allow update: if isOwner(groupId) ||
                        (request.auth != null && request.auth.uid == memberId);
        allow delete: if false; // 論理削除のみ（isActive: false）
      }

      // ルール
      match /rules/{ruleId} {
        allow read: if isMember(groupId);
        allow write: if isOwner(groupId);
      }

      // セッション
      match /sessions/{sessionId} {
        allow read: if isMember(groupId);
        allow create: if isMember(groupId);
        allow update: if isMember(groupId);
        allow delete: if isOwner(groupId);
      }

      // 対局
      match /games/{gameId} {
        allow read: if isMember(groupId);
        allow create: if isMember(groupId);
        allow update: if isMember(groupId);
        // 削除はオーナーまたは入力者のみ
        allow delete: if isOwner(groupId) ||
                        (request.auth != null &&
                          resource.data.createdBy == request.auth.uid);
      }

      // 集計（派生集計）
      match /stats/{memberId} {
        allow read: if isMember(groupId);
        allow write: if isMember(groupId); // クライアント集計で書き込む
      }
    }
  }
}
```

---

### TASK-09: Firebase App Hosting 設定

**`firebase.json` を新規作成（`projects/mahjong/` ルート）:**

```json
{
  "hosting": {
    "source": ".",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "frameworksBackend": {
      "region": "asia-northeast1"
    }
  }
}
```

**`apphosting.yaml` を新規作成（`projects/mahjong/` ルート）:**

```yaml
runConfig:
  runtime: nodejs22
  concurrency: 80
  cpu: 1
  memoryMiB: 512
  minInstances: 0
  maxInstances: 10

env:
  - variable: NEXT_PUBLIC_FIREBASE_API_KEY
    secret: NEXT_PUBLIC_FIREBASE_API_KEY
  - variable: NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
    secret: NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
  - variable: NEXT_PUBLIC_FIREBASE_PROJECT_ID
    secret: NEXT_PUBLIC_FIREBASE_PROJECT_ID
  - variable: NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
    secret: NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
  - variable: NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
    secret: NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
  - variable: NEXT_PUBLIC_FIREBASE_APP_ID
    secret: NEXT_PUBLIC_FIREBASE_APP_ID
```

---

### TASK-10: app/page.tsx の認証フローを Firebase に接続

現在の `app/page.tsx` は `lib/auth/storage` のモック関数を使っている。
以下の箇所を Firebase Auth 関数に切り替える：

**変更内容:**

1. `import { getSession, saveGuestSession } from '@/lib/auth/storage'` を削除
2. `import { loginAsGuest, loginUser, registerUser } from '@/lib/auth/firebase-auth'` を追加
3. `import { useAuth } from '@/components/auth/auth-context'` を追加
4. `GuestModal` の送信処理: `saveGuestSession(name)` → `await loginAsGuest(name)`
5. `LoginModal` の送信処理: `loginUser(name, password)` → `await loginUser(name, password)`
6. `RegisterModal` の送信処理: `registerUser(name, password)` → `await registerUser(name, password)`
7. ログイン成功後のリダイレクト: `/g/demo` → `/groups`（グループ選択画面）
8. すでにセッションがある場合の確認: `getSession()` → `useAuth().user`

---

### TASK-11: ウマ/オカ計算は変更不要

`lib/mahjong/calculator.ts` は **完全に変更しないこと**。
テスト済みの純粋関数（Firebase接続と無関係）。

---

### TASK-12: デフォルトルールの初期投入

グループ作成時にデフォルトルールを自動追加する関数を作成する。
`lib/firestore/groups.ts` の `createGroup` 内（またはその直後）で呼ぶ：

```typescript
// lib/firestore/rules.ts（新規作成）
import { collection, addDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'

/** デフォルトルールプリセットを投入する */
export async function seedDefaultRules(groupId: string): Promise<string> {
  const rulesRef = collection(db, 'groups', groupId, 'rules')
  const defaultRule = await addDoc(rulesRef, {
    name: '東風 テンイチ ワンツー',
    playerCount: 4,
    startingPoints: 25000,
    returnPoints: 30000,
    uma: [20, 10, -10, -20],
    rate: 50,
    tipUnit: 0,
    tipBasePoints: 0,
    rankTieRule: 'seat',
    createdAt: serverTimestamp(),
  })
  // グループのdefaultRuleIdを更新
  await updateDoc(doc(db, 'groups', groupId), { defaultRuleId: defaultRule.id })
  return defaultRule.id
}
```

---

## 6. 完了チェックリスト

実装完了後、以下をすべて確認すること：

### 必須（リリースブロッカー）
- [ ] `firebase` パッケージがインストールされている
- [ ] `.env.example` が作成されている（実際の値は入っていないこと）
- [ ] `.env.local` が `.gitignore` に含まれている（確認コマンド: `cat .gitignore | grep env`）
- [ ] `lib/firebase.ts` が作成されている
- [ ] `pnpm build` がエラーなく通る
- [ ] ゲストログインが動作する（Anonymous Authでサインイン確認）
- [ ] 新規登録が動作する
- [ ] ログインが動作する
- [ ] ログアウトが動作する
- [ ] Firestoreにデータが書き込まれる
- [ ] Firestoreのセキュリティルールが `全開放（allow read, write: if true）` になっていないこと（★最重要）
- [ ] `firestore.rules` がデプロイされている

### 推奨
- [ ] `pnpm tsc --noEmit` がエラーなく通る
- [ ] オフラインキャッシュが有効（IndexedDB Persistence）
- [ ] `apphosting.yaml` が作成されている

---

## 7. 変更してはいけないもの（重要）

以下のファイルは **絶対に変更しないこと**：

| ファイル | 理由 |
|---|---|
| `lib/mahjong/calculator.ts` | テスト済みの計算ロジック。触るとゼロサム検証が壊れる |
| `app/globals.css` | デザイントークン。変えるとUI全体が崩れる |
| `components/mahjong/` 以下全て | UIコンポーネント。変えるとデザインが崩れる |
| `components/ui/` 以下全て | shadcn/uiコンポーネント |

---

## 8. エラーが出たときの確認ポイント

| エラー | 確認箇所 |
|---|---|
| `PERMISSION_DENIED` | セキュリティルール。メンバーシップ判定が正しいか確認 |
| `auth/email-already-in-use` | 同名ユーザーが既存。UI側でエラーメッセージを表示する |
| `auth/wrong-password` | ログイン失敗。UI側でエラーメッセージを表示する |
| `auth/user-not-found` | 未登録ユーザー。「新規登録してください」と表示する |
| `FirebaseError: Missing or insufficient permissions` | Firestoreルールを確認。認証状態を確認 |
| enableIndexedDbPersistence の警告 | 複数タブでは動作しない仕様。無視してよい |

---

## 9. 作業完了後の報告事項

以下を報告してください：

1. インストールしたパッケージ一覧（バージョン含む）
2. 新規作成したファイル一覧
3. 修正したファイル一覧と変更内容の要約
4. `pnpm build` の結果
5. 動作確認した項目（チェックリスト形式）
6. セキュリティルールが全開放でないことの確認
7. 未対応の項目があれば理由とともに列挙

---

*このドキュメントに不明点があれば、作業前に確認してください。*
*SPEC の詳細は同ディレクトリの `SPEC.md`、UIデザインは `UI_DESIGN.md` を参照。*
