"use client";

import { useMemo, useRef, useState } from "react";
import { Clock3 } from "lucide-react";
import { RefugeOrganicDivider, RefugeReserveIcon } from "@/components/group/RefugeReserveIcon";
import { REFUGIO_RESERVE_TYPE_META, type GroupSheetData, type RefugioReserveBreakdown } from "@/lib/systems/groupSheet";
import { simulateRefugeCycle, type RefugeCycleOverrides } from "@/lib/systems/refugeCycle";
import type { RefugeSectors } from "@/lib/map/refugeMap";
import type { CampaignMapHex } from "@/lib/v5/types";

export function RefugeCyclePanel({
  sheet, sectors, macroHexes, logs, isStoryteller, advanceClockOnEntry, advance,
}: {
  sheet: GroupSheetData;
  sectors: RefugeSectors;
  macroHexes: CampaignMapHex[];
  logs: { day: number; report: string }[];
  isStoryteller: boolean;
  advanceClockOnEntry: boolean;
  advance: (day: number, result: ReturnType<typeof simulateRefugeCycle>, overrides: RefugeCycleOverrides, clock: boolean) => Promise<boolean>;
}) {
  const [skipWork, setSkipWork] = useState(false);
  const [changes, setChanges] = useState<Partial<RefugioReserveBreakdown>>({});
  const [clock, setClock] = useState(advanceClockOnEntry);
  const [pending, setPending] = useState(false);
  const saving = useRef(false);
  const overrides = useMemo(() => isStoryteller ? { skipWork, reserves: changes } : {}, [isStoryteller, skipWork, changes]);
  const forecast = useMemo(() => simulateRefugeCycle(sheet, sectors, macroHexes, overrides), [sheet, sectors, macroHexes, overrides]);
  const day = (sheet.assimilacao.refugeDay ?? 0) + 1;

  async function submit() {
    if (saving.current) return;
    saving.current = true;
    setPending(true);
    try {
      if (await advance(day, forecast, overrides, clock)) {
        setSkipWork(false);
        setChanges({});
      }
    } finally {
      saving.current = false;
      setPending(false);
    }
  }

  return (
    <section id="balanco" aria-labelledby="refuge-cycle-title" className="space-y-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-base)] p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="refuge-cycle-title" className="font-display text-lg font-semibold">Balanço diário · Dia {day}</h2>
        {isStoryteller && <button
          type="button"
          className="btn-accent inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] px-4 text-sm font-semibold"
          disabled={pending || day > 9999}
          onClick={() => void submit()}
        ><Clock3 size={16} aria-hidden />{pending ? "Registrando…" : "Virar dia"}</button>}
      </div>
      <RefugeOrganicDivider />
      <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
        {REFUGIO_RESERVE_TYPE_META.map(({ key, label }) => (
          <div className="min-w-0 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)]/65 px-3 py-2" key={key}>
            <p className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <RefugeReserveIcon reserve={key} size={13} />
              <span className="truncate">{label}</span>
            </p>
            <p className="font-mono-num mt-1 text-sm font-semibold">
              <span className="text-[var(--assim-moss,#52b788)]">+{forecast.production[key]}</span>
              {" "}
              <span className="text-[var(--assim-rust,#c44536)]">−{forecast.consumed[key]}</span>
              {forecast.adjustments[key] !== 0 && (
                <span className="text-[var(--assim-amber,#d99b26)]">
                  {" "}{forecast.adjustments[key] > 0 ? "+" : "−"}{Math.abs(forecast.adjustments[key])}
                </span>
              )}
            </p>
            <p className="font-mono-num text-[11px] text-[var(--text-muted)]">Saldo {forecast.reserves[key]}</p>
          </div>
        ))}
      </div>
      {forecast.reportLines.length > 0 && (
        <ul aria-label="Previsão de ocorrências" className="space-y-1 text-sm text-[var(--text-secondary)]">
          {forecast.reportLines.map((line, index) => <li className={/^(Fome|Sede|Abrigo)/.test(line) ? "text-amber-300" : undefined} key={`${line}:${index}`}>{line}</li>)}
        </ul>
      )}
      {isStoryteller && (
        <details open={advanceClockOnEntry || undefined}>
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium">Ajustar virada</summary>
          <div className="flex flex-wrap gap-3 text-sm">
            <button type="button" className="btn-ghost-glass min-h-11 rounded-[var(--radius-control)] px-3" aria-pressed={skipWork} onClick={() => setSkipWork(!skipWork)}>
              {skipWork ? "Trabalho e produção suspensos" : "Suspender trabalho e produção"}
            </button>
            <button type="button" className="btn-ghost-glass min-h-11 rounded-[var(--radius-control)] px-3" aria-pressed={clock} onClick={() => setClock(!clock)}>
              {clock ? "Relógio In-Game será avançado" : "Avançar também o Relógio In-Game"}
            </button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {REFUGIO_RESERVE_TYPE_META.map(({ key, label }) => (
              <label key={key} className="flex min-w-0 flex-col justify-between text-xs text-[var(--text-secondary)]">
                <span>{label}</span>
                <input type="number" min={-999} max={999} className="input-dark mt-1 min-h-11 w-full"
                  value={changes[key] ?? 0} onChange={(event) => setChanges({ ...changes, [key]: Number(event.target.value) })} />
              </label>
            ))}
          </div>
        </details>
      )}
      <details>
        <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium">Registro do Refúgio</summary>
        {logs.length === 0 ? <p className="text-sm text-[var(--text-secondary)]">Nenhum dia registrado.</p> : (
          <ol className="chronicle-scroll max-h-64 space-y-2 overflow-y-auto">
            {logs.map((entry) => (
              <li key={entry.day} className="rounded-[var(--radius-control)] border border-[var(--border)] p-3 text-sm">
                <p className="font-display font-semibold">Dia {entry.day}</p>
                <p className="mt-1 whitespace-pre-line text-[var(--text-secondary)]">{entry.report}</p>
              </li>
            ))}
          </ol>
        )}
      </details>
    </section>
  );
}
