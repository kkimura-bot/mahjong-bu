import type { User as FirebaseUser } from 'firebase/auth'

/** アプリ内で使う認証ユーザー型 */
export type AppUser = {
  uid: string
  displayName: string
  isAnonymous: boolean
  firebaseUser: FirebaseUser
}

/** バリデーションエラー */
export type FieldErrors = {
  name?: string
  password?: string
  passwordConfirm?: string
}
