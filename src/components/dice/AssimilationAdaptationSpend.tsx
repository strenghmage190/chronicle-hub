"use client";

import { useRef, useState } from "react";
import { setAssimilationAdaptationsSpent } from "@/lib/firebase/assimilationRollSymbols";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { useToast } from "@/components/ui/ToastProvider";
import { AssimilationGlyph } from "./AssimilationGlyph";

export function AssimilationAdaptationSpend({ campaignId, rollId, secret, total, spent }: {
  campaignId: string;
  rollId: string;
  secret?: boolean;
  total: number;
  spent: number;
}) {
  const { pushToast } = useToast();
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);

  async function mark(next: number) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    try {
      await setAssimilationAdaptationsSpent(campaignId, { id: rollId, isSecret: secret }, next);
    } catch (error) {
      pushToast({
        title: "Erro ao registrar Adaptação",
        description: formatFirebaseError(error),
        variant: "error",
      });
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <fieldset disabled={busy} className="min-w-0 space-y-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/80 px-2.5 pb-2.5">
      <legend className="px-1 text-xs font-medium">
        <AssimilationGlyph kind="adaptacao" /> Adaptações
      </legend>
      <p role="status" className="font-mono-num text-xs text-[var(--text-secondary)]">{spent}/{total} gastas</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => void mark(spent + 1)} disabled={spent >= total}
          className="btn-accent min-h-11 rounded-[var(--radius-control)] px-3 text-xs font-semibold disabled:opacity-50">
          Marcar 1 como gasta
        </button>
        <button type="button" onClick={() => void mark(spent - 1)} disabled={spent === 0}
          className="btn-ghost-glass min-h-11 rounded-[var(--radius-control)] px-3 text-xs disabled:opacity-50">
          Desfazer 1
        </button>
      </div>
    </fieldset>
  );
}
