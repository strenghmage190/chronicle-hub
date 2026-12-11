"use client";

import { useRef, useState } from "react";
import { AssimilationEventDeck } from "@/components/dice/AssimilationEventDeck";
import { AssimilationGlyph } from "@/components/dice/AssimilationGlyph";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { applyAssimilationRollPressure, type PressureAction } from "@/lib/firebase/assimilationRollSymbols";
import { formatFirebaseError } from "@/lib/firebase/auth";
import type { AssimilacaoEquipmentItem } from "@/lib/systems/assimilacao";
import type { AssimilationObjectiveClock, AssimilationPressureUse } from "@/lib/systems/assimilationRollSymbols";
import type { DiceLogEntry } from "@/lib/v5/types";

const useLabels: Record<AssimilationPressureUse, string> = {
  collapse: "Colapso",
  clock: "Relógio",
  event: "Carta de evento",
  wear: "Desgaste",
  complication: "Complicação",
};

const buttonClass = "btn-ghost-glass min-h-11 rounded-[var(--radius-control)] px-3 text-xs disabled:opacity-50";

export function AssimilationPressureActions({ entry, total, bank, clocks, equipment, uid }: {
  entry: DiceLogEntry;
  uid: string;
  total: number;
  bank: number | null;
  clocks: AssimilationObjectiveClock[];
  equipment: AssimilacaoEquipmentItem[];
}) {
  const { pushToast } = useToast();
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [chooser, setChooser] = useState<"clock" | "wear" | null>(null);
  const [selected, setSelected] = useState("");
  const [deckOpen, setDeckOpen] = useState(false);
  const uses = entry.pressureUses ?? [];
  const canSpend = uses.length < total;
  const options = chooser === "clock"
    ? clocks.map((clock) => ({ id: clock.id, label: clock.title }))
    : equipment.map((item) => ({ id: item.id, label: `${item.name} · ${item.quality}` }));

  async function apply(action: PressureAction) {
    if (pending.current) return false;
    pending.current = true;
    setBusy(true);
    try {
      await applyAssimilationRollPressure(entry.campaignId, entry, uses.length, action);
      setChooser(null);
      return true;
    } catch (error) {
      pushToast({
        title: "Erro ao aplicar Pressão",
        description: formatFirebaseError(error),
        variant: "error",
      });
      return false;
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function openChooser(kind: "clock" | "wear") {
    setSelected("");
    setChooser((current) => current === kind ? null : kind);
  }

  return (
    <div className="min-w-0 space-y-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/80 p-2.5">
      <p role="status" className="flex flex-wrap items-center gap-1.5 text-xs">
        <AssimilationGlyph kind="pressao" />
        <strong>Pressão</strong>
        <span className="font-mono-num text-[var(--text-secondary)]">{uses.length}/{total} aplicada</span>
      </p>
      {uses.length > 0 && <p className="text-xs text-[var(--text-secondary)]">{uses.map((use) => useLabels[use]).join(" · ")}</p>}
      {canSpend && (
        <fieldset disabled={busy} className="min-w-0 space-y-2" aria-label="Aplicar uma Pressão">
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonClass} disabled={bank === null || bank >= 10}
              onClick={() => void apply({ kind: "collapse" })}>+1 Colapso{bank === 10 && " (cheio)"}</button>
            <button type="button" className={buttonClass} disabled={!clocks.length} aria-expanded={chooser === "clock"}
              onClick={() => openChooser("clock")}>+1 em relógio</button>
            <button type="button" className={buttonClass} onClick={() => setDeckOpen(true)}>Puxar carta</button>
            <button type="button" className={buttonClass} disabled={!equipment.length} aria-expanded={chooser === "wear"}
              onClick={() => openChooser("wear")}>Desgastar item</button>
            <button type="button" className={buttonClass} onClick={() => void apply({ kind: "complication" })}>Marcar complicação</button>
          </div>
          {chooser && (
            <div className="flex flex-wrap items-end gap-2">
              <label className="min-w-0 basis-full space-y-1 text-xs sm:basis-auto">
                <span>{chooser === "clock" ? "Relógio aberto" : "Equipamento da ficha"}</span>
                <select className="input-dark min-h-11 w-full min-w-0 rounded-[var(--radius-control)] px-2 text-xs"
                  value={selected} onChange={(event) => setSelected(event.target.value)}>
                  <option value="">Selecione</option>
                  {options.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                </select>
              </label>
              <button type="button" className="btn-accent min-h-11 rounded-[var(--radius-control)] px-3 text-xs disabled:opacity-50"
                disabled={!options.some((option) => option.id === selected)}
                onClick={() => void apply(chooser === "clock" ? { kind: "clock", clockId: selected } : { kind: "wear", itemId: selected })}>
                Aplicar Pressão
              </button>
            </div>
          )}
        </fieldset>
      )}
      {deckOpen && (
        <Modal open title="Carta de evento" subtitle="Escolher uma carta aplica 1 Pressão da rolagem."
          onClose={() => { if (!pending.current) setDeckOpen(false); }}>
          <AssimilationEventDeck disabled={!canSpend} onChoose={async (card) => {
            if (!(await apply({ kind: "event", uid, card }))) throw new Error("Pressão indisponível.");
          }} />
        </Modal>
      )}
    </div>
  );
}
