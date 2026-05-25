import {
  collection, doc, getDoc, getDocs, setDoc, updateDoc, query, where,
  serverTimestamp,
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

  await setDoc(groupRef, {
    name: params.name,
    ownerId: params.ownerId,
    inviteCode,
    defaultRuleId: '',
    tipEnabled: params.tipEnabled,
    memberCount: 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  await setDoc(doc(db, 'mahjongInviteCodes', inviteCode), {
    groupId,
    active: true,
    createdAt: serverTimestamp(),
  })

  await setDoc(doc(db, 'mahjongGroups', groupId, 'members', params.ownerId), {
    displayName: params.ownerDisplayName,
    userId: params.ownerId,
    role: 'owner',
    joinedAt: serverTimestamp(),
    isActive: true,
  })

  await addGroupToUser(params.ownerId, groupId)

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
