"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DocumentLinks, type LinkableDocument } from "@/components/workspace/document-register/document-links";
import { FigureWordings } from "@/components/workspace/document-register/figure-wordings";
import { MissingRegisters } from "@/components/workspace/document-register/missing-registers";
import { REGISTER_FIELDS, readField, showField } from "@/components/workspace/document-register/register-fields";
import { toPersianDigits } from "@/lib/research-engine";
import type { DocumentLink, DocumentRegister } from "@/lib/types";
import { v2Client } from "@/lib/v2-client";

const CONTROL =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** What the system read about this document. Every calculation rests on it, so a person can correct each field. */
export function RegisterPanel({ documentId, documents }: { documentId: string; documents: LinkableDocument[] }) {
  const [register, setRegister] = useState<DocumentRegister | null>(null);
  const [links, setLinks] = useState<DocumentLink[]>([]);
  const [problem, setProblem] = useState("");
  const [draft, setDraft] = useState<Record<string, string> | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let shown = true;
    v2Client
      .getDocumentRegister(documentId)
      .then((reply) => {
        if (!shown) return;
        setRegister(reply.register);
        setLinks(reply.links);
      })
      .catch((error: Error) => shown && setProblem(error.message));
    return () => {
      shown = false;
    };
  }, [documentId]);

  if (problem)
    return (
      <div className="space-y-3">
        <p className="text-xs text-muted-foreground leading-relaxed">{problem}</p>
        <MissingRegisters />
      </div>
    );
  if (!register) return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" aria-label="در حال خواندن" />;

  const save = async () => {
    const changes: Record<string, unknown> = {};
    for (const field of REGISTER_FIELDS) {
      const text = draft?.[field.name];
      if (text === undefined || text === showField(field, register)) continue;
      const read = readField(field, text);
      if (read === undefined) {
        toast.error(`مقدار «${field.label}» درست نیست.`);
        return;
      }
      changes[field.name] = read;
    }
    setSaving(true);
    try {
      const reply = await v2Client.updateDocumentRegister(documentId, changes);
      setRegister(reply.register);
      setDraft(null);
      toast.success(`شناسنامه ذخیره شد و معنای ${toPersianDigits(reply.changedFacts)} رقم به‌روز شد.`);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 text-xs">
      <dl className="space-y-2.5">
        {REGISTER_FIELDS.map((field) => {
          const value = showField(field, register);
          const id = `register-${field.name}`;
          return (
            <div key={field.name} className="grid grid-cols-[8rem_1fr] items-start gap-2">
              <dt className="pt-1 text-muted-foreground">
                <label htmlFor={draft ? id : undefined}>{field.label}</label>
              </dt>
              <dd className="space-y-0.5 text-foreground">
                {draft === null ? (
                  <span className="block pt-1">{field.options?.[value] ?? (toPersianDigits(value) || "—")}</span>
                ) : field.options ? (
                  <select
                    id={id}
                    className={CONTROL}
                    value={draft[field.name] ?? value}
                    onChange={(e) => setDraft({ ...draft, [field.name]: e.target.value })}
                  >
                    {Object.entries(field.options).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={id}
                    className={CONTROL}
                    placeholder={field.kind === "date" ? "۱۴۰۲/۱۲/۲۹" : undefined}
                    value={draft[field.name] ?? value}
                    onChange={(e) => setDraft({ ...draft, [field.name]: e.target.value })}
                  />
                )}
                {draft === null && register.setByPerson.includes(field.name) ? (
                  <span className="block text-[11px] text-primary">اصلاح‌شده به دست کاربر</span>
                ) : (
                  register.evidence[field.evidence ?? field.name] && (
                    <span className="block text-[11px] text-muted-foreground">
                      از متن سند: «{register.evidence[field.evidence ?? field.name]}»
                    </span>
                  )
                )}
                {draft === null && register.refusedFields.includes(field.name) && (
                  <span className="block text-[11px] text-amber-700 dark:text-amber-400">
                    مدل برای این بخش عبارتی آورد که در متن سند نیست یا یک مقدار روشن ندارد؛ آن را دستی کامل کنید.
                  </span>
                )}
              </dd>
            </div>
          );
        })}
      </dl>

      <div className="flex gap-2">
        {draft === null ? (
          <Button type="button" size="sm" variant="outline" onClick={() => setDraft({})}>
            اصلاح شناسنامه
          </Button>
        ) : (
          <>
            <Button type="button" size="sm" onClick={save} disabled={saving}>
              {saving && <Loader2 className="animate-spin" />}
              ذخیره
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setDraft(null)} disabled={saving}>
              انصراف
            </Button>
          </>
        )}
      </div>

      {register.unreadCount > 0 && (
        <div className="space-y-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2">
          <p className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            {toPersianDigits(register.unreadCount)} خانه‌ی جدول خوانده نشد و در محاسبه‌ها نیست
          </p>
          <ul className="list-inside list-disc text-[11px] text-muted-foreground">
            {register.unreadCells.slice(0, 20).map((cell) => (
              <li key={cell}>
                <bdi>{cell}</bdi>
              </li>
            ))}
          </ul>
        </div>
      )}

      <DocumentLinks documentId={documentId} documents={documents} links={links} onChange={setLinks} />
      <MissingRegisters />
      <FigureWordings />
    </div>
  );
}
