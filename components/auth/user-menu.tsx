"use client";

/**
 * ログイン済みユーザーのヘッダーメニュー
 * 名前変更 / ログアウト を提供する
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Settings, LogOut, Pencil } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "./auth-context";
import { updateUserName } from "@/lib/auth/storage";
import { validateName } from "@/lib/auth/validation";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function UserMenu() {
  const { session, refresh, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [nameError, setNameError] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  // ユーザーセッションでなければ表示しない
  if (!session || session.type !== "user") return null;

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    router.push("/");
  };

  const handleOpenRename = () => {
    setNewName(session.name);
    setNameError(undefined);
    setMenuOpen(false);
    setRenameOpen(true);
  };

  const handleRename = () => {
    const trimmed = newName.trim();
    const err = validateName(trimmed);
    if (err) {
      setNameError(err);
      return;
    }

    setIsSubmitting(true);
    const ok = updateUserName(session.name, trimmed);
    setIsSubmitting(false);

    if (!ok) {
      setNameError("その名前はすでに使われています");
      return;
    }

    refresh();
    setRenameOpen(false);
    toast.success(`名前を「${trimmed}」に変更しました`);
  };

  return (
    <>
      <div className="relative">
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="p-2 -mr-2 text-white/40 hover:text-white/70 transition-colors"
          aria-label="設定メニューを開く"
          aria-expanded={menuOpen}
          aria-haspopup="true"
        >
          <Settings className="w-5 h-5" />
        </button>

        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
            />
            <div
              className={cn(
                "absolute right-0 top-full mt-2 z-50 w-52",
                "rounded-[12px] bg-[#18243D] border border-white/10",
                "shadow-[0_8px_40px_rgba(0,0,0,0.50)]",
                "overflow-hidden"
              )}
              role="menu"
            >
              {/* ユーザー情報 */}
              <div className="px-4 py-3 border-b border-white/06">
                <p className="text-white/40 text-[10px] uppercase tracking-wide mb-0.5">ログイン中</p>
                <p className="text-white text-sm font-semibold truncate">{session.name}</p>
              </div>

              <button
                onClick={handleOpenRename}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/80 hover:text-white hover:bg-white/04 transition-colors"
                role="menuitem"
              >
                <Pencil className="w-4 h-4" />
                名前を変更する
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

      {/* 名前変更ダイアログ */}
      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>名前を変更する</DialogTitle>
          </DialogHeader>

          <div className="mt-4 space-y-4">
            <div>
              <label className="text-white/60 text-xs mb-1.5 block" htmlFor="new-name-input">
                新しい表示名
              </label>
              <Input
                id="new-name-input"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  if (nameError) setNameError(undefined);
                }}
                placeholder="2〜20文字"
                maxLength={20}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleRename();
                }}
              />
              {nameError && (
                <p className="text-[#EF4444] text-xs mt-1.5">{nameError}</p>
              )}
            </div>

            <Button
              onClick={handleRename}
              disabled={isSubmitting}
              size="lg"
              className="w-full"
            >
              変更する
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
