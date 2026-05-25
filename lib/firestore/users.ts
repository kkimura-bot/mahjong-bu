import { doc, setDoc, getDoc, updateDoc, arrayUnion, Timestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'

export type MahjongUserDocument = {
  displayName: string
  photoURL: string | null
  email: string
  createdAt: Timestamp
  groupIds: string[]
}

// コレクション名: work-quest-9dadb の `users` と衝突しないよう mahjongUsers を使用
const COLLECTION = 'mahjongUsers'

export async function createMahjongUserDocument(
  uid: string,
  data: { displayName: string; email: string; photoURL: string | null }
): Promise<void> {
  await setDoc(doc(db, COLLECTION, uid), {
    ...data,
    groupIds: [],
    createdAt: Timestamp.now(),
  })
}

export async function getMahjongUserDocument(uid: string): Promise<MahjongUserDocument | null> {
  const snap = await getDoc(doc(db, COLLECTION, uid))
  return snap.exists() ? (snap.data() as MahjongUserDocument) : null
}

export async function addGroupToUser(uid: string, groupId: string): Promise<void> {
  // updateDoc はドキュメントが存在しない場合に失敗するため setDoc(merge) を使う
  await setDoc(doc(db, COLLECTION, uid), { groupIds: arrayUnion(groupId) }, { merge: true })
}

/** ゲストログイン時などに displayName だけ upsert する（groupIds は上書きしない） */
export async function upsertMahjongUserProfile(
  uid: string,
  data: { displayName: string; email: string; photoURL: string | null }
): Promise<void> {
  await setDoc(doc(db, COLLECTION, uid), data, { merge: true })
}
