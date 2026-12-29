"use client";

import {
  ArrowUpRight, BookOpen, ChevronDown, Hourglass, Minus, Plus, RotateCcw,
  Search, SlidersHorizontal, Swords, Users, X,
} from "lucide-react";
import { VisitedPanel } from "./VisitedPanel";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Modal } from "@/components/ui/Modal";
import Link from "next/link";
import {
  calcOrdemPdMax,
  normalizeOrdemData,
  type OrdemElement,
  type OrdemResourceField,
} from "@/lib/systems/ordem";
import {
  ORDEM_CONDITIONS,
  ORDEM_DIFFICULTY_TABLE,
  ORDEM_INTERLUDE_ACTIONS,
  ORDEM_MEMBRANE_RULES,
  ORDEM_REST_CONDITIONS,
} from "@/lib/systems/ordemRules";
import { cn } from "@/lib/utils";
import type { CharacterData } from "@/lib/v5/types";
import { computeOrdemVitalStatus } from "../character/ordemSheetHelpers";
import {advanceGammaGroup} from "@/lib/firebase/gamma";
import {readOrdemDossier} from "../character/ordemDossierData";
import type {Phase} from "../character/gamma";
import "./ordem-desk.css";

function GammaDesk({agents,cid}:{agents:CharacterData[];cid:string}){
 const [status,setStatus]=useState("");
 const roster=agents.filter(a=>a.systemData?.ordemEdition==="vigilia").map(a=>({id:a.id,name:a.name,...readOrdemDossier(a,"vigilia")}));
 if(!roster.length)return null;
 const pending=roster.some(a=>a.gamma.pending);
 async function end(phase:Phase){
 if(!confirm("Encerrar "+phase+" para "+roster.length+" agente(s) Gamma?"))return;
 setStatus("Salvando…");
 try{await advanceGammaGroup(cid,roster.map(a=>({id:a.id,rev:a.gamma.rev})),phase);setStatus("Atualizado.")}
 catch{setStatus("Não foi possível avançar. Confira as permissões e os testes pendentes.")}
 }
 return <section className="ordem-desk-panel space-y-2 p-3">
 <h3>Contos da Vigília · Gamma</h3>
 {roster.map(({id,name,meters,gamma:g,pdLimit})=><p key={id}>{name} · PV {meters.pv}/{meters.pvMax} · PD {meters.pd}/{pdLimit} · Cena {g.scene} / Rodada {g.round} {g.pending?"· Teste em andamento":""}</p>)}
 <div className="flex flex-wrap gap-2">{(["rodada","cena","missão","descanso"] as const).map(p=><button key={p} disabled={pending||status==="Salvando…"} className="ordem-desk-btn px-3 py-2" onClick={()=>end(p)}>Encerrar {p}</button>)}</div>
 <small role="status">{pending?"Resolva os testes antes de avançar.":status}</small>
 </section>
}

interface OrdemDeskProps {
  cid: string;
  uid: string;
  edition?: "arquivo" | "vigilia" | "legado";
  characters: CharacterData[];
  onAdjustOrdem: (
    charId: string,
    field: OrdemResourceField,
    delta: number
  ) => void;
  combat: boolean;
  initiative: ReactNode;
  investigation: (drafts: ClueItem[]) => ReactNode;
  onOpenForge: () => void;
}

interface InitiativeEntry {
  id: string;
  name: string;
  init: number;
  kind: "agent" | "threat";
  charId?: string;
  reactionUsed?: boolean;
}

interface ThreatCardData {
  id: string;
  name: string;
  element: Exclude<OrdemElement, "Nenhum">;
  pvCurrent: number;
  pvMax: number;
  defense: number;
  disturbingDt: number;
  disturbingDmg: string;
  resistances: string;
  enigmaResolved: boolean;
}

interface ClueItem {
  id: string;
  title: string;
  location: string;
  revealed: boolean;
}

