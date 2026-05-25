"use client";

/**
 * 認証状態の localStorage / sessionStorage 操作ユーティリティ
 *
 * TODO(BACK): Firebase Auth 実装時にこのファイルごと置き換える
 */

import type { AuthSession, StoredUser } from "./types";

// ストレージキー定数
const SESSION_KEY = "mahjong_bu_session";
const USERS_KEY = "mahjong_bu_users";

// ============================================================
// セッション管理
// ============================================================

/**
 * 現在のセッションを取得する
 * ゲスト → sessionStorage
 * ユーザー → localStorage
 */
export function getSession(): AuthSession | null {
  if (typeof window === "undefined") return null;

  // まず sessionStorage（ゲスト）を確認
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValidSession(parsed)) return parsed;
    }
  } catch {
    // sessionStorage が使えない環境では無視
  }

  // 次に localStorage（登録ユーザー）を確認
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValidSession(parsed)) return parsed;
    }
  } catch {
    // localStorage が使えない環境では無視
  }

  return null;
}

/** ゲストセッションを保存（sessionStorage） */
export function saveGuestSession(name: string): void {
  const session: AuthSession = { type: "guest", name: name.trim() || "ゲスト" };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

/** ユーザーセッションを保存（localStorage） */
export function saveUserSession(name: string): void {
  const session: AuthSession = { type: "user", name };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

/** セッションをすべてクリア（ログアウト） */
export function clearSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // 無視
  }
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // 無視
  }
}

// ============================================================
// ユーザー管理（モック用）
// ============================================================

/** 登録ユーザー一覧を取得 */
export function getStoredUsers(): Record<string, StoredUser> {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
      return parsed as Record<string, StoredUser>;
    }
  } catch {
    // 無視
  }
  return {};
}

/** ユーザーを登録する。名前が既存の場合は false を返す */
export function registerUser(name: string, password: string): boolean {
  const users = getStoredUsers();
  if (users[name]) return false; // 名前重複

  users[name] = {
    name,
    password, // TODO(BACK): モックなのでハッシュなし
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return true;
}

/**
 * ログイン照合。一致したら true を返す
 * TODO(BACK): Firebase Auth signInWithEmailAndPassword に置き換える
 */
export function loginUser(name: string, password: string): boolean {
  const users = getStoredUsers();
  const user = users[name];
  return !!user && user.password === password;
}

/** 名前を変更する（セッション + ストレージを両方更新） */
export function updateUserName(oldName: string, newName: string): boolean {
  const users = getStoredUsers();
  const user = users[oldName];
  if (!user) return false;
  if (users[newName] && oldName !== newName) return false; // 新名前が既存

  // ストレージ更新
  const updatedUser: StoredUser = { ...user, name: newName };
  delete users[oldName];
  users[newName] = updatedUser;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  // セッション更新
  saveUserSession(newName);
  return true;
}

// ============================================================
// 型ガード
// ============================================================

function isValidSession(value: unknown): value is AuthSession {
  if (typeof value !== "object" || value === null) return false;
  const obj = value as Record<string, unknown>;
  if (obj.type !== "guest" && obj.type !== "user") return false;
  if (typeof obj.name !== "string") return false;
  return true;
}
