/**
 * 認証フォームのバリデーション（純粋関数）
 */

import type { FieldErrors } from "./types";

/** 表示名バリデーション */
export function validateName(name: string): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) return "名前を入力してください";
  if (trimmed.length < 2) return "2文字以上で入力してください";
  if (trimmed.length > 20) return "20文字以内で入力してください";
  return undefined;
}

/** パスワードバリデーション */
export function validatePassword(password: string): string | undefined {
  if (!password) return "パスワードを入力してください";
  if (password.length < 8) return "8文字以上で入力してください";
  return undefined;
}

/** 新規登録フォーム全体バリデーション */
export function validateRegisterForm(
  name: string,
  password: string,
  passwordConfirm: string
): FieldErrors {
  const errors: FieldErrors = {};

  const nameErr = validateName(name);
  if (nameErr) errors.name = nameErr;

  const pwErr = validatePassword(password);
  if (pwErr) errors.password = pwErr;

  if (!passwordConfirm) {
    errors.passwordConfirm = "パスワード確認を入力してください";
  } else if (password !== passwordConfirm) {
    errors.passwordConfirm = "パスワードが一致しません";
  }

  return errors;
}

/** ログインフォーム全体バリデーション */
export function validateLoginForm(
  name: string,
  password: string
): FieldErrors {
  const errors: FieldErrors = {};

  if (!name.trim()) errors.name = "名前を入力してください";
  if (!password) errors.password = "パスワードを入力してください";

  return errors;
}
