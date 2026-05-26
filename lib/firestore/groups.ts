import {
  collection, doc, getDoc, getDocs, setDoc, updateDoc, query, where,
  serverTimestamp, writeBatch, arrayUnion,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { addGroupToUser } from './users'

function generateInviteCode(): string {
  return Math.random().toString(36).slice(2, 10).toUpperCase()
}

export async function createGroup(params: {
  name: string
  ownerId: string
  ownerDisplayName: string
  tipEnabled: boolean
}): Promise<string> {
  const groupRef = doc(collection(db, 'mahjongGroups'))
  const groupId = groupRef.id
  const inviteCode = generateInviteCode()

  // 4つの書き込みを1回のバッチで送信（ネットワーク往復を1回に削減）
  const batch = writeBatch(db)

  batch.set(groupRef, {
    name: params.name,
    ownerId: params.ownerId,
    inviteCode,
    defaultRuleId: '',
    tipEnabled: params.tipEnabled,
    memberCount: 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  batch.set(doc(db, 'mahjongInviteCodes', inviteCode), {
    groupId,
    active: true,
    createdAt: serverTimestamp(),
  })

  batch.set(doc(db, 'mahjongGroups', groupId, 'members', params.ownerId), {
    displayName: params.ownerDisplayName,
    userId: params.ownerId,
    role: 'owner',
    joinedAt: serverTimestamp(),
    isActive: true,
  })

  // 12秒でタイムアウト → 無限フリーズ防止
  await Promise.race([
    batch.commit(),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(Object.assign(new Error('timeout'), { code: 'deadline-exceeded' })), 12000)
    ),
  ])

  // mahjongUsers の更新はバッチ外で非同期に行う（arrayUnion の互換性問題を回避）
  addGroupToUser(params.ownerId, groupId).catch((err) => {
    console.warn('[createGroup] addGroupToUser 失敗:', err)
  })

  return groupId
}

export async function joinGroupByCode(code: string, uid: string, displayName: string): Promise<string> {
  const codeSnap = await getDoc(doc(db, 'mahjongInviteCodes', code.toUpperCase()))
  if (!codeSnap.exists() || !codeSnap.data().active) {
    throw new Error('招待コードが無効です')
  }

  const groupId: string = codeSnap.data().groupId
  const memberRef = doc(db, 'mahjongGroups', groupId, 'members', uid)
  const existing = await getDoc(memberRef)

  if (!existing.exists()) {
    await setDoc(memberRef, {
      displayName,
      userId: uid,
      role: 'member',
      joinedAt: serverTimestamp(),
      isActive: true,
    })
    const groupSnap = await getDoc(doc(db, 'mahjongGroups', groupId))
    await updateDoc(doc(db, 'mahjongGroups', groupId), {
      memberCount: (groupSnap.data()?.memberCount ?? 0) + 1,
      updatedAt: serverTimestamp(),
    })
    await addGroupToUser(uid, groupId)
  }

  return groupId
}

export async function getUserGroups(uid: string) {
  const userSnap = await getDoc(doc(db, 'mahjongUsers', uid))
  if (!userSnap.exists()) return []
  const groupIds: string[] = userSnap.data().groupIds ?? []
  if (groupIds.length === 0) return []
  // 全グループを並列取得（直列より高速）
  const snaps = await Promise.all(groupIds.map((id) => getDoc(doc(db, 'mahjongGroups', id))))
  return snaps.filter((s) => s.exists()).map((s) => ({ id: s.id, ...s.data() }))
}

export async function getGroupMembers(groupId: string) {
  const snap = await getDocs(
    query(collection(db, 'mahjongGroups', groupId, 'members'), where('isActive', '==', true))
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function getGroupRules(groupId: string) {
  const snap = await getDocs(collection(db, 'mahjongGroups', groupId, 'rules'))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}
