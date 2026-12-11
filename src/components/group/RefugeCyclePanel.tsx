"use client";

import { useMemo, useRef, useState } from "react";
import { Clock3, Users } from "lucide-react";
import { RefugeOrganicDivider, RefugeReserveIcon } from "@/components/group/RefugeReserveIcon";
import { REFUGIO_RESERVE_TYPE_META, type GroupSheetData, type RefugioReserveBreakdown } from "@/lib/systems/groupSheet";
import { REFUGE_ROLES } from "@/lib/systems/refugeWorkers";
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
  const workers = sheet.assimilacao.workers ?? [];
  const activeWorkers = workers.filter((w) => w.buildingId && !w.expeditionId);
  const pop = sheet.assimilacao.stats.population;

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
    <section id="balanco" aria-labelledby="refuge-cycle-title" className="space-y-3.5 p-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono-num text-[10px] font-semibold tracking-wider text-[var(--assim-moss,#52b788)] uppercase">
            Ciclo automático por setor
          </span>
          <h2 id="refuge-cycle-title" className="font-display text-lg font-semibold leading-tight">Balanço diário · Dia {day}</h2>
        </div>
        {isStoryteller && <button
          type="button"
          className="btn-accent inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-control)] px-3.5 text-xs font-semibold"
          disabled={pending || day > 9999}
          onClick={() => void submit()}
        ><Clock3 size={15} aria-hidden />{pending ? "Registrando…" : "Virar dia"}</button>}
      </div>
      <RefugeOrganicDivider />
      <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
        {REFUGIO_RESERVE_TYPE_META.map(({ key, label }) => (
          <div className="min-w-0 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/75 px-3 py-2.5" key={key}>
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
            <p className="font-mono-num mt-0.5 text-[11px] text-[var(--text-muted)]">Saldo {forecast.reserves[key]}</p>
          </div>
        ))}
      </div>
      <div className="space-y-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/60 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
            <Users size={13} className="text-[var(--assim-moss,#52b788)]" aria-hidden />
            Pessoas &amp; Equipes
          </span>
          <span className="font-mono-num text-[11px] text-[var(--text-secondary)]">
            Pop. {pop.current}/{pop.max} · {activeWorkers.length}/{workers.length} trabalhando
          </span>
        </div>
        {activeWorkers.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            Nenhum morador alocado em construções. Aloque pessoas para multiplicar a produção automática.
          </p>
        ) : (
          <ul className="flex flex-wrap gap-1.5">
            {activeWorkers.map((worker) => {
              const bld = sheet.assimilacao.buildings.find((b) => b.id === worker.buildingId);
              return (
                <li
                  key={worker.id}
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-badge)] border border-[var(--border)] bg-[var(--bg-surface)]/80 px-2 py-1 text-[11px] text-[var(--text-secondary)]"
                >
                  <strong className="text-[var(--text-primary)]">{worker.name}</strong>
                  <span>· {REFUGE_ROLES[worker.role]}</span>
                  {bld && <span className="text-[var(--text-muted)]">({bld.name})</span>}
                  {worker.skillBonus > 0 && (
                    <span className="font-mono-num font-bold text-[var(--assim-amber,#d99b26)]">+1</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {forecast.reportLines.length > 0 && (
        <ul aria-label="Previsão de ocorrências" className="space-y-1 rounded-[var(--radius-control)] border border-[var(--border)]/70 bg-[var(--bg-base)]/50 p-2.5 text-xs text-[var(--text-secondary)]">
          {forecast.reportLines.map((line, index) => <li className={/^(Fome|Sede|Abrigo)/.test(line) ? "text-amber-300" : undefined} key={`${line}:${index}`}>{line}</li>)}
        </ul>
      )}
      {isStoryteller && (
        <details open={advanceClockOnEntry || undefined} className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/50 px-3 py-1">
          <summary className="min-h-10 cursor-pointer py-2 text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase hover:text-[var(--text-primary)]">
            Ajustar virada
          </summary>
          <div className="space-y-3 pb-3 pt-1">
            <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
              <button type="button" className="btn-ghost-glass min-h-10 rounded-[var(--radius-control)] px-3 text-left" aria-pressed={skipWork} onClick={() => setSkipWork(!skipWork)}>
                {skipWork ? "Trabalho suspenso" : "Suspender trabalho"}
              </button>
              <button type="button" className="btn-ghost-glass min-h-10 rounded-[var(--radius-control)] px-3 text-left" aria-pressed={clock} onClick={() => setClock(!clock)}>
                {clock ? "Relógio In-Game: Sim" : "Avançar Relógio In-Game"}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {REFUGIO_RESERVE_TYPE_META.map(({ key, label }) => (
                <label key={key} className="flex min-w-0 flex-col justify-between text-[11px] text-[var(--text-secondary)]">
                  <span className="truncate">{label}</span>
                  <input type="number" min={-999} max={999} className="input-dark mt-1 min-h-10 w-full px-2.5 font-mono-num"
                    value={changes[key] ?? 0} onChange={(event) => setChanges({ ...changes, [key]: Number(event.target.value) })} />
                </label>
              ))}
            </div>
          </div>
        </details>
      )}
      <details className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/50 px-3 py-1">
        <summary className="min-h-10 cursor-pointer py-2 text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase hover:text-[var(--text-primary)]">
          Registro do Refúgio
        </summary>
        <div className="pb-3 pt-1">
          {logs.length === 0 ? <p className="text-xs text-[var(--text-secondary)]">Nenhum dia registrado.</p> : (
            <ol className="chronicle-scroll max-h-64 space-y-2 overflow-y-auto">
              {logs.map((entry) => (
                <li key={entry.day} className="rounded-[var(--radius-control)] border border-[var(--border)] p-3 text-xs">
                  <p className="font-display font-semibold">Dia {entry.day}</p>
                  <p className="mt-1 whitespace-pre-line text-[var(--text-secondary)]">{entry.report}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </details>
    </section>
  );
}