interface OrdemDeskState {

  urgencyCurrent: number;
  urgencyMax: number;
  agentConditions: Record<string, string[]>;
  initiative: InitiativeEntry[];
  turnIndex: number;
  threats: ThreatCardData[];
  clues: ClueItem[];
  quickTab: "condicoes" | "dts" | "interludio" | "paranormal";
}

function defaultState(): OrdemDeskState {
  return {

    urgencyCurrent: 1,
    urgencyMax: 4,
    agentConditions: {},
    initiative: [],
    turnIndex: 0,
    threats: [],
    clues: [],
    quickTab: "condicoes",
  };
}

export default function OrdemDesk({
  cid,
  uid,
  edition = "arquivo",
  characters,
  onAdjustOrdem,
  combat, initiative, investigation,
  onOpenForge,
}: OrdemDeskProps) {
  const agents = useMemo(
    () =>
      characters.filter(
        (c) => !c.system || c.system === "ordem_paranormal"
      ),
    [characters]
  );

  const storageKey = JSON.stringify(["ordem-desk-v1", uid, cid]);
  const [state, setState] = useState<OrdemDeskState>(() => {
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (raw) return { ...defaultState(), ...JSON.parse(raw) };
    } catch {
      /* ignore */
    }
    return defaultState();
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [storageKey, state]);

  const patch = (next: Partial<OrdemDeskState>) =>
    setState((prev) => ({ ...prev, ...next }));

  const [consult, setConsult] = useState(false);
  const [condSearch, setCondSearch] = useState("");
  const filteredConditions = useMemo(() => {
    const q = condSearch.trim().toLowerCase();
    if (!q) return ORDEM_CONDITIONS;
    return ORDEM_CONDITIONS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q)
    );
  }, [condSearch]);

  return (
    <div className="ordem-desk" data-ordem-edition={edition} data-scene={combat ? "combate" : "investigacao"}>
      <div className="ordem-layout">
        <section className="ordem-team ordem-desk-panel" aria-label="Minifichas dos agentes">
          <h2 className="ordem-desk-header-bar">
            <Users size={16} aria-hidden /> Equipe em campo <span>{agents.length}</span>
          </h2>
          <div className="chronicle-scroll ordem-agents">
            <GammaDesk key={cid} agents={agents} cid={cid}/>
            {agents.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                Nenhum agente de Ordem Paranormal cadastrado nesta mesa.
              </p>
            ) : (
              agents.filter(char=>char.systemData?.ordemEdition!=="vigilia").map((char) => {
                const ord = normalizeOrdemData(char.systemData);
                const usePd = Boolean(ord.optionalRules?.determinationPoints);
                const pdMax = ord.pdMax ?? calcOrdemPdMax(ord.classe, ord.nex, ord.attributes.pre, ord.survivorStage ?? 1);
                const pdCurrent = ord.pdCurrent ?? pdMax;
                const vitals = computeOrdemVitalStatus({
                  pvCurrent: ord.pvCurrent,
                  pvMax: ord.pvMax,
                  sanCurrent: ord.sanCurrent,
                  sanMax: ord.sanMax,
                  pdCurrent,
                  pdMax,
                  usePd,
                });
                const resources = [
                  { field: "pv", label: "PV", value: ord.pvCurrent, max: ord.pvMax },
                  usePd
                    ? { field: "pd" as const, label: "PD", value: pdCurrent, max: pdMax }
                    : { field: "san" as const, label: "SAN", value: ord.sanCurrent, max: ord.sanMax },
                  ...(!usePd ? [{ field: "pe" as const, label: "PE", value: ord.peCurrent, max: ord.peMax }] : []),
                ] as const;
                const condIds = state.agentConditions[char.id] ?? [];

                return (
                  <div
                    key={char.id}
                    className={cn(
                      "ordem-record space-y-2 border-s-2 p-2.5",
                      vitals.isDying || vitals.isMaddening
                        ? "border-red-500/65"
                        : "border-[var(--border)]"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/c/${cid}/characters/${char.id}`}
                          className="font-display text-base font-bold text-[var(--text-primary)] hover:text-[var(--accent-muted)]"
                        >
                          {char.name} <ArrowUpRight size={14} className="inline" aria-hidden />
                        </Link>
                        <p className="font-mono-num text-xs text-[var(--text-secondary)]">
                          {ord.classe} ·{" "}
                          {ord.classe === "Sobrevivente"
                            ? `Est. ${ord.survivorStage ?? 1}`
                            : `${ord.nex}% NEX`}{" "}
                          · <span className="whitespace-nowrap">DEF {ord.defense}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1">
                        {vitals.isDying ? (
                          <span className="ordem-typewriter rounded-[var(--radius-control)] bg-red-600 px-1.5 py-0.5 text-xs font-bold uppercase text-white">
                            Morrendo
                          </span>
                        ) : vitals.isBloodied ? (
                          <span className="ordem-typewriter rounded-[var(--radius-control)] border border-rose-500/60 bg-rose-950/60 px-1.5 py-0.5 text-xs font-bold uppercase text-rose-200">
                            Machucado
                          </span>
                        ) : null}
                        {vitals.isMaddening ? (
                          <span className="ordem-typewriter rounded-[var(--radius-control)] bg-indigo-600 px-1.5 py-0.5 text-xs font-bold uppercase text-white">
                            Enlouquecendo
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <details className="ordem-adjust">
                      <summary title="Ajustar recursos e condições">
                        <span className="sr-only">Ajustar recursos e condições de {char.name}</span>
                        <span className="ordem-adjust-title"><SlidersHorizontal size={16} aria-hidden /> Ajustes</span>
                        {resources.map(r => (
                          <span key={r.field} className="font-mono-num" data-resource={r.field}>
                            {r.label} <strong>{r.value}/{r.max}</strong>
                            <span className="ordem-meter" aria-hidden="true">
                              <span style={{ width: `${r.max > 0 ? Math.min(100, Math.max(0, r.value / r.max * 100)) : 0}%` }} />
                            </span>
                          </span>
                        ))}
                        <ChevronDown size={17} aria-hidden />
                        {!!condIds.length && <span className="ordem-condition-list">
                          {condIds.map(id => ORDEM_CONDITIONS.find(c => c.id === id)?.name ?? id).join(" · ")}
                        </span>}
                      </summary>
                      <div className="ordem-agent-vitals font-mono-num">
                        {resources.map(({ field, label, value, max }) => (
                          <div key={field} data-resource={field} role="group" aria-label={`${label} de ${char.name}`}>
                            <span>{label} <strong>{value}/{max}</strong></span>
                            {[-1, 1].map(delta => (
                              <button
                                key={delta}
                                type="button"
                                title={`${delta > 0 ? "+" : "−"}1 ${label}`}
                                aria-label={`${delta > 0 ? "Adicionar" : "Remover"} ${Math.abs(delta)} ${label} de ${char.name}`}
                                onClick={() => onAdjustOrdem(char.id, field, delta)}
                              >
                                {delta > 0 ? <Plus size={17} aria-hidden /> : <Minus size={17} aria-hidden />}
                              </button>
                            ))}
                          </div>
                        ))}
                      </div>

                      {/* Condições Oficiais */}
                      <div className="flex flex-wrap items-center gap-1.5 border-t border-dashed border-[var(--border)] pt-1.5">
                        {condIds.map((cidKey) => {
                          const cond = ORDEM_CONDITIONS.find((c) => c.id === cidKey);
                          if (!cond) return null;
                          return (
                            <button
                              key={cidKey}
                              type="button"
                              title={`${cond.summary} (clique para remover)`}
                              onClick={() =>
                                patch({
                                  agentConditions: {
                                    ...state.agentConditions,
                                    [char.id]: condIds.filter((x) => x !== cidKey),
                                  },
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-amber-400/45 bg-amber-950/40 px-1.5 py-0.5 text-xs font-semibold text-amber-200 hover:border-red-400"
                            >
                              {cond.name}
                              <X className="h-2.5 w-2.5" />
                            </button>
                          );
                        })}

                        <select
                          aria-label={`Adicionar condição em ${char.name}`}
                          value=""
                          onChange={(e) => {
                            const val = e.target.value;
                            if (!val || condIds.includes(val)) return;
                            patch({
                              agentConditions: {
                                ...state.agentConditions,
                                [char.id]: [...condIds, val],
                              },
                            });
                          }}
                          className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-xs text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
                        >
                          <option value="">+ Condição local</option>
                          {ORDEM_CONDITIONS.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </details>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="ordem-scene" aria-label={combat ? "Cena de combate" : "Cena de investigação"}>
          <div className="ordem-command">
            {combat ? (
              <button type="button" className="ordem-desk-btn" onClick={onOpenForge}>
                <Swords size={17} aria-hidden /> Forja de ameaças
              </button>
            ) : (
                <div className="ordem-urgency">
                  <span className="ordem-typewriter"><Hourglass size={15} aria-hidden />{state.urgencyCurrent === state.urgencyMax ? "Urgência esgotada" : "Urgência"}</span>
                  <div role="group" aria-label="Rodada de urgência">
                    {Array.from({ length: state.urgencyMax }, (_, i) => {
                      const filled = i < state.urgencyCurrent;
                      return (
                        <button
                          key={i}
                          type="button"
                          aria-label={`Rodada de urgência ${i + 1}`}
                          onClick={() => patch({ urgencyCurrent: i + 1 })}
                          aria-pressed={filled}
                        >
                          {i + 1}
                        </button>
                      );
                    })}
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[var(--text-primary)]">
                    {state.urgencyCurrent}/{state.urgencyMax}
                  </span>
                  <button
                    type="button"
                    aria-label={state.urgencyMax === 8 ? "Voltar ao limite de 2 rodadas" : "Aumentar limite de urgência"}
                    onClick={() =>
                      patch({
                        urgencyMax: state.urgencyMax >= 8 ? 2 : state.urgencyMax + 1,
                        urgencyCurrent: Math.min(state.urgencyCurrent, state.urgencyMax >= 8 ? 2 : state.urgencyMax + 1),
                      })
                    }
                    title={state.urgencyMax === 8 ? "Voltar a 2 rodadas" : "Aumentar limite de urgência"}
                  >
                    {state.urgencyMax === 8 ? <RotateCcw size={16} aria-hidden /> : <Plus size={16} aria-hidden />}
                  </button>
                </div>
            )}
            <button type="button" className="ordem-desk-btn" onClick={() => setConsult(true)}>
              <BookOpen size={17} aria-hidden /> Consulta rápida
            </button>
          </div>
          <div hidden={combat}>
            <VisitedPanel active={!combat}>{investigation(state.clues)}</VisitedPanel>
          </div>
          <div hidden={!combat}>
            <VisitedPanel active={combat}>{initiative}</VisitedPanel>
            {(state.initiative.length > 0 || state.threats.length > 0) && (
              <details className="ordem-archive">
                <summary>Arquivo local · Somente o Mestre</summary>
                <ol>{state.initiative.map(item => <li key={item.id}>{item.init} · {item.name}</li>)}</ol>
                {state.threats.map(t => <p key={t.id}>{t.name} · {t.element} · PV {t.pvCurrent}/{t.pvMax} · DEF {t.defense} · Presença DT {t.disturbingDt} · {t.disturbingDmg} SAN · {t.resistances} · Enigma {t.enigmaResolved ? "resolvido" : "pendente"}</p>)}
              </details>
            )}
          </div>
        </section>
      </div>
      <Modal open={consult} title="Consulta rápida" onClose={() => setConsult(false)}>
        <section className="ordem-desk">

          <div className="flex flex-wrap gap-1 border-b border-[var(--border)] bg-[var(--bg-base)]/70 p-2">
            {(
              [
                { id: "condicoes", label: "Condições" },
                { id: "dts", label: "DTs" },
                { id: "interludio", label: "Interlúdio" },
                { id: "paranormal", label: "Paranormal" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={state.quickTab === tab.id}
                data-active={state.quickTab === tab.id}
                onClick={() => patch({ quickTab: tab.id })}
                className="ordem-desk-btn border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-bold uppercase text-[var(--text-secondary)]"
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 space-y-2.5 p-3">
            {state.quickTab === "condicoes" ? (
              <div className="space-y-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="search"
                    value={condSearch}
                    onChange={(e) => setCondSearch(e.target.value)}
                    placeholder="Buscar condição (ex.: Abalado, Sangrando)..."
                    className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] py-1.5 pr-2.5 pl-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div className="chronicle-scroll max-h-60 space-y-1 overflow-y-auto pr-1">
                  {filteredConditions.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/70 px-2.5 py-1.5 text-xs"
                    >
                      <strong className="text-[var(--text-primary)]">{c.name}:</strong>{" "}
                      <span className="text-[var(--text-secondary)]">{c.summary}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {state.quickTab === "dts" ? (
              <div className="space-y-2">
                {ORDEM_DIFFICULTY_TABLE.map((row) => (
                  <div
                    key={row.dt}
                    className="flex items-start justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/70 px-2.5 py-1.5 text-xs"
                  >
                    <div>
                      <strong className="text-[var(--text-primary)]">{row.label}</strong>
                      <p className="text-xs text-[var(--text-muted)]">{row.example}</p>
                    </div>
                    <span className="font-mono-num shrink-0 rounded-[var(--radius-control)] border border-[var(--accent)]/45 bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-bold text-[var(--text-primary)]">
                      DT {row.dt}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            {state.quickTab === "interludio" ? (
              <div className="space-y-2 text-xs">
                <div className="grid grid-cols-2 gap-1.5">
                  {ORDEM_REST_CONDITIONS.map((cond) => (
                    <div
                      key={cond.id}
                      className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/70 px-2 py-1.5"
                    >
                      <strong className="text-[var(--text-primary)]">
                        {cond.label} ({cond.multiplierLabel})
                      </strong>
                      <p className="text-[var(--text-muted)]">{cond.desc}</p>
                    </div>
                  ))}
                </div>
                <div className="space-y-1">
                  {ORDEM_INTERLUDE_ACTIONS.map((act) => (
                    <div
                      key={act.id}
                      className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/60 px-2 py-1"
                    >
                      <strong className="text-[var(--text-primary)]">{act.label}:</strong>{" "}
                      <span className="text-[var(--text-secondary)]">{act.summary}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {state.quickTab === "paranormal" ? (
              <div className="space-y-2 text-xs">
                <div className="rounded-[var(--radius-control)] border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-2.5">
                  <strong className="text-[var(--text-primary)]">
                    Custo do Paranormal (Ocultismo DT 20 + PE gastos)
                  </strong>
                  <p className="mt-0.5 text-[var(--text-secondary)]">
                    Falhar faz perder <span className="font-mono-num">PE gastos</span> em SAN. Falhar por 5+ também reduz SAN Máxima em 1.
                  </p>
                </div>
                <div className="space-y-1">
                  {ORDEM_MEMBRANE_RULES.map((m) => (
                    <div
                      key={m.state}
                      className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/70 px-2.5 py-1.5"
                    >
                      <strong className="text-[var(--text-primary)]">
                        Membrana {m.label}:
                      </strong>{" "}
                      <span className="text-[var(--text-secondary)]">{m.summary}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </Modal>
    </div>
  );
}
