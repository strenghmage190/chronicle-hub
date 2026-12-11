"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRightLeft, DoorOpen, Flame, PlusCircle } from "lucide-react";
import { createGroupSheet, saveGroupSheetSection, type RefugeLocation } from "@/lib/firebase/groupSheet";
import { refugeMapId } from "@/lib/map/refugeMap";

interface Props {
  campaignId: string;
  userId?: string;
  isStoryteller: boolean;
  locations: RefugeLocation[];
  q: number;
  r: number;
  onError: (title: string, error: unknown) => void;
}

export function RefugeLocationControls({ campaignId, userId, isStoryteller, locations, q, r, onError }: Props) {
  const [sheetId, setSheetId] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const here = locations.filter(({ position }) => position?.q === q && position.r === r);
  const movable = locations.filter((sheet) => !here.includes(sheet) && (isStoryteller || sheet.allowPlayerEdit));
  const selected = movable.find((sheet) => sheet.id === sheetId) ?? movable[0];

  async function place(create: boolean) {
    if (!userId || busy) return;
    setBusy(true);
    try {
      if (create && isStoryteller) {
        await createGroupSheet(campaignId, "assimilacao", userId, name, { q, r });
        setName("");
      } else if (selected) {
        await saveGroupSheetSection(campaignId, userId, { "assimilacao.mapPosition": { q, r } }, "assimilacao", selected.id);
      }
    } catch (error) {
      onError("Falha ao posicionar o Refúgio", error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-2.5 text-sm">
      {here.map((sheet) => (
        <Link
          key={sheet.id}
          href={`/c/${campaignId}/map?map=${refugeMapId(sheet.id)}`}
          className="inline-flex min-h-10 items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--assim-amber,#d99b26)]/60 bg-[var(--assim-amber,#d99b26)]/15 px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--assim-amber,#d99b26)]/25"
        >
          <span className="inline-flex min-w-0 items-center gap-2">
            <Flame size={14} className="shrink-0 text-[var(--assim-amber,#d99b26)]" aria-hidden />
            <span className="truncate">Entrar em {sheet.name}</span>
          </span>
          <DoorOpen size={14} className="shrink-0 text-[var(--assim-amber,#d99b26)]" aria-hidden />
        </Link>
      ))}
      {userId && (movable.length > 0 || (isStoryteller && here.length === 0)) && (
        <details className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/60 px-3 py-1">
          <summary className="flex min-h-9 cursor-pointer items-center gap-2 py-1.5 text-xs font-semibold tracking-wide text-[var(--text-primary)] uppercase hover:text-[var(--assim-moss,#52b788)]">
            <Flame size={13} className="text-[var(--assim-moss,#52b788)]" aria-hidden />
            Posicionar Refúgio neste setor
          </summary>
          <div className="grid gap-3 pb-3 pt-2">
            {selected && (
              <div className="grid gap-1.5">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">Mover Refúgio existente</span>
                <select
                  aria-label="Refúgio para mover"
                  className="input-dark min-h-10 w-full px-3 text-xs"
                  value={selected.id}
                  onChange={(e) => setSheetId(e.target.value)}
                >
                  {movable.map((sheet) => (
                    <option key={sheet.id} value={sheet.id}>
                      {sheet.name}{sheet.position ? ` (${sheet.position.q}, ${sheet.position.r})` : " · sem posição"}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void place(false)}
                  className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)]/80 px-3 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--assim-amber,#d99b26)]/60 hover:bg-[var(--bg-surface-elevated)] disabled:opacity-45"
                >
                  <ArrowRightLeft size={13} className="text-[var(--assim-amber,#d99b26)]" aria-hidden />
                  Mover para cá
                </button>
              </div>
            )}
            {isStoryteller && (
              <div className="grid gap-1.5 border-t border-[var(--border)]/70 pt-2.5">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">Criar novo Refúgio</span>
                <input
                  aria-label="Nome do novo Refúgio"
                  className="input-dark min-h-10 w-full px-3 text-xs"
                  placeholder="Nome do novo Refúgio…"
                  maxLength={160}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <button
                  type="button"
                  disabled={busy || !name.trim()}
                  onClick={() => void place(true)}
                  className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--assim-moss,#52b788)]/60 bg-[var(--assim-moss,#52b788)]/15 px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--assim-moss,#52b788)]/25 disabled:opacity-45"
                >
                  <PlusCircle size={13} className="text-[var(--assim-moss,#52b788)]" aria-hidden />
                  Criar Refúgio aqui
                </button>
              </div>
            )}
          </div>
        </details>
      )}
    </div>
  );
}
