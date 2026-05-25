"use client";

/**
 * ゲストバッジ
 * 画面右上に表示。タップでメニュー（アカウント登録 / ログアウト）を開く
 */

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { UserCircle2, LogOut, UserPlus } from "lucide-react";
import { useAuth } from "./auth-context";
import { cn } from "@/lib/utils";

export function GuestBadge() {
  const { session, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);

  // ゲストセッションでなければ表示しない
  if (!session || session.type !== "guest") return null;

  const displayName = session.name || "ゲスト";

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const handleRegister = () => {
    logout();
    setOpen(false);
    // ウェルカム画面の新規登録モーダルを開くため、クエリパラメータで意図を伝える
    router.push("/?action=register");
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex items-center gap-1.5 px-2.5 py-1 rounded-full",
          "bg-[rgba(255,255,255,0.08)] border border-[rgba(255,255,255,0.16)]",
          "text-white/70 text-xs font-medium",
          "hover:bg-[rgba(255,255,255,0.13)] transition-colors"
        )}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <UserCircle2 className="w-3.5 h-3.5 text-white/50" />
        <span>{displayName}</span>
        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[rgba(232,161,90,0.15)] text-[#E8A15A] font-semibold ml-0.5">
          ゲスト
        </span>
      </button>

      {open && (
        <>
          {/* オーバーレイ（メニュー外タップで閉じる） */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          {/* メニュー本体 */}
          <div
            className={cn(
              "absolute right-0 top-full mt-2 z-50 w-52",
              "rounded-[12px] bg-[#18243D] border border-white/10",
              "shadow-[0_8px_40px_rgba(0,0,0,0.50)]",
              "overflow-hidden"
            )}
            role="menu"
          >
            {/* アカウント登録の促し */}
            <div className="px-4 py-3 border-b border-white/06">
              <p className="text-white/50 text-xs leading-relaxed">
                データはセッション中のみ保持されます。アカウント登録で記録を保存できます。
              </p>
            </div>

            <button
              onClick={handleRegister}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#E8A15A] font-medium hover:bg-[rgba(232,161,90,0.08)] transition-colors"
              role="menuitem"
            >
              <UserPlus className="w-4 h-4" />
              アカウント登録する
            </button>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/60 hover:text-white hover:bg-white/04 transition-colors border-t border-white/06"
              role="menuitem"
            >
              <LogOut className="w-4 h-4" />
              ログアウト
            </button>
          </div>
        </>
      )}
    </div>
  );
}
