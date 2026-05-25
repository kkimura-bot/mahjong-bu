/**
 * 認証モジュール 型定義
 *
 * TODO(BACK): Firebase Auth での実装方針
 * - ゲスト → Firebase Anonymous Auth
 * - 名前+PW登録 → username@mahjong-bu.internal の形式でFirebase Auth Email/Passwordに登録
 *   （ユーザーにはメールアドレスを意識させない）
 * - 名前変更 → Firebase Auth の displayName 更新 + Firestore users/{uid}.displayName 更新
 */

/** ゲストセッション（sessionStorage に保存） */
export type GuestSession = {
  type: "guest";
  name: string; // 空文字 = 「ゲスト」として扱う
};

/** 登録済みユーザーセッション（localStorage に保存） */
export type UserSession = {
  type: "user";
  name: string;
};

/** 認証セッション共用型 */
export type AuthSession = GuestSession | UserSession;

/** localStorage に保存する登録ユーザーデータ（モック用） */
export type StoredUser = {
  name: string;
  /** TODO(BACK): モックなのでハッシュなし。本番はFirebase Authで管理する */
  password: string;
  createdAt: string; // ISO8601
};

/** バリデーションエラー */
export type FieldErrors = {
  name?: string;
  password?: string;
  passwordConfirm?: string;
};
