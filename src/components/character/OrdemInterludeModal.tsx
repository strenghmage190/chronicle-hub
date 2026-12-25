"use client";

import { Coffee } from "lucide-react";
import { useMemo, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import {
  calcOrdemInterludeRecovery,
  ORDEM_INTERLUDE_ACTIONS,
  ORDEM_REST_CONDITIONS,
  type OrdemInterludeActionId,
  type OrdemMealType,
  type OrdemRestCondition,
} from "@/lib/systems/ordemRules";
import { cn } from "@/lib/utils";

interface OrdemInterludeModalProps {
  open: boolean;
  onClose: () => void;
  pePerTurn: number;
  usePd: boolean;
  pvCurrent: number;
  pvMax: number;
  peCurrent: number;
  peMax: number;
  sanCurrent: number;
  sanMax: number;
  pdCurrent: number;
  pdMax: number;
  onApply: (result: {
    pvGain: number;
    peGain: number;
    sanGain: number;
    pdGain: number;
    label: string;
    note: string;
  }) => void;
}

const MEALS: Array<{ id: OrdemMealType; label: string; hint: string }> = [
  { id: "nutritivo", label: "Nutritivo", hint: "Dobra PV ao dormir" },
  { id: "energetico", label: "Energético", hint: "Dobra PE/PD ao dormir" },
  { id: "favorito", label: "Prato Favorito", hint: "+2 SAN / PD imediato" },
  { id: "rapido", label: "Rápido", hint: "Sem bônus numérico" },
];

export function OrdemInterludeModal({
  open,
  onClose,
  pePerTurn,
  usePd,
  pvCurrent,
  pvMax,
  peCurrent,
  peMax,
  sanCurrent,
  sanMax,
  pdCurrent,
  pdMax,
  onApply,
}: OrdemInterludeModalProps) {
  const [action, setAction] = useState<OrdemInterludeActionId>("dormir");
  const [condition, setCondition] = useState<OrdemRestCondition>("normal");
  const [mealType, setMealType] = useState<OrdemMealType>("nutritivo");
  const [companions, setCompanions] = useState(0);

  const preview = useMemo(
    () =>
      calcOrdemInterludeRecovery({
        action,
        condition,
        pePerTurn,
        usePd,
        mealType,
        companions,
      }),
    [action, condition, pePerTurn, usePd, mealType, companions]
  );

  const selectedMeta =
    ORDEM_INTERLUDE_ACTIONS.find((a) => a.id === action) ??
    ORDEM_INTERLUDE_ACTIONS[0];

  const nextPv = Math.min(pvMax, pvCurrent + preview.pvGain);
  const nextPe = Math.min(peMax, peCurrent + preview.peGain);
  const nextSan = Math.min(sanMax, sanCurrent + preview.sanGain);
  const nextPd = Math.min(pdMax, pdCurrent + preview.pdGain);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Ações de Interlúdio · Ordo Realitas"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost-glass min-h-11 rounded-[var(--radius-control)] px-4 text-xs font-semibold"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              onApply({
                ...preview,
                label: selectedMeta.label,
              });
              onClose();
            }}
            className="btn-accent ordem-tactical-btn inline-flex min-h-11 items-center gap-1.5 px-4 text-xs font-bold"
          >
            <Coffee className="h-3.5 w-3.5" />
            Aplicar {selectedMeta.label}
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="text-xs text-[var(--text-secondary)]">
          Escolha uma ação oficial de Interlúdio. Base de recuperação:{" "}
          <strong className="font-mono-num text-[var(--text-primary)]">
            {pePerTurn} {usePd ? "PD" : "PE"}/turno
          </strong>
          .
        </p>

        {/* 7 Ações Oficiais */}
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {ORDEM_INTERLUDE_ACTIONS.map((item) => {
            const active = action === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-active={active}
                onClick={() => setAction(item.id)}
                className={cn(
                  "ordem-tactical-btn border px-3 py-2 text-left",
                  active
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-primary)]"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{item.label}</span>
                  <span className="font-mono-num text-[9.5px] uppercase opacity-75">
                    {item.category === "recuperacao" ? "Recuperação" : "Preparo"}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] opacity-85">{item.summary}</p>
              </button>
            );
          })}
        </div>

        {/* Condição do Descanso (Dormir / Relaxar) */}
        {action === "dormir" || action === "relaxar" ? (
          <div className="space-y-2 rounded-[2px] border border-[var(--border)] bg-[var(--bg-base)]/60 p-3">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Condição do Descanso
            </span>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {ORDEM_REST_CONDITIONS.map((cond) => {
                const active = condition === cond.id;
                return (
                  <button
                    key={cond.id}
                    type="button"
                    data-active={active}
                    onClick={() => setCondition(cond.id)}
                    title={cond.desc}
                    className={cn(
                      "ordem-tactical-btn border px-2 py-1.5 text-center text-xs font-bold",
                      active
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                    )}
                  >
                    {cond.label}{" "}
                    <span className="font-mono-num opacity-80">
                      {cond.multiplierLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {action === "relaxar" ? (
              <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2 text-xs">
                <span className="text-[var(--text-secondary)]">
                  Companheiros relaxando junto (+1 {usePd ? "PD" : "SAN"} cada)
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Diminuir companheiros"
                    disabled={companions <= 0}
                    onClick={() => setCompanions((c) => Math.max(0, c - 1))}
                    className="h-8 w-8 max-sm:h-11 max-sm:w-11 rounded border border-[var(--border)] bg-[var(--bg-surface)] font-bold disabled:opacity-35"
                  >
                    −
                  </button>
                  <span className="font-mono-num min-w-[20px] text-center font-bold">
                    {companions}
                  </span>
                  <button
                    type="button"
                    aria-label="Aumentar companheiros"
                    disabled={companions >= 6}
                    onClick={() => setCompanions((c) => Math.min(6, c + 1))}
                    className="h-8 w-8 max-sm:h-11 max-sm:w-11 rounded border border-[var(--border)] bg-[var(--bg-surface)] font-bold disabled:opacity-35"
                  >
                    +
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Refeição (Alimentar-se) */}
        {action === "alimentar" ? (
          <div className="space-y-2 rounded-[2px] border border-[var(--border)] bg-[var(--bg-base)]/60 p-3">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Tipo de Refeição
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {MEALS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  data-active={mealType === m.id}
                  onClick={() => setMealType(m.id)}
                  className={cn(
                    "ordem-tactical-btn border px-2.5 py-1.5 text-left",
                    mealType === m.id
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                  )}
                >
                  <span className="block text-xs font-bold">{m.label}</span>
                  <span className="block text-[10px] opacity-80">{m.hint}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {/* Prévia de Recuperação */}
        <div className="space-y-1.5 rounded-[2px] border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3">
          <p className="text-xs font-bold text-[var(--text-primary)]">
            {preview.note}
          </p>
          <div className="font-mono-num flex flex-wrap gap-3 text-[11px] text-[var(--text-secondary)]">
            {preview.pvGain > 0 ? (
              <span>
                PV: {pvCurrent} → <strong className="text-rose-300">{nextPv}/{pvMax}</strong>
              </span>
            ) : null}
            {preview.peGain > 0 ? (
              <span>
                PE: {peCurrent} → <strong className="text-amber-300">{nextPe}/{peMax}</strong>
              </span>
            ) : null}
            {preview.sanGain > 0 ? (
              <span>
                SAN: {sanCurrent} → <strong className="text-indigo-300">{nextSan}/{sanMax}</strong>
              </span>
            ) : null}
            {preview.pdGain > 0 ? (
              <span>
                PD: {pdCurrent} → <strong className="text-amber-300">{nextPd}/{pdMax}</strong>
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </Modal>
  );
}
