"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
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
import { PASSWORD_RULE_HINT, passwordProblem } from "@/lib/password-rule";

const FIELDS = [
  { name: "current", label: "گذرواژه فعلی", autoComplete: "current-password" },
  { name: "next", label: "گذرواژه جدید", autoComplete: "new-password" },
  { name: "confirm", label: "تکرار گذرواژه جدید", autoComplete: "new-password" },
] as const;

const EMPTY = { current: "", next: "", confirm: "" };

export function PasswordChangeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { changePassword, authBusy } = useAuth();
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setValues(EMPTY);
    setError(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem =
      (!values.current && "گذرواژه فعلی را وارد کنید.") ||
      passwordProblem(values.next) ||
      (values.next !== values.confirm && "گذرواژه جدید و تکرار آن یکسان نیستند.");
    if (problem) {
      setError(problem);
      return;
    }
    try {
      await changePassword(values.current, values.next);
      toast.success("گذرواژه تغییر کرد و نشست‌های دیگر شما بسته شدند.");
      close();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تغییر گذرواژه انجام نشد.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>تغییر گذرواژه حساب</DialogTitle>
          <DialogDescription>
            {PASSWORD_RULE_HINT} عبارت عبور گاوصندوق جداست و تغییر نمی‌کند.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {FIELDS.map((field) => (
            <div key={field.name} className="space-y-1.5">
              <label htmlFor={`password-${field.name}`} className="text-xs font-medium text-foreground">
                {field.label}
              </label>
              <Input
                id={`password-${field.name}`}
                type="password"
                autoComplete={field.autoComplete}
                value={values[field.name]}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, [field.name]: e.target.value }));
                  setError(null);
                }}
              />
            </div>
          ))}
          {error && (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={authBusy} onClick={close}>
              انصراف
            </Button>
            <Button type="submit" disabled={authBusy}>
              {authBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>تغییر گذرواژه</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
