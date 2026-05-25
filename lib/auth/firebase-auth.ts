import {
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { createMahjongUserDocument, upsertMahjongUserProfile } from '@/lib/firestore/users'

const DOMAIN = '@mahjong-bu.internal'

/** ゲストとして入室（匿名認証） */
export async function loginAsGuest(displayName: string): Promise<void> {
  const { user } = await signInAnonymously(auth)
  const name = displayName.trim() || 'ゲスト'
  await updateProfile(user, { displayName: name })
  // groupIds を上書きしない upsert でプロフィールだけ記録
  await upsertMahjongUserProfile(user.uid, { displayName: name, email: '', photoURL: null })
}

/** 新規登録 */
export async function registerUser(name: string, password: string): Promise<void> {
  const email = `${name}${DOMAIN}`
  const { user } = await createUserWithEmailAndPassword(auth, email, password)
  await updateProfile(user, { displayName: name })
  await createMahjongUserDocument(user.uid, { displayName: name, email, photoURL: null })
}

/** ログイン */
export async function loginUser(name: string, password: string): Promise<void> {
  const email = `${name}${DOMAIN}`
  await signInWithEmailAndPassword(auth, email, password)
}
