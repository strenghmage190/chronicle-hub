"use client";

import type { AssimilationObjectiveClock } from "@/lib/systems/assimilationRollSymbols";
import { useEffect, useRef, useState } from "react";
import { doc, onSnapshot, runTransaction, serverTimestamp } from "firebase/firestore";
import { Plus, Trash2 } from "lucide-react";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Modal } from "@/components/ui/Modal";
import { AssimilationGlyph } from "@/components/dice/AssimilationGlyph";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { ORDEM_BRAND_ASSETS } from "@/lib/systems/ordemAssets";
import { safeUuid } from "@/lib/utils";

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

const ASSIMILATION_COMPLICATIONS = [
  {
    cost: 1,
    title: "Complicação Menor",
    desc: "Ruído atrai atenção, ferramenta emperra ou posição piora na cena.",
  },
  {
    cost: 2,
    title: "Desgaste & Suprimento",
    desc: "Perda de recurso/munição, dano leve (1) ou bloqueio de rota segura.",
  },
  {
    cost: 3,
    title: "Ameaça Imediata",
    desc: "Surge um perigo biológico ativo ou o Assimilador força um Teste de Assimilação.",
  },
  {
    cost: 5,
    title: "Crise de Colapso",
    desc: "Evento maior transforma o cenário; todos os Infectados sentem o micélio pulsar.",
  },
];

