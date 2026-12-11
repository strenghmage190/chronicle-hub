"use client";

import { useEffect, useRef, useState } from "react";
import { doc, onSnapshot, runTransaction, serverTimestamp } from "firebase/firestore";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { AssimilationEventDeck } from "@/components/dice/AssimilationEventDeck";
import { AssimilationGlyph } from "@/components/dice/AssimilationGlyph";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { logSecretDiceRoll } from "@/lib/firebase/dice";
import { ORDEM_BRAND_ASSETS } from "@/lib/systems/ordemAssets";

const membrane = [
  { label: "Intacta", effect: "A Realidade mantém o Outro Lado isolado." },
  { label: "Estável", effect: "A barreira resiste, embora o paranormal já possa deixar vestígios." },
  { label: "Danificada", effect: "Manifestações paranormais encontram passagem." },
  { label: "Arruinada", effect: "A barreira oferece pouca resistência ao Outro Lado." },
  { label: "Rompida", effect: "A Membrana cedeu. Entidades e anomalias invadem a realidade sem filtro." },
];

const fractures = [
  "M32 0 38 19 31 28 43 34 38 52 49 64 47 80",
  "M31 28 21 34 14 29 0 40 M43 34 59 22 72 26 84 12 100 15 M38 52 24 61 13 58 0 67",
  "M38 19 49 9 50 0 M59 22 62 7 75 0 M43 34 60 45 66 60 90 65 100 73 M38 52 42 73 32 80 M21 34 14 44 3 47",
  "M0 12 22 20 38 19 M100 32 76 38 59 22 M50 42 64 56 88 80 M18 80 28 60 38 52 M72 26 85 45 100 50",
];

type TensionSystem = "ordem_paranormal" | "assimilacao" | "vtm_v20";
const stateKeys: Record<TensionSystem, string> = {
  ordem_paranormal: "membrane",
  assimilacao: "collapsePressure",
  vtm_v20: "domainTension",
};

export function SessionTensionView({ system, value, setValue, adjust, busy, children }: {
  system: TensionSystem;
  value: number;
  setValue: (value: number) => void;
  adjust: (delta: number) => void;
  busy?: boolean;
  children?: React.ReactNode;
}) {
  if (system === "ordem_paranormal") {
    const state = membrane[value] ?? membrane[0];
    return (
      <section aria-label="Estado da Membrana" className="ordem-membrane space-y-2 rounded-xl border p-4" data-state={value}>
        <div className="ordem-membrane-glass relative overflow-hidden rounded-lg border px-3 py-2.5">
          <img
            src={ORDEM_BRAND_ASSETS.ordoLogo}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 h-12 w-auto -translate-y-1/2 object-contain opacity-15"
          />
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 80" preserveAspectRatio="none" fill="none">
            {fractures.slice(0, value).map(path => <path key={path} d={path} stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
          </svg>
          <div className="relative">
            <h2 className="font-display text-lg">O Vidro da Membrana · {state.label}</h2>
            <p className="text-sm" aria-live="polite">{state.effect}</p>
          </div>
        </div>
        <fieldset disabled={busy} className="min-w-0 space-y-1.5">
          <legend className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Integridade do vidro
          </legend>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
            {membrane.map(({ label }, index) => {
              const active = index === value;
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setValue(index)}
                  className="ordem-membrane-step btn-ghost-glass flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition"
                  data-step={index}
                >
                  <span className="ordem-membrane-pip h-2 w-2 shrink-0 rounded-full" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      </section>
    );
  }

  const assimilation = system === "assimilacao";
  const label = assimilation ? "Pressão do Colapso" : "Domínio e Máscara";
  return (
    <section aria-label={label} className={"session-tension space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4"}>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-display flex flex-auto items-center gap-2 text-lg">
          {assimilation && <AssimilationGlyph kind="pressao" />}
          {label}
        </h2>
        <button type="button" className="btn-ghost-glass min-h-11 min-w-11 rounded-md" disabled={busy || value <= 0}
          onClick={() => adjust(-1)} aria-label={assimilation ? "Gastar 1 Pressão" : "Reduzir tensão do domínio"}>−</button>
        <strong className="font-mono-num tabular-nums" role="status">{value}/10</strong>
        <button type="button" className="btn-ghost-glass min-h-11 min-w-11 rounded-md" disabled={busy || value >= 10}
          onClick={() => adjust(1)} aria-label={assimilation ? "Aumentar Pressão" : "Aumentar tensão do domínio"}>+</button>
      </div>
      <div aria-hidden="true" className="grid grid-cols-10 gap-1">
        {Array.from({ length: 10 }, (_, index) => <span key={index} className="h-1.5 rounded-sm bg-[var(--border)] data-[filled=true]:bg-[var(--accent-muted)]" data-filled={index < value} />)}
      </div>
      {children}
    </section>
  );
}

export function SessionTension({ campaignId, system, uid }: {
  campaignId: string;
  system: TensionSystem;
  uid: string;
}) {
  const [value, setValue] = useState(0);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const key = stateKeys[system];
  const max = system === "ordem_paranormal" ? membrane.length - 1 : 10;
  useEffect(() => onSnapshot(
    doc(requireFirebaseDb(), "campaigns", campaignId, "liveState", key),
    snap => {
      setValue(snap.data()?.value ?? 0);
      setReady(true);
    },
    err => setError(formatFirebaseError(err)),
  ), [campaignId, key]);

  async function write(change: (current: number) => number) {
    if (!ready || pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const db = requireFirebaseDb();
      const ref = doc(db, "campaigns", campaignId, "liveState", key);
      await runTransaction(db, async transaction => {
        const snapshot = await transaction.get(ref);
        const next = Math.max(0, Math.min(max, change(snapshot.data()?.value ?? 0)));
        transaction.set(ref, { value: next, updatedAt: serverTimestamp() });
      });
    } catch (err) {
      setError(formatFirebaseError(err));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <SessionTensionView system={system} value={value} busy={!ready || busy}
        setValue={next => void write(() => next)} adjust={delta => void write(current => current + delta)}>
        {system === "assimilacao" && <AssimilationEventDeck onChoose={async event => {
          await logSecretDiceRoll(campaignId, {
            rollerUid: uid, rollerName: "Assimilador", system,
            rollType: "assim_event", label: event.title, summary: event.category,
            outcome: "event", details: { card: event.code },
          });
        }} />}
      </SessionTensionView>
      {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
    </div>
  );
}
