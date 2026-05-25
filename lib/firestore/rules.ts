import { collection, addDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'

export async function seedDefaultRules(groupId: string): Promise<string> {
  const rulesRef = collection(db, 'mahjongGroups', groupId, 'rules')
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
  await updateDoc(doc(db, 'mahjongGroups', groupId), { defaultRuleId: defaultRule.id })
  return defaultRule.id
}
