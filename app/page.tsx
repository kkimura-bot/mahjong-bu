"use client";

/**
 * ウェルカム画面 — 麻雀部のエントリーポイント
 * ゲスト / ログイン / 新規登録 の3択を提示する
 *
 * TODO(BACK): Firebase Auth 実装後はセッション確認して /g/demo へリダイレクト
 */

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MahjongTileIcon } from "@/components/mahjong/mahjong-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { validateRegisterForm } from "@/lib/auth/validation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { loginAsGuest, loginUser as firebaseLoginUser, registerUser as firebaseRegisterUser } from "@/lib/auth/firebase-auth";
import { useAuth } from "@/components/auth/auth-context";

type WelcomeModal = "guest" | "login" | "register" | null;

/** useSearchParams を使うコンポーネントは Suspense で囲む必要がある */
function WelcomeInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [modal, setModal] = useState<WelcomeModal>(null);

  const { user, isLoading } = useAuth();

  // すでにログイン済みなら /groups へリダイレクト
  useEffect(() => {
    if (isLoading) return;
    if (user) {
      router.replace("/groups");
      return;
    }
    const action = searchParams.get("action");
    if (action === "register") {
      setModal("register");
    } else if (action === "login") {
      setModal("login");
    }
  }, [user, isLoading, router, searchParams]);

  return (
    <div className="min-h-screen bg-[#0D1529] flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* 背景装飾：牌パターン */}
      <TileBackgroundPattern />

      {/* ロゴエリア */}
      <div className="relative z-10 flex flex-col items-center gap-5 mb-12">
        <MahjongTileIcon size="lg" className="w-20 h-28 rounded-[8px]" />
        <div className="text-center">
          <h1
            className="text-4xl font-bold text-white tracking-wide"
            style={{ textShadow: "0 0 24px rgba(232,161,90,0.45)" }}
          >
            麻雀部
          </h1>
          <p className="text-white/45 text-sm mt-2 tracking-wider">
            仲間内の成績を、かっこよく。
          </p>
        </div>
      </div>

      {/* 3択ボタン */}
      <div className="relative z-10 w-full max-w-sm flex flex-col gap-3">
        {/* ゲストで始める（最も目立つ） */}
        <Button
          size="lg"
          onClick={() => setModal("guest")}
          className="w-full"
        >
          <span className="text-lg">🀄</span>
          ゲストで始める
        </Button>

        {/* ログイン */}
        <Button
          variant="secondary"
          size="lg"
          onClick={() => setModal("login")}
          className="w-full"
        >
          ログイン
        </Button>

        {/* 新規登録 */}
        <Button
          variant="ghost"
          size="lg"
          onClick={() => setModal("register")}
          className="w-full text-white/70"
        >
          新規登録
        </Button>
      </div>

      {/* ゲスト名前入力モーダル */}
      <GuestModal
        open={modal === "guest"}
        onClose={() => setModal(null)}
      />

      {/* ログインモーダル */}
      <LoginModal
        open={modal === "login"}
        onClose={() => setModal(null)}
        onSwitchRegister={() => setModal("register")}
      />

      {/* 新規登録モーダル */}
      <RegisterModal
        open={modal === "register"}
        onClose={() => setModal(null)}
        onSwitchLogin={() => setModal("login")}
      />
    </div>
  );
}

/** Suspense 境界でラップして useSearchParams を安全に使う */
export default function WelcomePage() {
  return (
    <Suspense fallback={null}>
      <WelcomeInner />
    </Suspense>
  );
}

// ============================================================
// 背景パターン
// ============================================================

function TileBackgroundPattern() {
  const tiles = ["🀇", "🀙", "🀐", "🀀", "🀄", "🀁", "🀅", "🀈", "🀚", "🀑", "🀂"];
  return (
    <div
      className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      {tiles.map((tile, i) => {
        const top = (i * 8.5 + 5) % 90;
        const left = (i * 9.3 + 4) % 90;
        const rotate = (i * 37) % 60 - 30;
        const opacity = 0.04 + (i % 3) * 0.02;
        return (
          <span
            key={i}
            className="absolute text-4xl"
            style={{
              top: `${top}%`,
              left: `${left}%`,
              transform: `rotate(${rotate}deg)`,
              opacity,
            }}
          >
            {tile}
          </span>
        );
      })}
    </div>
  );
}

// ============================================================
// ゲストモーダル
// ============================================================

function GuestModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const router = useRouter();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStart = async () => {
    setIsSubmitting(true);
    try {
      await loginAsGuest(name);
      onClose();
      router.push("/groups");
    } catch {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setName("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>ゲストで始める</DialogTitle>
          <DialogDescription>
            表示名を入力してください（任意）。空欄のまま始めることもできます。
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-5">
          <div>
            <label className="text-white/60 text-xs mb-1.5 block" htmlFor="guest-name">
              あなたの名前（任意）
            </label>
            <Input
              id="guest-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例: 航也（空白でもOK）"
              maxLength={20}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") handleStart();
              }}
            />
          </div>

          {/* ゲストの制限説明 */}
          <div className="rounded-[10px] bg-[rgba(255,255,255,0.04)] border border-white/06 px-4 py-3">
            <p className="text-white/50 text-xs leading-relaxed">
              ゲストモードではデータはブラウザセッション中のみ保持されます。
              ブラウザを閉じるとデータは消えます。
            </p>
          </div>

          <Button onClick={handleStart} disabled={isSubmitting} size="lg" className="w-full">
            始める
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================
// ログインモーダル
// ============================================================

function LoginModal({
  open,
  onClose,
  onSwitchRegister,
}: {
  open: boolean;
  onClose: () => void;
  onSwitchRegister: () => void;
}) {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ name?: string; password?: string; general?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  // モーダルを閉じる際にフォームリセット
  const handleClose = () => {
    setName("");
    setPassword("");
    setErrors({});
    onClose();
  };

  const handleLogin = () => {
    // バリデーション
    const newErrors: typeof errors = {};
    if (!name.trim()) newErrors.name = "名前を入力してください";
    if (!password) newErrors.password = "パスワードを入力してください";
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    firebaseLoginUser(name.trim(), password)
      .then(() => {
        handleClose();
        router.push("/groups");
      })
      .catch((err: { code?: string }) => {
        setIsSubmitting(false);
        if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
          setErrors({ general: "名前またはパスワードが正しくありません" });
        } else {
          setErrors({ general: "ログインに失敗しました。もう一度お試しください" });
        }
      });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>ログイン</DialogTitle>
          <DialogDescription>
            登録した名前とパスワードでログインします。
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          {/* 全体エラー */}
          {errors.general && (
            <div className="rounded-[8px] bg-[rgba(239,68,68,0.10)] border border-[rgba(239,68,68,0.25)] px-4 py-3">
              <p className="text-[#EF4444] text-sm">{errors.general}</p>
            </div>
          )}

          <div>
            <label className="text-white/60 text-xs mb-1.5 block" htmlFor="login-name">
              表示名
            </label>
            <Input
              id="login-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name || errors.general) setErrors({});
              }}
              placeholder="登録時の名前"
              autoFocus
            />
            {errors.name && (
              <p className="text-[#EF4444] text-xs mt-1.5">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="text-white/60 text-xs mb-1.5 block" htmlFor="login-password">
              パスワード
            </label>
            <Input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password || errors.general) setErrors({});
              }}
              placeholder="8文字以上"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleLogin();
              }}
            />
            {errors.password && (
              <p className="text-[#EF4444] text-xs mt-1.5">{errors.password}</p>
            )}
          </div>

          <Button
            onClick={handleLogin}
            disabled={isSubmitting}
            size="lg"
            className="w-full"
          >
            ログイン
          </Button>

          <div className="text-center">
            <button
              onClick={() => {
                handleClose();
                onSwitchRegister();
              }}
              className="text-[#E8A15A] text-sm hover:underline"
            >
              アカウントをお持ちでない方は新規登録
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================
// 新規登録モーダル
// ============================================================

function RegisterModal({
  open,
  onClose,
  onSwitchLogin,
}: {
  open: boolean;
  onClose: () => void;
  onSwitchLogin: () => void;
}) {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [errors, setErrors] = useState<{
    name?: string;
    password?: string;
    passwordConfirm?: string;
    general?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleClose = () => {
    setName("");
    setPassword("");
    setPasswordConfirm("");
    setErrors({});
    onClose();
  };

  const handleRegister = () => {
    // バリデーション
    const fieldErrors = validateRegisterForm(name, password, passwordConfirm);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);
    firebaseRegisterUser(name.trim(), password)
      .then(() => {
        handleClose();
        router.push("/groups");
      })
      .catch((err: { code?: string }) => {
        setIsSubmitting(false);
        if (err.code === 'auth/email-already-in-use') {
          setErrors({ name: "その名前はすでに使われています" });
        } else {
          setErrors({ general: "登録に失敗しました。もう一度お試しください" });
        }
      });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>新規登録</DialogTitle>
          <DialogDescription>
            表示名とパスワードを設定してアカウントを作成します。
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          {errors.general && (
            <div className="rounded-[8px] bg-[rgba(239,68,68,0.10)] border border-[rgba(239,68,68,0.25)] px-4 py-3">
              <p className="text-[#EF4444] text-sm">{errors.general}</p>
            </div>
          )}

          <div>
            <label className="text-white/60 text-xs mb-1.5 block" htmlFor="reg-name">
              表示名 <span className="text-[#E8A15A]">*</span>
            </label>
            <Input
              id="reg-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="2〜20文字"
              maxLength={20}
              autoFocus
            />
            {errors.name && (
              <p className="text-[#EF4444] text-xs mt-1.5">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="text-white/60 text-xs mb-1.5 block" htmlFor="reg-password">
              パスワード <span className="text-[#E8A15A]">*</span>
            </label>
            <Input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              placeholder="8文字以上"
            />
            {errors.password && (
              <p className="text-[#EF4444] text-xs mt-1.5">{errors.password}</p>
            )}
          </div>

          <div>
            <label className="text-white/60 text-xs mb-1.5 block" htmlFor="reg-password-confirm">
              パスワード確認 <span className="text-[#E8A15A]">*</span>
            </label>
            <Input
              id="reg-password-confirm"
              type="password"
              value={passwordConfirm}
              onChange={(e) => {
                setPasswordConfirm(e.target.value);
                if (errors.passwordConfirm) setErrors((prev) => ({ ...prev, passwordConfirm: undefined }));
              }}
              placeholder="もう一度入力"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleRegister();
              }}
            />
            {errors.passwordConfirm && (
              <p className="text-[#EF4444] text-xs mt-1.5">{errors.passwordConfirm}</p>
            )}
          </div>

          <Button
            onClick={handleRegister}
            disabled={isSubmitting}
            size="lg"
            className="w-full"
          >
            アカウントを作成する
          </Button>

          <div className="text-center">
            <button
              onClick={() => {
                handleClose();
                onSwitchLogin();
              }}
              className="text-[#E8A15A] text-sm hover:underline"
            >
              すでにアカウントをお持ちの方はログイン
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
