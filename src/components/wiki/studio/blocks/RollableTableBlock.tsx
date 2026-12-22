"use client";

import { Dices } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { rollOnTable, type RollableTableData } from "@/lib/wiki/wikiBlocks";

interface RollableTableBlockProps {
  table: RollableTableData;
}

export function RollableTableBlock({ table }: RollableTableBlockProps) {
  const [lastResult, setLastResult] = useState<{ roll: number; text: string } | null>(null);

  const handleRoll = () => {
    const { roll, row } = rollOnTable(table);
    setLastResult({
      roll,
      text: row ? row.text : "Sem faixa correspondente.",
    });
  };

  return (
    <section className="vvd-widget-card p-4" aria-label={table.title}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <h4 className="font-display truncate text-sm font-semibold text-[var(--text-primary)]">
            {table.title}
          </h4>
          <span className="font-mono-num rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--vvd-accent)]">
            d{table.die}
          </span>
        </div>

        <button
          type="button"
          onClick={handleRoll}
          disabled={table.rows.length === 0}
          className="btn-accent inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3.5 text-xs font-semibold disabled:opacity-50"
        >
          <Dices className="h-4 w-4" />
          Rolar d{table.die}
        </button>
      </div>

      {lastResult ? (
        <div
          role="status"
          className="mb-3 flex items-center gap-2 rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] px-3 py-2 text-xs text-[var(--text-primary)]"
        >
          <span className="font-mono-num rounded bg-black/25 px-1.5 py-0.5 font-bold">
            {lastResult.roll}
          </span>
          <span className="font-medium">{lastResult.text}</span>
        </div>
      ) : null}

      <div className="space-y-1.5">
        {table.rows.map((row, idx) => {
          const hit =
            lastResult !== null &&
            lastResult.roll >= row.min &&
            lastResult.roll <= row.max;
          return (
            <div
              key={`${row.min}-${row.max}-${idx}`}
              className={cn(
                "flex items-start gap-2.5 rounded-[var(--vvd-radius-sm)] border px-2.5 py-1.5 text-xs",
                hit
                  ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                  : "border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/50 text-[var(--text-secondary)]"
              )}
            >
              <span className="font-mono-num w-11 shrink-0 font-semibold text-[var(--vvd-accent)]">
                {row.min === row.max ? row.min : `${row.min}–${row.max}`}
              </span>
              <span className="min-w-0 flex-1">{row.text}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
