"use client";

/**
 * 認証状態グローバル管理
 * TODO(BACK): Firebase Auth の onAuthStateChanged に置き換える
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { AuthSession } from "@/lib/auth/types";
import { getSession, clearSession } from "@/lib/auth/storage";

type AuthContextValue = {
  session: AuthSession | null;
  /** セッションを再読み込みする（ログイン・登録後に呼ぶ） */
  refresh: () => void;
  /** ログアウト */
  logout: () => void;
  /** ローディング中か（hydration前） */
  isLoading: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(() => {
    setSession(getSession());
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  // クライアントサイドでセッションを初期化（hydration後）
  useEffect(() => {
    setSession(getSession());
    setIsLoading(false);
  }, []);

  return (
    <AuthContext.Provider value={{ session, refresh, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

/** 認証セッションを取得する hook */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth は AuthProvider 内で使用してください");
  }
  return ctx;
}
