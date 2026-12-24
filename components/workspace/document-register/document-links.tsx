"use client";

import React, { useState } from "react";
import { Check, Link2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toPersianDigits } from "@/lib/research-engine";
import type { DocumentLink } from "@/lib/types";
import { v2Client } from "@/lib/v2-client";

export interface LinkableDocument {
  id: string;
  title: string;
}

const VERB: Record<DocumentLink["kind"], string> = { amends: "اصلاح", replaces: "جایگزین", repeals: "لغو" };
const STATE: Record<DocumentLink["state"], string> = {
  proposed: "پیشنهاد سامانه",
  confirmed: "تأییدشده",
  rejected: "ردشده",
};

function sentence(link: DocumentLink): string {
  const what = link.changesTitle || `سند شماره ${link.number} (در پرونده‌ها نیست)`;
  const clause = link.clause ? `${toPersianDigits(link.clause.replace(":", " "))} از ` : "";
  return `«${link.documentTitle}» ${clause}«${what}» را ${VERB[link.kind]} می‌کند.`;
}

/** Which document changes which. The system proposes; only a link that a person confirmed changes an answer. */
export function DocumentLinks({
  documentId,
  documents,
  links,
  onChange,
}: {
  documentId: string;
  documents: LinkableDocument[];
  links: DocumentLink[];
  onChange: (links: DocumentLink[]) => void;
}) {
  const [choosingFor, setChoosingFor] = useState<string | null>(null);
  const [kind, setKind] = useState<DocumentLink["kind"]>("amends");
  const [clause, setClause] = useState("");

  const run = async (change: Promise<{ links: DocumentLink[] }>) => {
    try {
      const changed = (await change).links;
      // The reply holds the links of the changing document, which can be another one than this.
      const known = new Map([...links, ...changed].map((link) => [link.id, link]));
      onChange([...known.values()].filter((l) => l.documentId === documentId || l.changesId === documentId));
      setChoosingFor(null);
      setClause("");
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const others = documents.filter((d) => d.id !== documentId);
  return (
    <section className="space-y-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-xs">
      <h4 className="flex items-center gap-1.5 font-semibold">
        <Link2 className="h-3.5 w-3.5 text-primary" />
        الحاقیه‌ها و نسخه‌ها
      </h4>
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        فقط پیوند تأییدشده بر پاسخ‌ها و جمع‌ها اثر دارد.
      </p>
      <ul className="space-y-2">
        {links.map((link) => (
          <li key={link.id} className="space-y-1 rounded-md border border-border px-2 py-1.5">
            <p className="leading-relaxed">
              {sentence(link)} <span className="text-[11px] text-muted-foreground">({STATE[link.state]})</span>
            </p>
            {link.quote && <p className="text-[11px] text-muted-foreground">از متن سند: «{link.quote}»</p>}
            <div className="flex flex-wrap gap-1.5">
              {link.state !== "confirmed" && link.changesId && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => run(v2Client.decideDocumentLink(link.id, { state: "confirmed" }))}
                >
                  <Check className="h-3.5 w-3.5" />
                  تأیید
                </Button>
              )}
              {!link.changesId && (
                <Button type="button" size="sm" variant="outline" onClick={() => setChoosingFor(link.id)}>
                  انتخاب سند
                </Button>
              )}
              {link.state !== "rejected" && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => run(v2Client.decideDocumentLink(link.id, { state: "rejected" }))}
                >
                  <X className="h-3.5 w-3.5" />
                  رد
                </Button>
              )}
            </div>
            {choosingFor === link.id && (
              <DocumentPicker
                documents={others}
                onPick={(id) => run(v2Client.decideDocumentLink(link.id, { state: "confirmed", changesId: id }))}
              />
            )}
          </li>
        ))}
      </ul>
      {choosingFor === "new" ? (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label="این سند چه می‌کند"
              className="h-10 rounded-lg border border-input bg-background px-3 text-xs"
              value={kind}
              onChange={(e) => setKind(e.target.value as DocumentLink["kind"])}
            >
              <option value="amends">اصلاح می‌کند</option>
              <option value="replaces">جایگزین می‌شود</option>
              <option value="repeals">لغو می‌کند</option>
            </select>
            <Input
              aria-label="ماده یا بند"
              placeholder="ماده ۵ (خالی: کل سند)"
              maxLength={120}
              value={clause}
              onChange={(e) => setClause(e.target.value)}
            />
          </div>
          <DocumentPicker
            documents={others}
            onPick={(id) => run(v2Client.addDocumentLink({ documentId, changesId: id, kind, clause }))}
          />
        </div>
      ) : (
        <Button type="button" size="sm" variant="ghost" onClick={() => setChoosingFor("new")}>
          این سند سند دیگری را تغییر می‌دهد
        </Button>
      )}
    </section>
  );
}

function DocumentPicker({ documents, onPick }: { documents: LinkableDocument[]; onPick: (id: string) => void }) {
  const [text, setText] = useState("");
  const wanted = text.trim();
  const found = wanted ? documents.filter((d) => d.title.includes(wanted)).slice(0, 8) : [];
  return (
    <div className="space-y-1">
      <Input
        aria-label="نام سند تغییرکرده"
        placeholder="بخشی از نام سند تغییرکرده را بنویسید"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {found.map((d) => (
        <Button key={d.id} type="button" size="sm" variant="ghost" className="w-full justify-start" onClick={() => onPick(d.id)}>
          <span className="truncate">{d.title}</span>
        </Button>
      ))}
      {wanted && found.length === 0 && <p className="text-[11px] text-muted-foreground">سندی با این نام پیدا نشد.</p>}
    </div>
  );
}
