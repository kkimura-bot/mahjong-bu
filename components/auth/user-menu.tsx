"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Settings, LogOut, Pencil } from "lucide-react";
import { updateProfile } from "firebase/auth";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "./auth-context";
import { validateName } from "@/lib/auth/validation";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { doc, updateDoc, getDoc, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase";

export function UserMenu() {
  const { user, logout, refreshUser } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [nameError, setNameError] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  if (!user || user.isAnonymous) return null;

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    router.push("/");
  };

  const handleOpenRename = () => {
    setNewName(user.displayName);
    setNameError(undefined);
    setMenuOpen(false);
    setRenameOpen(true);
  };

  const handleRename = async () => {
    const trimmed = newName.trim();
    const err = validateName(trimmed);
    if (err) {
      setNameError(err);
      return;
    }

    setIsSubmitting(true);
    try {
      await updateProfile(user.firebaseUser, { displayName: trimmed });

      // mahjongUsers と所属グループ全メンバードキュメントを一括更新
      const batch = writeBatch(db)
      batch.update(doc(db, 'mahjongUsers', user.uid), { displayName: trimmed })
      const userSnap = await getDoc(doc(db, 'mahjongUsers', user.uid))
      const groupIds: string[] = userSnap.data()?.groupIds ?? []
      for (const groupId of groupIds) {
        batch.update(doc(db, 'mahjongGroups', groupId, 'members', user.uid), { displayName: trimmed })
      }
      await batch.commit()

      refreshUser();
      setRenameOpen(false);
      toast.success(`名前を「${trimmed}」に変更しました`);
    } catch {
      setNameError("名前の変更に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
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
              <div className="px-4 py-3 border-b border-white/06">
                <p className="text-white/40 text-[10px] uppercase tracking-wide mb-0.5">ログイン中</p>
                <p className="text-white text-sm font-semibold truncate">{user.displayName}</p>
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
