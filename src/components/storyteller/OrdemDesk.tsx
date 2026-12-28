"use client";

import {
  ChevronRight,
  RotateCcw,
  Dices,
  Eye,
  EyeOff,
  Plus,
  Search,
  Swords,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { OrdemElementSymbol } from "@/components/rpg/OrdemElementSymbol";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import {
  ORDEM_ELEMENTS,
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
import { cn, safeUuid } from "@/lib/utils";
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
  characters: CharacterData[];
  onAdjustOrdem: (
    charId: string,
    field: OrdemResourceField,
    delta: number
  ) => void;
  onOpenDice: () => void;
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
  sceneMode: "investigacao" | "combate";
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
    sceneMode: "investigacao",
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
  characters,
  onAdjustOrdem,
  onOpenDice,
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

  // Inline forms
  const [addingThreat, setAddingThreat] = useState(false);
  const [threatName, setThreatName] = useState("");
  const [threatElement, setThreatElement] =
    useState<Exclude<OrdemElement, "Nenhum">>("Sangue");
  const [threatPv, setThreatPv] = useState(45);
  const [threatDef, setThreatDef] = useState(17);
  const [threatDt, setThreatDt] = useState(15);
  const [threatDmg, setThreatDmg] = useState("2d6");
  const [threatRes, setThreatRes] = useState("");

  const [clueTitle, setClueTitle] = useState("");
  const [clueLoc, setClueLoc] = useState("");
  const [condSearch, setCondSearch] = useState("");

  const sortedInit = useMemo(
    () => [...state.initiative].sort((a, b) => b.init - a.init),
    [state.initiative]
  );

  const filteredConditions = useMemo(() => {
    const q = condSearch.trim().toLowerCase();
    if (!q) return ORDEM_CONDITIONS;
    return ORDEM_CONDITIONS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q)
    );
  }, [condSearch]);

  const seedAgentsInitiative = () => {
    const existingIds = new Set(
      state.initiative.map((item) => item.charId).filter(Boolean)
    );
    const additions: InitiativeEntry[] = agents
      .filter((a) => !existingIds.has(a.id))
      .map((a) => {
        const ord = normalizeOrdemData(a.systemData);
        return {
          id: safeUuid(),
          name: a.name,
          init: 10 + ord.attributes.agi,
          kind: "agent",
          charId: a.id,
          reactionUsed: false,
        };
      });
    if (additions.length > 0) {
      patch({ initiative: [...state.initiative, ...additions] });
    }
  };

  const advanceTurn = () => {
    if (sortedInit.length === 0) return;
    const nextIdx = (state.turnIndex + 1) % sortedInit.length;
    const wrapped = nextIdx === 0;
    patch({
      turnIndex: nextIdx,
      initiative: wrapped
        ? state.initiative.map((e) => ({ ...e, reactionUsed: false }))
        : state.initiative,
    });
  };

  const addThreat = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = threatName.trim();
    if (!clean) return;
    const id = safeUuid();
    const newThreat: ThreatCardData = {
      id,
      name: clean,
      element: threatElement,
      pvCurrent: Math.max(1, threatPv),
      pvMax: Math.max(1, threatPv),
      defense: Math.max(0, threatDef),
      disturbingDt: Math.max(0, threatDt),
      disturbingDmg: threatDmg.trim() || "2d6",
      resistances: threatRes.trim(),
      enigmaResolved: false,
    };
    patch({
      threats: [...state.threats, newThreat],
      initiative: [
        ...state.initiative,
        { id: safeUuid(), name: clean, init: 14, kind: "threat" },
      ],
    });
    setThreatName("");
    setThreatRes("");
    setAddingThreat(false);
  };

  const addClue = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = clueTitle.trim();
    if (!clean) return;
    patch({
      clues: [
        {
          id: safeUuid(),
          title: clean,
          location: clueLoc.trim(),
          revealed: false,
        },
        ...state.clues,
      ],
    });
    setClueTitle("");
    setClueLoc("");
  };

  return (
    <div className="ordem-desk space-y-4">
      {/* Barra Superior da Central */}
      <div className="ordem-desk-panel ordem-command flex flex-wrap items-center justify-between gap-3 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="ordem-typewriter text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
            CENTRAL ORDO REALITAS
          </span>
          <div className="flex items-center gap-1 rounded-[2px] border border-[var(--border)] bg-[var(--bg-base)] p-0.5">
            <button
              type="button"
              data-active={state.sceneMode === "investigacao"}
              aria-pressed={state.sceneMode === "investigacao"}
              onClick={() => patch({ sceneMode: "investigacao" })}
              className="ordem-desk-btn px-2.5 py-1 text-[11px] font-bold uppercase text-[var(--text-secondary)]"
            >
              <Search size={15} aria-hidden /> Investigação
            </button>
            <button
              type="button"
              data-active={state.sceneMode === "combate"}
              aria-pressed={state.sceneMode === "combate"}
              onClick={() => patch({ sceneMode: "combate" })}
              className="ordem-desk-btn px-2.5 py-1 text-[11px] font-bold uppercase text-[var(--text-secondary)]"
            >
              <Swords size={15} aria-hidden /> Combate
            </button>
          </div>

          {state.sceneMode === "investigacao" ? (
            <div className="ordem-urgency">
              <span className="ordem-typewriter">Urgência</span>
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
              <span className="font-mono-num text-[11px] font-bold text-[var(--text-primary)]">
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
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenDice}
            className="ordem-desk-btn inline-flex min-h-9 items-center gap-1.5 border border-[var(--border)] bg-[var(--bg-base)] px-3 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            <Dices className="h-3.5 w-3.5 text-[var(--accent)]" />
            Dados Xd20
          </button>
          <button
            type="button"
            onClick={onOpenForge}
            className="ordem-desk-btn inline-flex min-h-9 items-center gap-1.5 border border-[var(--accent)]/60 bg-[var(--accent-soft)] px-3 text-xs font-bold text-[var(--text-primary)]"
          >
            <Swords className="h-3.5 w-3.5 text-[var(--accent)]" />
            Forja de Ameaça
          </button>
        </div>
      </div>

      {/* Grid 4 Blocos Modulares */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* BLOCO A: Equipe em Campo */}
        <section className="ordem-desk-panel flex flex-col overflow-hidden">
          <div className="ordem-desk-header-bar">
            <span>BLOCO A // EQUIPE EM CAMPO</span>
            <span>{agents.length} AGENTES</span>
          </div>

          <div className="space-y-2.5 p-3">
            <GammaDesk key={cid} agents={agents} cid={cid}/>
            {agents.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                Nenhum agente de Ordem Paranormal cadastrado nesta mesa.
              </p>
            ) : (
              agents.filter(char=>char.systemData?.ordemEdition!=="vigilia").map((char) => {
                const ord = normalizeOrdemData(char.systemData);
                const usePd = Boolean(ord.optionalRules?.determinationPoints);
                const pdMax = ord.pdMax ?? Math.max(1, ord.peMax);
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
                const condIds = state.agentConditions[char.id] ?? [];

                return (
                  <div
                    key={char.id}
                    className={cn(
                      "space-y-2 rounded-[2px] border bg-[var(--bg-base)]/80 p-2.5",
                      vitals.isDying || vitals.isMaddening
                        ? "border-red-500/65"
                        : "border-[var(--border)]"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/c/${cid}/characters/${char.id}`}
                          className="ordem-typewriter text-xs font-bold text-[var(--text-primary)] hover:text-[var(--accent)]"
                        >
                          {char.name}
                        </Link>
                        <p className="font-mono-num text-[10.5px] text-[var(--text-muted)]">
                          {ord.classe} ·{" "}
                          {ord.classe === "Sobrevivente"
                            ? `Est. ${ord.survivorStage ?? 1}`
                            : `${ord.nex}% NEX`}{" "}
                          · DEF {ord.defense}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1">
                        {vitals.isDying ? (
                          <span className="ordem-typewriter rounded-[2px] bg-red-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                            Morrendo
                          </span>
                        ) : vitals.isBloodied ? (
                          <span className="ordem-typewriter rounded-[2px] border border-rose-500/60 bg-rose-950/60 px-1.5 py-0.5 text-[9px] font-bold uppercase text-rose-200">
                            Machucado
                          </span>
                        ) : null}
                        {vitals.isMaddening ? (
                          <span className="ordem-typewriter rounded-[2px] bg-indigo-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                            Enlouquecendo
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="ordem-agent-vitals font-mono-num">
                      {([
                        { field: "pv", label: "PV", value: ord.pvCurrent, max: ord.pvMax, loss: -5 },
                        usePd
                          ? { field: "pd" as const, label: "PD", value: pdCurrent, max: pdMax, loss: -2 }
                          : { field: "san" as const, label: "SAN", value: ord.sanCurrent, max: ord.sanMax, loss: -2 },
                      ] as const).map(({ field, label, value, max, loss }) => (
                        <div key={field} data-resource={field} role="group" aria-label={`${label} de ${char.name}`}>
                          <span>{label} <strong>{value}/{max}</strong></span>
                          {[loss, -1, 1].map(delta => (
                            <button
                              key={delta}
                              type="button"
                              aria-label={`${delta > 0 ? "Adicionar" : "Remover"} ${Math.abs(delta)} ${label} de ${char.name}`}
                              onClick={() => onAdjustOrdem(char.id, field, delta)}
                            >
                              {delta > 0 ? "+" : "−"}{Math.abs(delta)}
                            </button>
                          ))}
                        </div>
                      ))}
                      {!usePd && <span className="text-amber-300">PE <strong>{ord.peCurrent}/{ord.peMax}</strong></span>}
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
                            className="inline-flex items-center gap-1 rounded-[2px] border border-amber-400/45 bg-amber-950/40 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200 hover:border-red-400"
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
                        className="rounded-[2px] border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
                      >
                        <option value="">+ Condição...</option>
                        {ORDEM_CONDITIONS.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* BLOCO B: Combate & Ameaças do Outro Lado */}
        <section className="ordem-desk-panel flex flex-col overflow-hidden">
          <div className="ordem-desk-header-bar">
            <span>BLOCO B // COMBATE &amp; AMEAÇAS</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={seedAgentsInitiative}
                className="ordem-desk-btn border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-bold text-[var(--text-primary)]"
              >
                + Agentes
              </button>
              <button
                type="button"
                onClick={() => setAddingThreat((v) => !v)}
                className="ordem-desk-btn border border-[var(--accent)]/60 bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-bold text-[var(--text-primary)]"
              >
                + Criatura
              </button>
            </div>
          </div>

          <div className="space-y-3 p-3">
            {/* Ordem de Iniciativa */}
            <div className="space-y-1.5 rounded-[2px] border border-[var(--border)] bg-[var(--bg-base)]/75 p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="ordem-typewriter text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Iniciativa &amp; Reação Especial (1/rodada)
                </span>
                <button
                  type="button"
                  disabled={sortedInit.length === 0}
                  onClick={advanceTurn}
                  className="ordem-desk-btn inline-flex items-center gap-1 border border-[var(--accent)]/60 bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-foreground)] disabled:opacity-35"
                >
                  Próx. turno <ChevronRight className="h-3 w-3" />
                </button>
              </div>

              {sortedInit.length === 0 ? (
                <p className="py-2 text-[11px] text-[var(--text-muted)]">
                  Clique em <strong>+ Agentes</strong> ou <strong>+ Criatura</strong> para iniciar a ordem de combate.
                </p>
              ) : (
                <div className="space-y-1">
                  {sortedInit.map((entry, idx) => {
                    const isActive = idx === state.turnIndex % sortedInit.length;
                    return (
                      <div
                        key={entry.id}
                        className={cn(
                          "flex flex-wrap items-center justify-between gap-1.5 rounded-[2px] border px-2 py-1 text-xs",
                          isActive
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] font-semibold"
                            : "border-[var(--border)] bg-[var(--bg-surface)]"
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="font-mono-num text-[11px] text-[var(--accent)]">
                            {isActive ? "▶" : "•"} {entry.init}
                          </span>
                          <span className="truncate text-[var(--text-primary)]">
                            {entry.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            aria-label={`Iniciativa de ${entry.name}`}
                            value={entry.init}
                            onChange={(e) =>
                              patch({
                                initiative: state.initiative.map((item) =>
                                  item.id === entry.id
                                    ? { ...item, init: Number(e.target.value) || 0 }
                                    : item
                                ),
                              })
                            }
                            className="font-mono-num w-12 rounded-[2px] border border-[var(--border)] bg-[var(--bg-base)] px-1 py-0.5 text-center text-[10px]"
                          />
                          {entry.kind === "agent" ? (
                            <button
                              type="button"
                              aria-pressed={Boolean(entry.reactionUsed)}
                              onClick={() =>
                                patch({
                                  initiative: state.initiative.map((item) =>
                                    item.id === entry.id
                                      ? { ...item, reactionUsed: !item.reactionUsed }
                                      : item
                                  ),
                                })
                              }
                              title="Esquiva / Bloqueio / Contra-ataque (1 por rodada)"
                              className={cn(
                                "rounded-[2px] border px-1.5 py-0.5 text-[9.5px] font-bold uppercase",
                                entry.reactionUsed
                                  ? "border-white/10 bg-black/40 text-[var(--text-muted)] line-through"
                                  : "border-cyan-500/45 bg-cyan-950/35 text-cyan-200"
                              )}
                            >
                              Reação
                            </button>
                          ) : null}
                          <button
                            type="button"
                            aria-label={`Remover ${entry.name}`}
                            onClick={() =>
                              patch({
                                initiative: state.initiative.filter(
                                  (item) => item.id !== entry.id
                                ),
                              })
                            }
                            className="p-0.5 text-[var(--text-muted)] hover:text-rose-300"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Formulário Rápido de Ameaça */}
            {addingThreat ? (
              <form
                onSubmit={addThreat}
                className="space-y-2 rounded-[2px] border border-[var(--accent)]/45 bg-[var(--bg-base)] p-2.5 text-xs"
              >
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={threatName}
                    onChange={(e) => setThreatName(e.target.value)}
                    placeholder="Nome (ex.: Zumbi de Sangue)"
                    className="rounded-[2px] border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-xs"
                  />
                  <select
                    value={threatElement}
                    onChange={(e) =>
                      setThreatElement(
                        e.target.value as Exclude<OrdemElement, "Nenhum">
                      )
                    }
                    className="rounded-[2px] border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-xs"
                  >
                    {ORDEM_ELEMENTS.filter((el) => el !== "Nenhum").map((el) => (
                      <option key={el} value={el}>
                        {el}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  <label className="space-y-0.5 text-[10px]">
                    <span>PV</span>
                    <input
                      type="number"
                      min={1}
                      value={threatPv}
                      onChange={(e) => setThreatPv(Number(e.target.value) || 1)}
                      className="font-mono-num w-full rounded-[2px] border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-1 text-xs"
                    />
                  </label>
                  <label className="space-y-0.5 text-[10px]">
                    <span>Defesa</span>
                    <input
                      type="number"
                      min={0}
                      value={threatDef}
                      onChange={(e) => setThreatDef(Number(e.target.value) || 0)}
                      className="font-mono-num w-full rounded-[2px] border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-1 text-xs"
                    />
                  </label>
                  <label className="space-y-0.5 text-[10px]">
                    <span>Pres. DT</span>
                    <input
                      type="number"
                      min={0}
                      value={threatDt}
                      onChange={(e) => setThreatDt(Number(e.target.value) || 0)}
                      className="font-mono-num w-full rounded-[2px] border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-1 text-xs"
                    />
                  </label>
                  <label className="space-y-0.5 text-[10px]">
                    <span>Dano SAN</span>
                    <input
                      type="text"
                      value={threatDmg}
                      onChange={(e) => setThreatDmg(e.target.value)}
                      placeholder="2d6"
                      className="font-mono-num w-full rounded-[2px] border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-1 text-xs"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={threatRes}
                  onChange={(e) => setThreatRes(e.target.value)}
                  placeholder="Resistências / Vulnerabilidades (ex.: Res. Corte 5 · Vuln. Morte)"
                  className="w-full rounded-[2px] border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-xs"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAddingThreat(false)}
                    className="btn-ghost-glass px-2.5 py-1 text-xs"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="btn-accent ordem-desk-btn px-3 py-1 text-xs font-bold"
                  >
                    Adicionar Criatura
                  </button>
                </div>
              </form>
            ) : null}

            {/* Cards de Ameaças */}
            <div className="space-y-2">
              {state.threats.map((threat) => (
                <div
                  key={threat.id}
                  data-element={threat.element.toLowerCase()}
                  className="ordem-threat-card space-y-2 p-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <OrdemElementSymbol
                        element={threat.element}
                        size="sm"
                        className="h-4 w-4"
                      />
                      <strong className="ordem-typewriter text-xs text-[var(--text-primary)]">
                        {threat.name}
                      </strong>
                      <span className="font-mono-num text-[10px] text-[var(--text-muted)]">
                        DEF {threat.defense}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="font-mono-num mr-1 text-xs font-bold text-rose-300">
                        PV {threat.pvCurrent}/{threat.pvMax}
                      </span>
                      {[-5, -1, 5].map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() =>
                            patch({
                              threats: state.threats.map((t) =>
                                t.id === threat.id
                                  ? {
                                      ...t,
                                      pvCurrent: Math.max(
                                        0,
                                        Math.min(t.pvMax, t.pvCurrent + d)
                                      ),
                                    }
                                  : t
                              ),
                            })
                          }
                          className="ordem-desk-btn font-mono-num rounded-[2px] border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-bold"
                        >
                          {d > 0 ? `+${d}` : d}
                        </button>
                      ))}
                      <button
                        type="button"
                        aria-label={`Remover ${threat.name}`}
                        onClick={() =>
                          patch({
                            threats: state.threats.filter((t) => t.id !== threat.id),
                          })
                        }
                        className="p-1 text-[var(--text-muted)] hover:text-rose-300"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span>
                        Presença Perturbadora:{" "}
                        <strong className="font-mono-num text-[var(--text-primary)]">
                          DT {threat.disturbingDt} ({threat.disturbingDmg} SAN)
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          requestDiceRoll({
                            label: `Presença Perturbadora (${threat.name}) · Vontade DT ${threat.disturbingDt}`,
                            ordemAttr: 2,
                            ordemBonus: 0,
                          })
                        }
                        className="ordem-desk-btn inline-flex items-center gap-1 border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--text-primary)] hover:border-[var(--accent)]"
                      >
                        <Dices className="h-2.5 w-2.5 text-[var(--accent)]" />
                        Vontade
                      </button>
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-[10.5px]">
                      <input
                        type="checkbox"
                        checked={threat.enigmaResolved}
                        onChange={(e) =>
                          patch({
                            threats: state.threats.map((t) =>
                              t.id === threat.id
                                ? { ...t, enigmaResolved: e.target.checked }
                                : t
                            ),
                          })
                        }
                      />
                      <span>Enigma de Medo Resolvido</span>
                    </label>
                  </div>

                  {threat.resistances ? (
                    <p className="text-[10.5px] text-[var(--text-muted)]">
                      {threat.resistances}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* BLOCO C: Pistas & Censura */}
        <section className="ordem-desk-panel flex flex-col overflow-hidden">
          <div className="ordem-desk-header-bar">
            <span>BLOCO C // PISTAS &amp; CENSURA</span>
            <span>
              {state.clues.filter((c) => c.revealed).length}/{state.clues.length} REVELADAS
            </span>
          </div>

          <div className="space-y-3 p-3">
            <form onSubmit={addClue} className="flex flex-wrap gap-1.5">
              <input
                type="text"
                value={clueTitle}
                onChange={(e) => setClueTitle(e.target.value)}
                placeholder="Nova pista confidencial..."
                className="min-h-9 min-w-[160px] flex-1 rounded-[2px] border border-[var(--border)] bg-[var(--bg-base)] px-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              <input
                type="text"
                value={clueLoc}
                onChange={(e) => setClueLoc(e.target.value)}
                placeholder="Local / Origem"
                className="min-h-9 w-32 rounded-[2px] border border-[var(--border)] bg-[var(--bg-base)] px-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              <button
                type="submit"
                className="btn-accent ordem-desk-btn inline-flex min-h-9 items-center gap-1 px-3 text-xs font-bold"
              >
                <Plus className="h-3.5 w-3.5" /> Nova Pista
              </button>
            </form>

            <div className="space-y-1.5">
              {state.clues.length === 0 ? (
                <p className="py-4 text-center text-xs text-[var(--text-muted)]">
                  Registre pistas da investigação acima. Pistas ocultas ficam sob tarja preta até serem reveladas.
                </p>
              ) : (
                state.clues.map((clue) => (
                  <div
                    key={clue.id}
                    className="ordem-clue-row flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[var(--border)] bg-[var(--bg-base)]/80 px-2.5 py-2"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={cn(
                            "ordem-typewriter rounded-[2px] px-1.5 py-0.5 text-[9px] font-bold uppercase",
                            clue.revealed
                              ? "border border-emerald-500/45 bg-emerald-950/45 text-emerald-200"
                              : "border border-white/15 bg-black/60 text-[var(--text-muted)]"
                          )}
                        >
                          {clue.revealed ? "Revelada" : "Sigilosa"}
                        </span>
                        <span
                          className={cn(
                            "text-xs font-medium text-[var(--text-primary)]",
                            !clue.revealed && "ordem-clue-redacted"
                          )}
                        >
                          {clue.title}
                        </span>
                      </div>
                      {clue.location ? (
                        <p className="text-[10.5px] text-[var(--text-muted)]">
                          Local: {clue.location}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          patch({
                            clues: state.clues.map((c) =>
                              c.id === clue.id
                                ? { ...c, revealed: !c.revealed }
                                : c
                            ),
                          })
                        }
                        className="ordem-desk-btn inline-flex min-h-8 items-center gap-1 border border-[var(--border)] bg-[var(--bg-surface)] px-2 text-[10.5px] font-bold text-[var(--text-primary)]"
                      >
                        {clue.revealed ? (
                          <>
                            <EyeOff className="h-3 w-3" /> Ocultar
                          </>
                        ) : (
                          <>
                            <Eye className="h-3 w-3 text-[var(--accent)]" /> Revelar
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        aria-label={`Excluir pista ${clue.title}`}
                        onClick={() =>
                          patch({
                            clues: state.clues.filter((c) => c.id !== clue.id),
                          })
                        }
                        className="p-1 text-[var(--text-muted)] hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* BLOCO D: Cola Rápida em Abas de Terminal */}
        <section className="ordem-desk-panel flex flex-col overflow-hidden">
          <div className="ordem-desk-header-bar">
            <span>BLOCO D // COLA RÁPIDA</span>
            <span>ORDO REALITAS</span>
          </div>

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
                data-active={state.quickTab === tab.id}
                onClick={() => patch({ quickTab: tab.id })}
                className="ordem-desk-btn border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1 text-[10.5px] font-bold uppercase text-[var(--text-secondary)]"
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
                    className="w-full rounded-[2px] border border-[var(--border)] bg-[var(--bg-base)] py-1.5 pr-2.5 pl-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div className="chronicle-scroll max-h-60 space-y-1 overflow-y-auto pr-1">
                  {filteredConditions.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-[2px] border border-[var(--border)] bg-[var(--bg-base)]/70 px-2.5 py-1.5 text-[11px]"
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
                    className="flex items-start justify-between gap-2 rounded-[2px] border border-[var(--border)] bg-[var(--bg-base)]/70 px-2.5 py-1.5 text-xs"
                  >
                    <div>
                      <strong className="text-[var(--text-primary)]">{row.label}</strong>
                      <p className="text-[11px] text-[var(--text-muted)]">{row.example}</p>
                    </div>
                    <span className="font-mono-num shrink-0 rounded-[2px] border border-[var(--accent)]/45 bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-bold text-[var(--text-primary)]">
                      DT {row.dt}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            {state.quickTab === "interludio" ? (
              <div className="space-y-2 text-[11px]">
                <div className="grid grid-cols-2 gap-1.5">
                  {ORDEM_REST_CONDITIONS.map((cond) => (
                    <div
                      key={cond.id}
                      className="rounded-[2px] border border-[var(--border)] bg-[var(--bg-base)]/70 px-2 py-1.5"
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
                      className="rounded-[2px] border border-[var(--border)] bg-[var(--bg-base)]/60 px-2 py-1"
                    >
                      <strong className="text-[var(--text-primary)]">{act.label}:</strong>{" "}
                      <span className="text-[var(--text-secondary)]">{act.summary}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {state.quickTab === "paranormal" ? (
              <div className="space-y-2 text-[11px]">
                <div className="rounded-[2px] border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-2.5">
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
                      className="rounded-[2px] border border-[var(--border)] bg-[var(--bg-base)]/70 px-2.5 py-1.5"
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
      </div>
    </div>
  );
}
