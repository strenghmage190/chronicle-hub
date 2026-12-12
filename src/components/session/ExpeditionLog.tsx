"use client";

import type { FormEvent } from "react";
import { appendExpeditionStop, recordExpedition } from "@/lib/firebase/expeditions";
import {
  describeCargo, emptyCargo, MAX_EXPEDITION_STOPS, tallyExpedition, type Expedition, type ExpeditionReport,
} from "@/lib/systems/expedition";
import { REFUGIO_RESERVE_TYPE_META } from "@/lib/systems/groupSheet";
import { safeUuid } from "@/lib/utils";
import { useSceneAction } from "./useSceneAction";

const field = "input-dark min-h-11 w-full min-w-0 rounded-[var(--radius-control)] px-2 text-sm";
const button = "min-h-11 rounded-[var(--radius-control)] px-3 text-sm font-semibold";

function readReport(form: HTMLFormElement): ExpeditionReport {
  const values = new FormData(form);
  const consumed = emptyCargo();
  const found = emptyCargo();
  for (const { key } of REFUGIO_RESERVE_TYPE_META) {
    consumed[key] = Number(values.get(`spent-${key}`));
    found[key] = Number(values.get(`found-${key}`));
  }
  return { consumed, found, wounds: String(values.get("wounds") ?? "").trim() };
}

function ReportFields({ maxLength }: { maxLength: number }) {
  return (
    <div className="grid gap-2">
      <div className="grid grid-cols-[minmax(0,1fr)_5.5rem_5.5rem] items-center gap-x-2 gap-y-1.5 text-xs sm:grid-cols-[minmax(0,1fr)_7rem_7rem]">
        <span>Reserva</span><span>Gastos</span><span>Achados</span>
        {REFUGIO_RESERVE_TYPE_META.map(({ key, label }) => (
          <div key={key} className="col-span-3 grid grid-cols-subgrid items-center">
            <span className="break-words">{label}</span>
            <input type="number" min={0} max={999} className={field} name={`spent-${key}`} aria-label={`Gastos de ${label}`} />
            <input type="number" min={0} max={999} className={field} name={`found-${key}`} aria-label={`Achados de ${label}`} />
          </div>
        ))}
      </div>
      <label className="block space-y-1 text-sm">
        <span>Ferimentos e ocorrências</span>
        <textarea name="wounds" rows={2} maxLength={maxLength} className={`${field} py-2`} />
      </label>
    </div>
  );
}

export function ExpeditionLog({ trip, campaignId, sheetId, uid, onReturned }: {
  trip: Expedition;
  campaignId: string;
  sheetId: string;
  uid?: string;
  onReturned?: () => void;
}) {
  const { busy, error, run } = useSceneAction();
  const stops = trip.stops ?? [];
  const away = trip.status === "away";
  let totals: ReturnType<typeof tallyExpedition> | null = null;
  let invalidLog = false;
  if (away) {
    try {
      totals = tallyExpedition(trip);
    } catch {
      invalidLog = true;
    }
  }

  function saveStop(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const title = String(new FormData(form).get("title") ?? "").trim();
    const report = readReport(form);
    void run(async () => {
      await appendExpeditionStop(campaignId, sheetId, trip.id, { id: safeUuid(), title, ...report });
      form.reset();
    });
  }

  function finish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!uid) return;
    const report = readReport(event.currentTarget);
    void run(async () => {
      await recordExpedition(campaignId, sheetId, uid, trip, report);
      onReturned?.();
    });
  }

  return (
    <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] p-3 text-sm">
      <div className="space-y-1">
        <p className="break-words text-[var(--text-secondary)]">Equipe · {trip.party.map(({ name }) => name).join(", ")}</p>
        {totals && <p role="status" className="font-mono-num text-xs">Saldo em campo · {describeCargo(totals.remaining) || "sem carga"}</p>}
        {!away && trip.consumed && trip.found && <p className="text-xs">
          Total gasto · {describeCargo(trip.consumed) || "nenhum"}<br />
          Total encontrado · {describeCargo(trip.found) || "nenhum"}
        </p>}
      </div>
      {stops.length > 0 && (
        <ol className="space-y-2">
          {stops.map((stop, index) => (
            <li key={stop.id} className="break-words rounded-[var(--radius-control)] border border-[var(--border)] p-2">
              <h4 className="font-display text-sm">{index + 1}. {stop.title}</h4>
              <p className="text-xs text-[var(--text-secondary)]">Gastos · {describeCargo(stop.consumed) || "nenhum"}</p>
              <p className="text-xs text-[var(--text-secondary)]">Achados · {describeCargo(stop.found) || "nenhum"}</p>
              {stop.wounds && <p className="mt-1 whitespace-pre-wrap">{stop.wounds}</p>}
            </li>
          ))}
        </ol>
      )}
      {!away && trip.wounds && <p className="break-words whitespace-pre-wrap">{trip.wounds}</p>}
      {uid && away && (
        <>
          {stops.length < MAX_EXPEDITION_STOPS && (
            <details>
              <summary className="min-h-11 cursor-pointer content-center font-semibold">Registrar parada</summary>
              <form onSubmit={saveStop}>
                <fieldset disabled={busy} className="space-y-2">
                  <label className="block space-y-1">
                    <span>Local da parada</span>
                    <input name="title" className={field} required maxLength={120} />
                  </label>
                  <ReportFields maxLength={500} />
                  <button type="submit" className={`btn-ghost-glass ${button}`}>Salvar parada</button>
                </fieldset>
              </form>
            </details>
          )}
          <details>
            <summary className="min-h-11 cursor-pointer content-center font-semibold">Registrar retorno</summary>
            <form onSubmit={finish}>
              <fieldset disabled={busy} className="space-y-2">
                <p className="text-xs text-[var(--text-secondary)]">Preencha só o que aconteceu depois da última parada.</p>
                <ReportFields maxLength={2000} />
                <button type="submit" className={`btn-accent ${button}`}>Confirmar retorno e atualizar reservas</button>
              </fieldset>
            </form>
          </details>
        </>
      )}
      {(error || invalidLog) && <p role="alert" className="text-sm text-rose-300">
        {error || "Os gastos registrados excedem a carga disponível."}
      </p>}
    </div>
  );
}
