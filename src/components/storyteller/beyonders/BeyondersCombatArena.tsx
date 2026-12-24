"use client";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { SceneJournal } from "@/components/live/SceneJournal";
import type { SceneRecord } from "@/lib/firebase/sceneJournal";
import { ShieldWorkspace } from "./ShieldWorkspace";
import { TurnSeal } from "@/components/live/TurnSeal";
import { CombatRoster } from "@/components/live/CombatRoster";
import { getOsotArt } from "@/lib/systems/beyondersAssets";
import { createEmptyBeyondersEnemy } from "@/lib/systems/beyondersEnemy";
import { arenaResources } from "@/lib/firebase/sessionResources";
import { attachTabHideFlush } from "@/lib/firebase/optimisticWrite";
import { useShieldStats } from "./useShieldStats";
import { safeUuid } from "@/lib/utils";
import { BookOpen, Plus, Pause, Flag, Maximize2, Minimize2, ChevronLeft, ChevronRight, Clapperboard, Swords } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import {
  createCombatSession,
  deleteCombatSession,
  updateCombatSession,
  subscribeCombatSessions,
  cancelPendingChallenge,
  subscribeCampaignPendingChallenges,
} from "@/lib/firebase/beyondersCombat";
import { createBeyondersCreature, subscribeBeyondersCreatures } from "@/lib/firebase/beyondersCreatures";
import { loadBeyondersResources } from "@/lib/firebase/beyondersResources";
import { cleanSheetValue } from "@/lib/systems/beyonders";
import type { CharacterData } from "@/lib/v5/types";
import type { Enemy } from "@/lib/systems/beyondersEnemy";
import {
  advanceCollectivePhase,
  previousCollectivePhase,
  startCollectiveConflict,
  type Side,
  type BeyondersCombatSession,
  type BeyondersCombatant,
  type BeyondersPendingChallenge,
} from "@/lib/systems/beyondersArena";
import { BeyondersStressTestModal } from "./BeyondersStressTestModal";
import { BeyondersBestiaryModal } from "./BeyondersBestiaryModal";
import { ArenaCombatantCard, type Change, type Run } from "./ArenaCombatantCard";
import { ArenaObjectives } from "./ArenaObjectives";

function PcSummary({ campaignId, id, guard }: { campaignId: string; id: string; guard: number }) {
  const { stats } = useShieldStats(campaignId, id);
  return (
    <>
      <span className="text-rose-300">PV {stats?.values.vitality ?? "—"}</span>
      <span className="text-blue-300">PE {stats?.values.spirituality ?? "—"}</span>
      <span className="text-[var(--text-secondary)]">Guarda {guard}</span>
    </>
  );
}

