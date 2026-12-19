"use client";

import React, { useState } from "react";
import { KeyRound, Loader2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface StepUpModalProps {
  open: boolean;
  actionLabel: string;
  onConfirm: (password: string) => Promise<boolean>;
  onCancel: () => void;
}

export function StepUpModal({
  open,
  actionLabel,
  onConfirm,
  onCancel,
}: StepUpModalProps) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const ok = await onConfirm(password);
      if (ok) {
        setPassword("");
      } else {
        setError("گذرواژه واردشده نادرست است.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "تأیید هویت مجدد ناموفق بود.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <DialogContent dir="rtl" className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-primary" />
            <span>تأیید هویت مجدد امنیتی</span>
          </DialogTitle>
          <DialogDescription>
            برای انجام عملیات حساس «{actionLabel}»، لطفاً گذرواژه حساب کاربری خود را مجدداً وارد کنید.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="step-up-password" className="text-xs font-medium text-foreground">
              گذرواژه حساب کاربری
            </label>
            <Input
              id="step-up-password"
              type="password"
              dir="ltr"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="text-left font-mono text-xs"
            />
          </div>
          {error && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onCancel} disabled={busy}>
              انصراف
            </Button>
            <Button type="submit" disabled={busy || !password.trim()} className="gap-1.5">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
              <span>تأیید و ادامه</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
