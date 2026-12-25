"use client";

import { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { GenericGauge } from "./GenericGauge";
import { safeUuid } from "@/lib/utils";
import type { GenericResourceBar, GenericResourceColor } from "@/lib/systems/generic";

const colors: Record<GenericResourceColor, { label: string; dot: string }> = {
  red: { label: "Vermelho", dot: "bg-rose-500" },
  blue: { label: "Ciano", dot: "bg-cyan-400" },
  purple: { label: "Roxo", dot: "bg-violet-500" },
  emerald: { label: "Verde", dot: "bg-emerald-500" },
  amber: { label: "Âmbar", dot: "bg-amber-400" },
};

export function GenericResources({
  resources,
  canEdit,
  onChange,
  onAdjust,
}: {
  resources: GenericResourceBar[];
  canEdit: boolean;
  onChange: (resources: GenericResourceBar[], immediate?: boolean) => void;
  onAdjust: (id: string, delta: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const configuring = canEdit && editing;

  function patch(id: string, changes: Partial<GenericResourceBar>, immediate?: boolean) {
    onChange(
      resources.map((res) => (res.id === id ? { ...res, ...changes } : res)),
      immediate,
    );
  }

  return (
    <section className="space-y-2" aria-label="Barras de Status">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">Barras de Status</h3>
        {canEdit && (
          <button
            type="button"
            className="btn-ghost-glass ml-auto min-h-11 rounded-lg px-3 text-xs"
            aria-pressed={configuring}
            onClick={() => setEditing(!editing)}
          >
            {configuring ? "Concluir edição" : "Editar barras"}
          </button>
        )}
        {configuring && (
          <button
            type="button"
            className="btn-ghost-glass inline-flex min-h-11 items-center gap-1 rounded-lg px-3 text-xs"
            onClick={() =>
              onChange(
                [
                  ...resources,
                  { id: safeUuid(), label: "Novo Recurso", current: 10, max: 10, color: "emerald" },
                ],
                true,
              )
            }
          >
            <Plus className="size-4" /> Barra
          </button>
        )}
      </div>
      {!resources.length && (
        <p className="text-sm text-[var(--text-secondary)]">Nenhum recurso configurado.</p>
      )}
      <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,17rem),1fr))] gap-2">
        {resources.map((res) => (
          <div
            key={res.id}
            className={`min-w-0 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-2 ${configuring ? "space-y-2" : "generic-meter"}`}
          >
            <div className="flex flex-wrap items-center gap-2">
              {configuring ? (
                <input
                  type="text"
                  aria-label="Nome do recurso"
                  value={res.label}
                  onChange={(event) => patch(res.id, { label: event.target.value })}
                  className="input-dark min-h-11 min-w-0 flex-1 rounded-md px-2 text-xs font-semibold"
                />
              ) : (
                <strong className="break-words text-sm">{res.label}</strong>
              )}
              {configuring && (
                <div className="flex items-center gap-1.5" role="group" aria-label={`Cor de ${res.label}`}>
                  {(Object.entries(colors) as [GenericResourceColor, { label: string; dot: string }][]).map(
                    ([value, meta]) => {
                      const active = res.color === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          title={meta.label}
                          aria-label={`Cor ${meta.label} para ${res.label}`}
                          aria-pressed={active}
                          onClick={() => patch(res.id, { color: value }, true)}
                          className={`grid size-7 place-items-center rounded-full border transition ${
                            active
                              ? "border-[var(--text-primary)] ring-2 ring-[var(--accent)]/60 scale-110"
                              : "border-white/20 opacity-70 hover:opacity-100"
                          }`}
                        >
                          <span className={`size-3.5 rounded-full ${meta.dot}`} />
                        </button>
                      );
                    },
                  )}
                </div>
              )}
            </div>
            <GenericGauge res={res} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 text-xs">
                <span className="font-mono-num font-bold text-[var(--text-primary)]">{res.current}</span>
                <span className="text-[var(--text-muted)]">/</span>
                {configuring ? (
                  <input
                    type="number"
                    min={1}
                    value={res.max}
                    aria-label={`Máximo de ${res.label}`}
                    disabled={!canEdit}
                    onChange={(event) => patch(res.id, { max: Math.max(1, Number(event.target.value) || 1) })}
                    className="input-dark font-mono-num min-h-11 w-14 rounded-md px-1 text-center text-xs"
                  />
                ) : (
                  <span className="font-mono-num">{res.max}</span>
                )}
              </div>
              {canEdit && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    className="btn-ghost-glass grid size-11 place-items-center rounded-md"
                    aria-label={`Diminuir ${res.label}`}
                    onClick={() => onAdjust(res.id, -1)}
                  >
                    <Minus className="size-4" />
                  </button>
                  <button
                    type="button"
                    className="btn-ghost-glass grid size-11 place-items-center rounded-md"
                    aria-label={`Aumentar ${res.label}`}
                    onClick={() => onAdjust(res.id, 1)}
                  >
                    <Plus className="size-4" />
                  </button>
                  {configuring && resources.length > 1 && (
                    <button
                      type="button"
                      className="btn-danger grid size-11 place-items-center rounded-md"
                      aria-label={`Remover ${res.label}`}
                      onClick={() =>
                        onChange(
                          resources.filter((row) => row.id !== res.id),
                          true,
                        )
                      }
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
