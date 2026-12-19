"use client";

import React, { useState } from "react";
import { Compass, Eye, EyeOff, KeyRound, Loader2, Lock, ShieldCheck, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AuthScreen() {
  const {
    needsBootstrap,
    allowSelfRegistration,
    authBusy,
    bootstrapAdmin,
    login,
    register,
  } = useAuth();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeMode = needsBootstrap ? "bootstrap" : mode;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg("لطفاً ایمیل و گذرواژه را تکمیل کنید.");
      return;
    }
    if (activeMode === "bootstrap" || activeMode === "register") {
      if (password.length < 10) {
        setErrorMsg("گذرواژه باید حداقل ۱۰ کاراکتر باشد.");
        return;
      }
      if (password.length > 128) {
        setErrorMsg("گذرواژه نباید بیش از ۱۲۸ کاراکتر باشد.");
        return;
      }
      const classes = [
        /[a-z]/.test(password),
        /[A-Z]/.test(password),
        /\d/.test(password),
        /[^a-zA-Z0-9]/.test(password),
      ].filter(Boolean).length;
      if (classes < 3) {
        setErrorMsg("گذرواژه باید دست‌کم ۳ گروه از حروف کوچک، حروف بزرگ، اعداد و علائم باشد.");
        return;
      }
    }

    try {
      if (activeMode === "bootstrap") {
        await bootstrapAdmin(trimmedEmail, displayName.trim() || "مدیر سامانه", password);
        toast.success("حساب مدیر اولیه سامانه با موفقیت ایجاد شد.");
      } else if (activeMode === "register") {
        await register(trimmedEmail, displayName.trim() || trimmedEmail.split("@")[0], password);
        toast.success("حساب کاربری جدید ایجاد و فعال شد.");
      } else {
        await login(trimmedEmail, password);
        toast.success("خوش آمدید! نشست امن شما برقرار شد.");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "خطا در احراز هویت.";
      setErrorMsg(msg);
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-dvh bg-background text-foreground flex items-center justify-center px-4 py-8"
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-foreground">
              لنز (Lenz Research)
            </h1>
            <p className="text-xs text-muted-foreground">
              میز پژوهش محرمانه و هوشمند اسناد — احراز هویت بومی آفلاین
            </p>
          </div>
        </div>

        {needsBootstrap ? (
          <div className="rounded-xl border border-primary/25 bg-primary/5 p-3.5 text-xs leading-relaxed text-foreground">
            <div className="flex items-center gap-2 font-semibold text-primary mb-1">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>راه‌اندازی اولیه سامانه (ساخت مدیر ارشد)</span>
            </div>
            <p className="text-muted-foreground">
              هنوز هیچ کاربری در پایگاه داده ثبت نشده است. نخستین حساب ایجادشده به‌عنوان مدیر ارشد سامانه ثبت می‌شود.
            </p>
          </div>
        ) : (
          allowSelfRegistration && (
            <div className="grid grid-cols-2 rounded-xl border border-border bg-muted/40 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setErrorMsg(null);
                }}
                className={`rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ${
                  mode === "login"
                    ? "bg-card text-foreground shadow-xs border border-border/70"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                ورود به حساب
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setErrorMsg(null);
                }}
                className={`rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ${
                  mode === "register"
                    ? "bg-card text-foreground shadow-xs border border-border/70"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                ایجاد حساب جدید
              </button>
            </div>
          )
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {(activeMode === "bootstrap" || activeMode === "register") && (
            <div className="space-y-1.5">
              <label htmlFor="auth-display-name" className="text-xs font-medium text-foreground">
                نام و نام خانوادگی
              </label>
              <Input
                id="auth-display-name"
                type="text"
                autoComplete="name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={activeMode === "bootstrap" ? "مثلاً: مدیر پژوهش سازمانی" : "نام نمایشی شما"}
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="auth-email" className="text-xs font-medium text-foreground">
              نشانی ایمیل سازمانی
            </label>
            <Input
              id="auth-email"
              type="email"
              dir="ltr"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="researcher@organization.local"
              className="text-left font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="auth-password" className="text-xs font-medium text-foreground">
              گذرواژه
            </label>
            <div className="relative">
              <Input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                dir={password ? "ltr" : "rtl"}
                autoComplete={activeMode === "login" ? "current-password" : "new-password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="گذرواژه امن را وارد کنید"
                className={
                  password
                    ? "text-left font-mono text-xs pl-10"
                    : "text-right text-xs pl-10"
                }
              />
              <button
                type="button"
                aria-label={showPassword ? "مخفی کردن گذرواژه" : "نمایش گذرواژه"}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {(activeMode === "bootstrap" || activeMode === "register") && (
              <p className="text-[11px] text-muted-foreground">
                حداقل ۱۰ کاراکتر شامل حداقل ۳ گروه از حروف کوچک، بزرگ، اعداد و علائم.
              </p>
            )}
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {errorMsg}
            </div>
          )}

          <Button type="submit" disabled={authBusy} className="w-full gap-2">
            {authBusy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : activeMode === "bootstrap" ? (
              <ShieldCheck className="h-4 w-4" />
            ) : activeMode === "register" ? (
              <UserPlus className="h-4 w-4" />
            ) : (
              <KeyRound className="h-4 w-4" />
            )}
            <span>
              {activeMode === "bootstrap"
                ? "ایجاد مدیر ارشد و ورود به سامانه"
                : activeMode === "register"
                  ? "ثبت‌نام و ورود"
                  : "ورود امن"}
            </span>
          </Button>
        </form>

        <div className="pt-3 border-t border-border flex items-center gap-2 text-[11px] text-muted-foreground">
          <Lock className="h-3.5 w-3.5 shrink-0 text-primary" />
          <span>
            تمام داده‌ها و نشست‌ها به‌صورت بومی روی سرور سازمان نگهداری می‌شوند و هیچ وابستگی ابری خارجی وجود ندارد.
          </span>
        </div>
      </div>
    </div>
  );
}