export function SessionTensionView({ system, value, setValue, adjust, busy, onOpenComplications, children }: {
  system: TensionSystem;
  value: number;
  setValue: (value: number) => void;
  adjust: (delta: number) => void;
  busy?: boolean;
  onOpenComplications?: () => void;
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
  const label = assimilation ? "Banco de Pressão (Corujas)" : "Domínio e Máscara";
  return (
    <section aria-label={label} className={"session-tension space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4"}>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className={`font-display flex items-center gap-2 text-lg ${assimilation ? "" : "flex-auto"}`}>
          {assimilation && <AssimilationGlyph kind="pressao" />}
          {label}
        </h2>
        {assimilation && onOpenComplications ? (
          <button
            type="button"
            onClick={onOpenComplications}
            className="btn-ghost-glass min-h-9 rounded-lg px-2.5 text-xs font-semibold text-[var(--text-secondary)]"
          >
            Complicações
          </button>
        ) : null}
        <button type="button" className="btn-ghost-glass min-h-11 min-w-11 rounded-md" disabled={busy || value <= 0}
          onClick={() => adjust(-1)} aria-label={assimilation ? "Gastar 1 Coruja" : "Reduzir tensão do domínio"}>−</button>
        <strong className="font-mono-num tabular-nums" role="status">{value}/10</strong>
        <button type="button" className="btn-ghost-glass min-h-11 min-w-11 rounded-md" disabled={busy || value >= 10}
          onClick={() => adjust(1)} aria-label={assimilation ? "Adicionar 1 Coruja" : "Aumentar tensão do domínio"}>+</button>
      </div>
      {assimilation ? (
        <div className="as-owls" role="group" aria-label="Ajustar banco de Pressão">
          {Array.from({ length: 10 }, (_, index) => {
            const next = index + 1 === value ? index : index + 1;
            return (
              <button
                key={index}
                type="button"
                disabled={busy}
                aria-pressed={index < value}
                aria-label={`Coruja ${index + 1} · definir ${next} de 10`}
                onClick={() => setValue(next)}
              >
                <AssimilationGlyph kind="pressao" />
              </button>
            );
          })}
        </div>
      ) : (
        <div aria-hidden="true" className="grid grid-cols-10 gap-1">
          {Array.from({ length: 10 }, (_, index) => <span key={index} className="h-1.5 rounded-sm bg-[var(--border)] data-[filled=true]:bg-[var(--accent-muted)]" data-filled={index < value} />)}
        </div>
      )}
      {children}
    </section>
  );
}

export function SessionTension({ campaignId, system }: {
  campaignId: string;
  system: TensionSystem;
}) {
  const [value, setValue] = useState(0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [complicationsOpen, setComplicationsOpen] = useState(false);
  const [clocks, setClocks] = useState<AssimilationObjectiveClock[]>([]);
  const [newClockTitle, setNewClockTitle] = useState("");
  const [newClockTarget, setNewClockTarget] = useState(6);
  const valueRef = useRef(0);
  const clocksRef = useRef<AssimilationObjectiveClock[]>([]);
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());
  const clockQueueRef = useRef<Promise<void>>(Promise.resolve());
  const key = stateKeys[system];
  const max = system === "ordem_paranormal" ? membrane.length - 1 : 10;

  useEffect(() => onSnapshot(
    doc(requireFirebaseDb(), "campaigns", campaignId, "liveState", key),
    snap => {
      const next = snap.data()?.value ?? 0;
      valueRef.current = next;
      setValue(next);
      setReady(true);
    },
    err => setError(formatFirebaseError(err)),
  ), [campaignId, key]);

  useEffect(() => {
    if (system !== "assimilacao") return;
    return onSnapshot(
      doc(requireFirebaseDb(), "campaigns", campaignId, "liveState", "assimilationClocks"),
      snap => {
        const raw = snap.data()?.items;
        const next = Array.isArray(raw) ? raw : [];
        clocksRef.current = next;
        setClocks(next);
      },
      err => setError(formatFirebaseError(err)),
    );
  }, [campaignId, system]);

  function write(change: (current: number) => number) {
    if (!ready) return;
    setError("");
    const prevValue = valueRef.current;
    const optimistic = Math.max(0, Math.min(max, change(prevValue)));
    valueRef.current = optimistic;
    setValue(optimistic);

    writeQueueRef.current = writeQueueRef.current.then(async () => {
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
      }
    });
  }

  function writeClocks(update: (current: AssimilationObjectiveClock[]) => AssimilationObjectiveClock[]) {
    setError("");
    const nextClocks = update(clocksRef.current);
    clocksRef.current = nextClocks;
    setClocks(nextClocks);

    clockQueueRef.current = clockQueueRef.current.then(async () => {
      try {
        const db = requireFirebaseDb();
        const ref = doc(db, "campaigns", campaignId, "liveState", "assimilationClocks");
        await runTransaction(db, async transaction => {
          const snapshot = await transaction.get(ref);
          const current = Array.isArray(snapshot.data()?.items) ? snapshot.data()!.items as AssimilationObjectiveClock[] : [];
          transaction.set(ref, { items: update(current), updatedAt: serverTimestamp() });
        });
      } catch (err) {
        setError(formatFirebaseError(err));
      }
    });
  }

  const handleAddClock = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newClockTitle.trim();
    if (!title) return;
    setNewClockTitle("");
    writeClocks((curr) => [
      ...curr,
      { id: safeUuid(), title, successes: 0, target: newClockTarget, pressures: 0 },
    ]);
  };

  return (
    <div className="space-y-2">
      <SessionTensionView
        system={system}
        value={value}
        busy={!ready}
        setValue={next => write(() => next)}
        adjust={delta => write(current => current + delta)}
        onOpenComplications={system === "assimilacao" ? () => setComplicationsOpen(true) : undefined}
      >
        {system === "assimilacao" && (
          <div className="space-y-3 pt-1">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/55 p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Testes de Objetivo (Relógios Coletivos)
                </h3>
                <form onSubmit={(e) => void handleAddClock(e)} className="flex flex-wrap items-center gap-1.5">
                  <input
                    type="text"
                    value={newClockTitle}
                    onChange={(e) => setNewClockTitle(e.target.value)}
                    placeholder="Ex.: Consertar o Gerador"
                    className="input-dark h-8 rounded-lg px-2.5 text-xs"
                  />
                  <div className="flex items-center gap-1">
                    {[4, 6, 8].map((t) => (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={newClockTarget === t}
                        onClick={() => setNewClockTarget(t)}
                        className={`font-mono-num h-8 rounded-lg border px-2 text-[11px] font-semibold ${
                          newClockTarget === t
                            ? "border-[var(--assim-moss)] bg-[var(--assim-moss)]/25 text-[var(--text-primary)]"
                            : "border-[var(--border)] text-[var(--text-muted)]"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <button
                    type="submit"
                    disabled={!newClockTitle.trim()}
                    className="btn-accent inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" /> Relógio
                  </button>
                </form>
              </div>

              {clocks.length === 0 ? (
                <p className="text-[11px] text-[var(--text-muted)]">
                  Nenhum objetivo ativo. Crie um relógio para acompanhar Joaninhas (sucessos) e Corujas (pressões) do grupo.
                </p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {clocks.map((clock) => {
                    const done = clock.successes >= clock.target;
                    return (
                      <div
                        key={clock.id}
                        className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)]/80 p-2.5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[var(--text-primary)]">
                              {clock.title}
                            </p>
                            <p className="font-mono-num text-[11px] text-[var(--text-secondary)]">
                              <span className={done ? "text-lime-300 font-bold" : undefined}>
                                {clock.successes}/{clock.target} Joaninhas
                              </span>
                              {" · "}
                              <span className="text-rose-300">{clock.pressures} Corujas</span>
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label={`Remover relógio ${clock.title}`}
                            onClick={() => void writeClocks((curr) => curr.filter((c) => c.id !== clock.id))}
                            className="rounded p-1 text-[var(--text-muted)] hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${clock.target}, minmax(0, 1fr))` }}>
                          {Array.from({ length: clock.target }, (_, idx) => (
                            <span
                              key={idx}
                              className={`h-2 rounded-sm ${
                                idx < clock.successes
                                  ? "bg-[#52b788] shadow-[0_0_6px_rgba(82,183,136,0.45)]"
                                  : "bg-[var(--border)]"
                              }`}
                            />
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                          <div className="flex items-center gap-1">
                            <AssimilationGlyph kind="sucesso" />
                            <button
                              type="button"
                              disabled={clock.successes <= 0}
                              onClick={() =>
                                void writeClocks((curr) =>
                                  curr.map((c) => (c.id === clock.id ? { ...c, successes: Math.max(0, c.successes - 1) } : c))
                                )
                              }
                              className="rounded border border-[var(--border)] px-2 py-0.5 disabled:opacity-40"
                            >
                              −1
                            </button>
                            <button
                              type="button"
                              disabled={clock.successes >= clock.target}
                              onClick={() =>
                                void writeClocks((curr) =>
                                  curr.map((c) => (c.id === clock.id ? { ...c, successes: Math.min(c.target, c.successes + 1) } : c))
                                )
                              }
                              className="rounded border border-[var(--assim-moss)]/50 bg-[var(--assim-moss)]/20 px-2 py-0.5 font-semibold disabled:opacity-40"
                            >
                              +1 Joaninha
                            </button>
                          </div>

                          <div className="flex items-center gap-1">
                            <AssimilationGlyph kind="pressao" />
                            <button
                              type="button"
                              disabled={clock.pressures <= 0}
                              onClick={() =>
                                void writeClocks((curr) =>
                                  curr.map((c) => (c.id === clock.id ? { ...c, pressures: Math.max(0, c.pressures - 1) } : c))
                                )
                              }
                              className="rounded border border-[var(--border)] px-2 py-0.5 disabled:opacity-40"
                            >
                              −1
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void writeClocks((curr) =>
                                  curr.map((c) => (c.id === clock.id ? { ...c, pressures: c.pressures + 1 } : c))
                                )
                              }
                              className="rounded border border-rose-500/40 bg-rose-950/35 px-2 py-0.5 font-semibold text-rose-200"
                            >
                              +1 Coruja
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </SessionTensionView>

      {system === "assimilacao" && (
        <Modal
          open={complicationsOpen}
          onClose={() => setComplicationsOpen(false)}
          title="Complicações — Banco de Pressão"
          subtitle={`Corujas acumuladas: ${value}/10`}
        >
          <div className="space-y-2.5">
            {ASSIMILATION_COMPLICATIONS.map((item) => (
              <div
                key={item.cost}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/70 p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    <AssimilationGlyph kind="pressao" /> {item.cost} Coruja{item.cost > 1 ? "s" : ""} · {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{item.desc}</p>
                </div>
                <button
                  type="button"
                  disabled={!ready || value < item.cost}
                  onClick={() => {
                    write((curr) => curr - item.cost);
                    setComplicationsOpen(false);
                  }}
                  className="btn-danger rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                >
                  Gastar {item.cost}
                </button>
              </div>
            ))}
          </div>
        </Modal>
      )}
      {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
    </div>
  );
}