export default function BeyondersCombatArena({
  campaignId,
  characters,
  fullscreen, toggleFullscreen, chaos, pane, selectPane, renderLibrary, echoPanel, publicInitiative, libraryRequest, echoRequest,
  onForce,
}: {
  campaignId: string;
  characters: CharacterData[];
  fullscreen: boolean;
  toggleFullscreen(): void;
  echoRequest: number;
  echoPanel: ReactNode;
  publicInitiative: ReactNode;
  libraryRequest: string;
  chaos: ReactNode;
  renderLibrary(addToScene?: (enemy: Enemy) => void, onForge?: () => void): ReactNode;
  pane: string;
  selectPane(pane: string): void;
  onForce: (c: CharacterData) => void;
}) {
  const [sessionsLoaded, setSessionsLoaded] = useState(false);
  const [sessions, setSessions] = useState<BeyondersCombatSession[]>([]),
    [selection, select] = useState("");
  const [creatures, setCreatures] = useState<Enemy[]>([]),
    [decrees, setDecrees] = useState<BeyondersPendingChallenge[]>([]);
  const [modal, setModal] = useState<"new" | "delete" | "bestiary" | "stress" | "add" | "public" | null>(null);
  const [journal,setJournal] = useState<SceneRecord | null>(null);
  const [starter, setStarter] = useState<Side>("beyonders"),
    [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [manual, setManual] = useState("");
  const [addTab, setAddTab] = useState<"library" | "quick">("library");
  const [libraryVisible, setLibraryVisible] = useState(true);
  useSyncExternalStore(arenaResources.subscribe, arenaResources.revision, arenaResources.revision);
  const { pushToast } = useToast();
  useEffect(() => {
    const fail = (e: Error) => pushToast({ title: e.message, variant: "error" });
    const offs = [
      subscribeCombatSessions(
        campaignId,
        (list) => {
          list.forEach((s) => arenaResources.observe(`campaigns/${campaignId}/combatSessions/${s.id}`, s));
          setSessions(list);
          setSessionsLoaded(true);
        },
        error => { fail(error); setSessionsLoaded(true); },
      ),
      subscribeBeyondersCreatures(campaignId, setCreatures, fail),
      subscribeCampaignPendingChallenges(campaignId, setDecrees, fail),
    ];
    return () => offs.forEach((off) => off());
  }, [campaignId, pushToast]);
  const snapshot = sessions.find((s) => s.id === selection) ?? sessions[0];
  const path = `campaigns/${campaignId}/combatSessions/${snapshot?.id}`;
  const session = snapshot && arenaResources.view(path, snapshot);
  const previousLibraryRequest = useRef("");
  useEffect(() => {
    if (libraryRequest && previousLibraryRequest.current !== libraryRequest && session) {
      setLibraryVisible(true);
      setAddTab("library");
      setModal("add");
      previousLibraryRequest.current = libraryRequest;
    }
    if (!libraryRequest) previousLibraryRequest.current = "";
  }, [libraryRequest, session]);
  useEffect(() => {
    const flush = () => arenaResources.flush(path);
    const detach = attachTabHideFlush(flush);
    return () => {
      detach();
      flush();
    };
  }, [path]);
  const run: Run = async (op, done) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await op();
      done?.();
    } catch (e) {
      pushToast({ title: String(e), variant: "error" });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const update: Change = (fn) => updateCombatSession(campaignId, session.id, fn);
  const change: Change = (fn) =>
    update((s) => {
      if (s.status !== "active") throw Error("A sessão não está ativa.");
      return fn(s);
    });
  const add = (row: BeyondersCombatant) =>
    change((s) => {
      if (s.combatants.some((c) => c.internalId === row.internalId)) throw Error("Personagem já presente.");
      return { ...s, combatants: [...s.combatants, row] };
    });
  const base = {
    guardValue: 0,
    guardStance: "esquiva" as const,
    actedThisPhase: false,
    conditions: [],
  };
  const addEnemy = (e: Enemy) =>
    add({
      ...base,
      internalId: safeUuid(),
      isEnemy: true,
      creatureId: e.id,
      initiative: e.initiative,
      enemySnapshot: cleanSheetValue(e) as Enemy,
      name: e.name,
      avatarUrl: e.imageUrl ?? null,
      hp: e.healthPoints,
      maxHp: e.healthPoints,
    });
  async function importPcs(party: CharacterData[]) {
    const rows = await Promise.all(
      party.map(async (pc) => {
        const { vitality, initiative } = await loadBeyondersResources(campaignId, pc.id);
        return {
          ...base,
          isEnemy: false as const,
          internalId: pc.id,
          characterId: pc.id,
          name: pc.name,
          avatarUrl: pc.avatarUrl ?? null,
          hp: vitality.current,
          maxHp: vitality.max,
          initiative,
        };
      }),
    );
    await change((s) => ({
      ...s,
      combatants: [
        ...s.combatants,
        ...rows.filter((row) => !s.combatants.some((c) => c.internalId === row.internalId)),
      ],
    }));
  }
  const activeEnemies =
    session?.combatants.flatMap((c) =>
      c.isEnemy && c.hp > 0 ? [{ ...c.enemySnapshot, id: c.internalId, healthPoints: c.hp }] : [],
    ) ?? [];
  const pcs = characters.filter((c) => c.system === "beyonders");
  const sceneActions = (<>
        <button onClick={() => setModal("new")}>
          <Plus size={15} />
          Criar sessão
        </button>
        <button disabled={!activeEnemies.length} onClick={() => setModal("stress")}>
          <Swords size={15} /> Simular Encontro
        </button>
  </>);
  const decreesPanel = decrees.length > 0 && (
        <details>
          <summary>Decretos da campanha</summary>
          {decrees.map((c) => (
            <p key={c.id}>
              {c.characterName} · {c.label} ·{" "}
              {c.status === "resolved" ? c.resultSummary : c.status === "postponed" ? "Adiado" : "Pendente"}{" "}
              {c.status === "pending" && (
                <button onClick={() => run(() => cancelPendingChallenge(campaignId, c.id))}>Cancelar</button>
              )}
            </p>
          ))}
        </details>
      );
  const fullscreenLabel = fullscreen ? "Sair da tela cheia" : "Tela cheia";
  const fullscreenButton = <button type="button" className="btn-ghost-glass ws-tool"
    title={fullscreenLabel} aria-label={fullscreenLabel} aria-pressed={fullscreen} onClick={toggleFullscreen}>
    {fullscreen ? <Minimize2 size={16}/> : <Maximize2 size={16}/>}
  </button>;
  const libraryPanel = renderLibrary(
    session?.status === "active" && !busy ? enemy => run(() => addEnemy(enemy)) : undefined,
    () => setModal(null),
  );
  const phaseActors = session?.combatants.filter(c => session.activePhase === (c.isEnemy ? "narrador" : "beyonders")) ?? [];
  const acted = phaseActors.filter(c => c.actedThisPhase).length;
  const primary = session?.objectives.find(o => o.type === "principal" && !o.completed);
  const primaryProgress = primary && {
    name: primary.name,
    total: [
      [primary.currentSuccesses, primary.targetSuccesses],
      [primary.currentPerformance, primary.targetPerformance],
      [primary.currentCorruption, primary.targetCorruption],
    ].filter(([, target]) => target > 0).map(([current, target]) => `${current}/${target}`).join(" · "),
  };
  if (!sessionsLoaded) {
    return <p className="lotm-arena-scope rounded-lg border border-[var(--border)] p-3 text-sm" role="status">Carregando combate…</p>;
  }
  return (
    <>{journal && <SceneJournal characters={pcs} campaignId={campaignId} scene={journal} close={()=>setJournal(null)}/>}<section className="lotm-arena-scope lotm-arena-stage font-sans grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-4 text-[var(--text-primary)]">
      {!session && <header className="flex flex-wrap items-center gap-3"><h2 className="font-display mr-auto">Arena de Combate</h2>{sceneActions}{fullscreenButton}</header>}
      {!session && chaos}
      {!session && <nav className="shield-mobile-nav" aria-label="Painéis do combate">{[["Inspetor", "Inspetor"], ["Eco da Névoa", "Feed"]].map(([key, label], i) => (
        <button className="btn-ghost-glass" key={key} aria-pressed={pane === key || (i === 0 && pane === "Ordem de Conflito")} onClick={() => selectPane(key)}>{label}</button>
      ))}</nav>}
      {sessions.length > 1 && (
        <select
          className="input-dark"
          aria-label="Sessão de combate"
          value={session.id}
          onChange={(e) => {
            select(e.target.value);
            setModal(null);
          }}
        >
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} · {s.status === "active" ? "Ativa" : s.status === "paused" ? "Pausada" : "Finalizada"}
            </option>
          ))}
        </select>
      )}
      {session && (
        <div key={session.id} className="grid gap-4">

          <CombatRoster renderPanels={(roster, inspector, inspect) => <ShieldWorkspace
            toolbar={organize => <>
              <div className="shield-round">
                <fieldset disabled={session.status !== "active" || busy} className="ws-turn-controls">
                  <div
                    className="lotm-round-banner"
                    data-turn={session.activePhase === "narrador" ? "narrator" : session.activePhase}
                  >
                    {session.activePhase === "idle" ? (
                      <>
                        <select
                          className="input-dark"
                          aria-label="Quem inicia"
                          value={starter}
                          onChange={(e) => setStarter(e.target.value as Side)}
                        >
                          <option value="beyonders">Beyonders iniciam</option>
                          <option value="narrador">Narrador inicia</option>
                        </select>
                        <button
                          className="lotm-btn-gold"
                          onClick={() => run(() => change((s) => startCollectiveConflict(s, starter)))}
                        >
                          Iniciar conflito
                        </button>
                      </>
                    ) : (
                      <>
                        <strong className="ws-turn-label" aria-live="polite">
                          Rodada <span className="font-mono-num">{session.round}</span> ·{" "}
                          <span className="ws-turn-prefix">{session.activePhase === "beyonders" ? "Turno dos " : "Turno do "}</span>
                          {session.activePhase === "beyonders" ? "Beyonders" : "Narrador"}
                        </strong>
                        <button
                          className="btn-ghost-glass ws-tool"
                          title="Voltar turno"
                          aria-label="Voltar turno"
                          disabled={session.round === 1 && session.activePhase === session.roundStarter}
                          onClick={() =>
                            run(() =>
                              change((s) => {
                                if (s.activePhase !== session.activePhase || s.round !== session.round) return s;
                                return previousCollectivePhase(s);
                              }),
                            )
                          }
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <button
                          className="lotm-btn-gold ws-next-turn"
                          onClick={() =>
                            run(() =>
                              change((s) =>
                                s.round === session.round && s.activePhase === session.activePhase
                                  ? advanceCollectivePhase(s)
                                  : s,
                              ),
                            )
                          }
                        >
                          Próximo turno <ChevronRight size={15} />
                        </button>
                      </>
                    )}
                  </div>
                </fieldset>
                {chaos}
                <details className="shield-scene">
                  <summary className="ws-tool" title="Cena" aria-label="Cena"><Clapperboard size={16} /></summary>
                  <div className="flex flex-wrap items-center gap-2" onClick={e => {
                    if ((e.target as HTMLElement).closest("button")) e.currentTarget.closest("details")!.open = false;
                  }}>
                    <strong className="w-full">{session.name} · {session.location}</strong>
                    {sceneActions}
                    {session.status !== "finished" && (
                      <>
                        <button
                          disabled={busy}
                          onClick={() =>
                            run(() =>
                              update((s) =>
                                s.status === "finished"
                                  ? s
                                  : {
                                      ...s,
                                      status: s.status === "paused" ? "active" : "paused",
                                    },
                              ),
                            )
                          }
                        >
                          <Pause size={15} /> {session.status === "paused" ? "Retomar" : "Pausar"}
                        </button>
                        <button
                          disabled={busy}
                          onClick={() => setJournal({arenaId:session.id,title:session.name,round:session.round,names:session.combatants.map(c=>c.name),revision:session.updatedAt})}
                        >
                          <Flag size={15} /> Encerrar
                        </button>
                      </>
                    )}
                    <button className="lotm-btn-danger" onClick={() => setModal("delete")}>
                      Excluir sessão
                    </button>
                  </div>
                </details>
                {organize}{fullscreenButton}
              </div>
              <nav aria-label="Painéis do combate" className="shield-mobile-nav">
                {[
                  ["Ordem de Conflito", "Iniciativa"],
                  ["Inspetor", "Inspetor"],
                  ["Eco da Névoa", "Feed"],
                ].map(([key, label]) => (
                  <button type="button" className="btn-ghost-glass" key={key} aria-pressed={pane === key} onClick={() => selectPane(key)}>{label}</button>
                ))}
              </nav>
            </>}
            pane={pane} roster={<>
              {session.combatants.flatMap(c=>(c.deadlines??[]).filter(d=>d.due).map(d=><div className="ws-inspector-note" role="status" key={c.internalId+d.label}>
                <strong>Revisar {d.label} · {c.name}</strong><div className="scene-actions">{["Encerrar condição","Manter sem prazo"].map((label,i)=><button key={label}
                  disabled={busy || session.status!=="active"} onClick={()=>run(()=>change(s=>({...s,combatants:s.combatants.map(row=>row.internalId===c.internalId?{...row,
                    conditions:i?row.conditions:row.conditions.filter(x=>x!==d.label),deadlines:(row.deadlines??[]).filter(x=>x.label!==d.label)}:row)})))}>{label}</button>)}</div></div>))}
              <div className="ws-phase-progress">
                <TurnSeal system="beyonders" key={session.round + session.activePhase} />
                {phaseActors.length === 0 ? (
                  <span>{session.activePhase === "idle" ? "Escolha quem inicia o conflito." : "Sem participantes nesta fase."}</span>
                ) : (
                <div className="grid gap-1">
                  <span role="status">{acted === phaseActors.length ? "Todos agiram" : "Agiram nesta fase"} <strong>{acted} / {phaseActors.length}</strong></span>
                  <div
                    role="progressbar"
                    aria-label="Agiram nesta fase"
                    aria-valuenow={acted}
                    aria-valuemin={0}
                    aria-valuemax={phaseActors.length}
                    className="chronicle-progress"
                  >
                    <span
                      className="chronicle-progress-fill"
                      style={{ width: `${Math.min(100, Math.max(0, (acted / Math.max(1, phaseActors.length)) * 100))}%` }}
                    />
                  </div>
                </div>
                )}
              </div>
              {acted < phaseActors.length && (
                <div className="phase-pending" role="group" aria-label="Ainda podem agir">
                  <span>Ainda podem agir</span>
                  {phaseActors.filter(c => !c.actedThisPhase).map(c =>
                    <button type="button" key={c.internalId} onClick={() => inspect(c.internalId)}
                      aria-label={`Abrir inspetor de ${c.name}`}>{c.name}</button>
                  )}
                </div>
              )}
              {roster}
            </>} inspector={inspector} echo={echoPanel} echoRequest={echoRequest}
            combatantCount={session.combatants.length}
            objectiveCount={session.objectives.length}
            primaryProgress={primaryProgress}
            openPublic={() => setModal("public")}
            openLibrary={() => {
              setLibraryVisible(true);
              setAddTab("library");
              setModal("add");
            }}
            objectives={<ArenaObjectives objectives={session.objectives} change={change} run={run}
              busy={busy} readOnly={session.status !== "active"} />}
            add={showLibrary => <button type="button" className="btn-ghost-glass ws-add"
              disabled={!showLibrary && session.status !== "active"}
              onClick={() => {
                setLibraryVisible(showLibrary);
                setAddTab("quick");
                setModal("add");
              }}><Plus size={15} />Adicionar</button>}
          />}
            onInspect={() => selectPane("Inspetor")}
            rows={session.combatants.map((c) => ({
              id: c.internalId,
              name: c.name,
              enemy: c.isEnemy,
              portrait: c.avatarUrl || getOsotArt(c.isEnemy ? c.creatureId : c.internalId),
              initiative: c.initiative ?? (c.isEnemy ? c.enemySnapshot.initiative : 0),
              active: !c.actedThisPhase && session.activePhase === (c.isEnemy ? "narrador" : "beyonders"),
              summary: c.isEnemy ? (
                <>
                  <span className="text-rose-300">PV {c.hp}</span>
                  <span className="text-[var(--text-secondary)]">Guarda {c.guardValue}</span>
                </>
              ) : (
                <PcSummary campaignId={campaignId} id={c.characterId} guard={c.guardValue} />
              ),
            }))}
            readOnly={session.status !== "active" || busy}
            editInitiative={(id, initiative) =>
              run(() =>
                change((s) => ({
                  ...s,
                  combatants: s.combatants.map((c) => (c.internalId === id ? { ...c, initiative } : c)),
                })),
              )
            }
            remove={(id) =>
              run(() =>
                change((s) => ({ ...s, combatants: s.combatants.filter((c) => c.internalId !== id) })),
              )
            }
          >
            {(id) => {
              const c = session.combatants.find((row) => row.internalId === id)!;
              const pc = !c.isEnemy && pcs.find((p) => p.id === c.characterId);
              return (
                <ArenaCombatantCard
                  readOnly={session.status !== "active"}
                  key={id}
                  c={c}
                  campaignId={campaignId}
                  change={change}
                  run={run}
                  busy={busy}
                  canAct={session.activePhase === (c.isEnemy ? "narrador" : "beyonders")}
                  onForce={pc ? () => onForce(pc) : undefined}
                  adjustEnemy={(delta) =>
                    arenaResources.add(
                      path,
                      snapshot,
                      (s) => {
                        if (s.status !== "active") return {};
                        return {
                          combatants: s.combatants.map((row) =>
                            row.internalId === id
                              ? { ...row, hp: Math.max(0, Math.min(row.maxHp, row.hp + delta)) }
                              : row,
                          ),
                        };
                      },
                      (err) => pushToast({ title: String(err), variant: "error" }),
                    )
                  }
                />
              );
            }}
          </CombatRoster>

        </div>
      )}
      {modal === "public" && session && (
        <Modal open title="Iniciativa pública dos jogadores" maxWidthClass="max-w-4xl" onClose={() => setModal(null)}>
          {publicInitiative}
          {decreesPanel}
        </Modal>
      )}
      {modal === "add" && session && (
        <Modal open title="Adicionar combatente" maxWidthClass="max-w-4xl" onClose={() => setModal(null)}>
          {libraryVisible && <nav className="ws-segments mb-3" aria-label="Origem do combatente">
            <button type="button" className="btn-ghost-glass" aria-pressed={addTab === "library"} onClick={() => setAddTab("library")}>Da biblioteca</button>
            <button type="button" className="btn-ghost-glass" aria-pressed={addTab === "quick"} onClick={() => setAddTab("quick")}>Criar rápido</button>
          </nav>}
          {libraryVisible && <div hidden={addTab !== "library"}>{libraryPanel}</div>}
          {addTab === "quick" && <fieldset disabled={session.status !== "active" || busy}>
            <div className="grid min-w-0 gap-2">
              <ChoiceChips label="Personagens da mesa" scroll
                choices={pcs.filter(pc => !session.combatants.some(c => c.internalId === pc.id))
                  .map(pc => ({ value: pc.id, label: pc.name }))}
                onChange={id => { const pc = pcs.find(character => character.id === id); if (pc) run(() => importPcs([pc])); }}
              />
              <button
                className="btn-ghost-glass min-h-11"
                disabled={!pcs.some(pc => !session.combatants.some(c => c.internalId === pc.id))}
                onClick={() => run(() => importPcs(pcs.filter(pc => !session.combatants.some(c => c.internalId === pc.id))))}
              >
                Importar todos os PCs disponíveis
              </button>
              <ChoiceChips label="Criaturas salvas" scroll
                choices={creatures.map(creature => ({ value: creature.id, label: creature.name }))}
                onChange={id => { const creature = creatures.find(entry => entry.id === id); if (creature) run(() => addEnemy(creature)); }}
              />
              <form
                className="flex min-w-0 flex-wrap gap-1"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (manual.trim())
                    run(
                      () =>
                        addEnemy({ ...createEmptyBeyondersEnemy(), id: safeUuid(), name: manual.trim() }),
                      () => setManual(""),
                    );
                }}
              >
                <input
                  className="input-dark min-w-0"
                  aria-label="Combatente manual"
                  placeholder="Nome do combatente"
                  maxLength={120}
                  value={manual}
                  onChange={(e) => setManual(e.target.value)}
                />
                <button className="btn-ghost-glass" disabled={!manual.trim()}>Adicionar manual</button>
              </form>
              <button className="btn-ghost-glass" type="button" onClick={() => setModal("bestiary")}>
                <BookOpen size={15} /> Abrir bestiário
              </button>
            </div>
          </fieldset>}
        </Modal>
      )}
      {modal === "new" && (
        <Modal open title="Criar sessão de combate" onClose={() => setModal(null)}>
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              run(
                async () =>
                  select(
                    await createCombatSession(campaignId, String(f.get("name")), String(f.get("location"))),
                  ),
                () => setModal(null),
              );
            }}
          >
            <label>
              Nome
              <input autoFocus className="input-dark w-full" required maxLength={120} name="name" />
            </label>
            <label>
              Local
              <input className="input-dark w-full" maxLength={200} name="location" />
            </label>
            <button disabled={busy} className="lotm-btn-gold">
              Criar sessão
            </button>
          </form>
        </Modal>
      )}
      {modal === "delete" && session && (
        <Modal open title={"Excluir " + session.name + "?"} onClose={() => setModal(null)}>
          <p>Os turnos, criaturas e objetivos desta sessão serão removidos.</p>
          <button
            disabled={busy}
            onClick={() =>
              run(
                () => deleteCombatSession(campaignId, session.id),
                () => setModal(null),
              )
            }
          >
            Confirmar exclusão
          </button>
        </Modal>
      )}
      {modal === "bestiary" && session && (
        <BeyondersBestiaryModal
          arenaImport
          busy={busy}
          onClose={() => setModal(null)}
          onClone={(e) =>
            run(
              () => createBeyondersCreature(campaignId, e),
              () =>
                pushToast({
                  title: "Criatura salva na campanha",
                  variant: "success",
                }),
            )
          }
          onInitiative={(e) =>
            run(
              () => addEnemy(e),
              () => setModal(null),
            )
          }
        />
      )}
      {modal === "stress" && session && (
        <BeyondersStressTestModal
          requireRealParty
          campaignId={campaignId}
          characters={characters}
          initialCreatures={activeEnemies}
          campaignCreatures={creatures}
          onClose={() => setModal(null)}
        />
      )}
    </section>
    {!session && <>
      <section className="ws-preparation">
        <details open={libraryRequest ? true : undefined}><summary>Biblioteca de ameaças e NPCs</summary>{libraryPanel}</details>
        <details><summary>Iniciativa pública dos jogadores</summary>{publicInitiative}</details>
        {decreesPanel}
      </section>
      {echoPanel}
    </>}
    </>
  );
}
