import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDocs,
  query, orderBy, limit, Timestamp, serverTimestamp, getDoc,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

export async function createSession(groupId: string, params: {
  name: string | null
  location: string | null
  ruleId: string
  participantMemberIds: string[]
  createdBy: string
}): Promise<string> {
  const ref = await addDoc(collection(db, 'mahjongGroups', groupId, 'sessions'), {
    ...params,
    date: Timestamp.now(),
    gameCount: 0,
    createdAt: serverTimestamp(),
  })
  return ref.id
}

export async function saveGame(groupId: string, sessionId: string, gameData: {
  ruleId: string
  ruleSnapshot: object
  seq: number
  results: object[]
  createdBy: string
}): Promise<string> {
  const ref = await addDoc(collection(db, 'mahjongGroups', groupId, 'games'), {
    sessionId,
    ...gameData,
    playedAt: Timestamp.now(),
    createdAt: serverTimestamp(),
  })

  const sessionRef = doc(db, 'mahjongGroups', groupId, 'sessions', sessionId)
  const sessionSnap = await getDoc(sessionRef)
  if (sessionSnap.exists()) {
    await updateDoc(sessionRef, { gameCount: (sessionSnap.data().gameCount ?? 0) + 1 })
  }

  return ref.id
}

export async function getGroupGames(groupId: string, limitCount = 100) {
  const snap = await getDocs(
    query(
      collection(db, 'mahjongGroups', groupId, 'games'),
      orderBy('playedAt', 'desc'),
      limit(limitCount)
    )
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function deleteGame(groupId: string, gameId: string, requesterId: string, ownerId: string): Promise<void> {
  const snap = await getDoc(doc(db, 'mahjongGroups', groupId, 'games', gameId))
  if (!snap.exists()) throw new Error('対局が存在しません')
  const data = snap.data()
  if (data.createdBy !== requesterId && ownerId !== requesterId) {
    throw new Error('削除権限がありません')
  }
  await deleteDoc(doc(db, 'mahjongGroups', groupId, 'games', gameId))
}
