import { initializeApp, getApps, type FirebaseApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import {
  initializeFirestore, getFirestore,
  persistentLocalCache,
} from 'firebase/firestore'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

let app: FirebaseApp
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig)
  // クライアントサイドのみ IndexedDB キャッシュを有効化（シングルタブ・デフォルト設定）
  // → 書き込みがローカルキャッシュに即反映されるため、モバイルの不安定回線でもフリーズしない
  if (typeof window !== 'undefined') {
    initializeFirestore(app, {
      localCache: persistentLocalCache(),
    })
  }
} else {
  app = getApps()[0]
}

export const auth = getAuth(app)
export const db = getFirestore(app)
