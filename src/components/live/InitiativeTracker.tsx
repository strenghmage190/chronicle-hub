"use client";
import { Conflict, Stats, BeastControls } from "../storyteller/EtmosConflict";
import { actions, advanceTurn, compareInitiative } from "@/lib/systems/etmosDesk";
import { Stamp } from "../character/etmos/Stamp";

import "./encounter.css";
import { AssimSceneSetup } from "./AssimSceneSetup";
import { EncounterTemplates } from "./EncounterTemplates";
import { ResourceBar } from "./CombatRoster";
import { safeUuid } from "@/lib/utils";
import { PrepareInitiative } from "./PrepareInitiative";
import { SceneJournal } from "./SceneJournal";
import { ConditionDuration } from "./ConditionDuration";
import type { SceneRecord } from "@/lib/firebase/sceneJournal";
import { nextDeadline, markDue } from "@/lib/systems/conditionTurns";
import { defenseReactions } from "@/lib/systems/ordemCombat";
import { normalizeOrdemData } from "@/lib/systems/ordem";
import { getSystemMeta } from "@/lib/systems/catalog";
import { TurnSeal } from "./TurnSeal";
import { CombatRoster } from "./CombatRoster";
import { InitiativeBadge, useInitiativeCharacterLookup } from "./InitiativeBadge";
import { InitiativeInspector } from "./InitiativeInspector";
import {
  ArrowDownWideNarrow,
  ChevronLeft,
  ChevronRight,
  Plus,
  Eye,
  EyeOff,
  Flag,
  SlidersHorizontal,
  UserPlus,
  Users,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useInitiative } from "./useInitiative";
import { useMemo, useState, type ReactNode } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  DEFAULT_INITIATIVE_STATE,
  saveInitiativeState,
} from "@/lib/firebase/live";
import type { CampaignSystem } from "@/lib/systems/types";
import type {
  CampaignInitiativeState,
  CharacterData,
  InitiativeEntry,
  NpcPublic,
} from "@/lib/v5/types";

const QUICK_CONDITIONS_BY_SYSTEM: Record<CampaignSystem, string[]> = {
  vtm_v5: ["Frenesi", "Compulsão", "Torpor", "Ferido", "Caído", "Ofuscado"],
  vtm_v20: ["Frenesi", "Rötschreck", "Torpor", "Ferido", "Caído", "Incapacitado"],
  ordem_paranormal: [
    "Morrendo",
    "Sangrando",
    "Vulnerável",
    "Enlouquecendo",
    "Caído",
    "Inconsciente",
  ],
  assimilacao: [
    "Suscetível",
    "Debilitado",
    "Incapacitado",
    "Exausto",
    "Caído",
    "Pressionado",
  ],
  beyonders: ["Ferido", "Sangrando", "Atordoado", "Vulnerável", "Caído", "Em agonia"],
  etmos: ["Cansado","Exausto","Esgotado","Inconsciente"],
  generic: ["Ferido", "Sangrando", "Atordoado", "Vulnerável", "Caído", "Incapacitado"],
};

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function InitiativeTracker({
  campaignId,
  isStoryteller,
  system = "vtm_v5",
  proezas,
  characters = [],
  npcs = [],
  renderSheet,
  openBestiary,
  initialSelection,
}: {
  campaignId: string;
  isStoryteller: boolean;
  system?: CampaignSystem;
  proezas?: boolean;
  characters?: CharacterData[];
  npcs?: NpcPublic[];
  renderSheet?: (char: CharacterData) => ReactNode;
  openBestiary?: () => void;
  initialSelection?: string;
}) {
  const { pushToast } = useToast();
  const quickConditions = QUICK_CONDITIONS_BY_SYSTEM[system] ?? QUICK_CONDITIONS_BY_SYSTEM.generic;

  const findLinkedCharacter = useInitiativeCharacterLookup(characters);
  const npcsById = useMemo(() => new Map(npcs.map(npc => [npc.id, npc])), [npcs]);

  const {scene,saving,save:persist}=useInitiative(campaignId)
  const ordem = system === "ordem_paranormal";
  const [inspectMobile, setInspectMobile] = useState(false);
  const [reactions, setReactions] = useState<Record<string, {round:number; skill:string}>>({});
  const [resolved, setResolved] = useState<Record<string, boolean>>({});
  const [draftName,setDraftName]=useState<string>()
  const state=scene??DEFAULT_INITIATIVE_STATE
  const [prep,setPrep] = useState<{entries:InitiativeEntry[]; source:CampaignInitiativeState} | null>(null);
  const [journal,setJournal] = useState<SceneRecord | null>(null);
  const [customName, setCustomName] = useState("");
  const [importing, setImporting] = useState(false);
  const [customInit, setCustomInit] = useState(10);

  const sorted = (entries: InitiativeEntry[]) => [...entries].sort(system === "etmos" ? compareInitiative : (a,b) => b.initiative-a.initiative);
  const current = state.entries[state.turnIndex];
  const order = sorted(state.entries);
  const position = order.findIndex(entry => entry.id === current?.id) + 1;
  const wraps = position === order.length;
  const next = current && order.length > 1 ? order[wraps ? 0 : position] : undefined;
  const nextLabel = wraps ? `Rodada ${state.round + 1}` : "A seguir";
  const cue = `${state.round}-${current?.id}`;

  if (!isStoryteller) return null;

  const importPcs = async () => {
    const existingCharIds = new Set(
      state.entries.map((e) => e.characterId).filter((v): v is string => Boolean(v))
    );
    const existingNames = new Set(state.entries.map((e) => e.name.toLowerCase()));
    const additions: InitiativeEntry[] = characters
      .filter((c) => ((!ordem && system !== "beyonders") || (c.system ?? system) === system) && !existingCharIds.has(c.id) && !existingNames.has(c.name.toLowerCase()))
      .map((c) => ({
        id: makeId(),
        name: c.name,
        initiative: 10,
        kind: "pc",
        characterId: c.id,
        conditions: [],
        notes: "",
      }));
    if(system!=="beyonders"){
      const entries=[...state.entries,...additions];
      if(entries.length) setPrep({entries,source:state});
      return;
    }
    if (additions.length === 0) return;
    setImporting(true);
    try {
      if (system === "beyonders") {
        const { doc, getDoc } = await import("firebase/firestore");
        const { requireFirebaseDb } = await import("@/lib/firebase/config");
        const { rolarDados } = await import("../../../packages/beyonders-sheet/utils/narrativeDiceSystem");
        const perception = new Map<string, number>();
        await Promise.all(additions.map(async entry => {
          const sheet = await getDoc(doc(requireFirebaseDb(), "campaigns", campaignId, "characters", entry.characterId!, "beyonders", "sheet"));
          if (!sheet.exists()) throw new Error("Ficha Beyonders indisponível: " + entry.name);
          const attributes = sheet.get("agent.attributes") ?? {};
          const dice = rolarDados("d6", Math.max(0, Number(attributes.raciocinio) || 0));
          entry.initiative = dice.reduce((sum, die) => sum + die.simbolos.filter(symbol => symbol === "S").length, 0);
          perception.set(entry.id, Number(attributes.percepcao) || 0);
        }));
        additions.sort((a, b) => b.initiative - a.initiative || perception.get(b.id)! - perception.get(a.id)!);
      }
      await persist({ ...state, active: true, entries: [...state.entries, ...additions] });
    } catch (err) {
      pushToast({ title: "Erro ao importar combatentes", description: formatFirebaseError(err), variant: "error" });
    } finally { setImporting(false); }
  };

  const importVisibleNpcs = () => {
    const existingNpcIds = new Set(
      state.entries.map((e) => e.npcId).filter((v): v is string => Boolean(v))
    );
    const existingNames = new Set(state.entries.map((e) => e.name.toLowerCase()));
    const additions: InitiativeEntry[] = npcs
      .filter(
        (n) =>
          n.visibilityState !== "hidden" &&
          !existingNpcIds.has(n.id) &&
          !existingNames.has(n.name.toLowerCase())
      )
      .slice(0, 12)
      .map((n) => ({
        id: makeId(),
        name: n.name,
        initiative: 10,
        kind: "npc",
        npcId: n.id,
        conditions: [],
        notes: "",
      }));
    if (additions.length === 0) return;
    void persist({
      ...state,
      active: ordem ? state.active : true,
      entries: [...state.entries, ...additions],
    });
  };

  const addCustom = () => {
    if (!customName.trim()) return;
    const entry: InitiativeEntry = {
      id: makeId(),
      name: customName.trim(),
      initiative: customInit,
      kind: "other",
      conditions: [],
      notes: "",
    };
    setCustomName("");
    void persist({
      ...state,
      active: ordem ? state.active : true,
      entries: [...state.entries, entry],
    });
  };

  const replaceEntries = (entries: InitiativeEntry[]) => {
    const ordered = sorted(entries);
    const current = state.entries[state.turnIndex]?.id;
    const index = ordered.findIndex(e => e.id === current);
    void persist({...state,active:(system === "assimilacao" || ordem) && !ordered.length ? false : state.active,entries:ordered.map(e=>e.deadlines?.some(d=>!ordered.some(x=>x.id===d.anchor)) ? {...e,deadlines:e.deadlines.map(d=>ordered.some(x=>x.id===d.anchor)?d:{...d,due:true})} : e),turnIndex:index < 0 ? Math.min(state.turnIndex, Math.max(0, ordered.length-1)) : index});
  };
  const sortEntries = () => replaceEntries(state.entries);
  const stepTurn = (delta: number) => {
    const entries = sorted(state.entries);
    if (!entries.length) return;
    if (system === "etmos" && delta > 0) {
      const turnIndex = entries.findIndex(e => e.id === state.entries[state.turnIndex]?.id);
      persist(advanceTurn({...state, entries, turnIndex}));
      return;
    }
    const next = entries.findIndex(e => e.id === state.entries[state.turnIndex]?.id) + delta;
    const round = Math.max(1,state.round + (next < 0 ? -1 : next >= entries.length ? 1 : 0));
    const turnIndex = (next+entries.length)%entries.length;
    void persist({...state,entries:delta>0 ? entries.map(e=>markDue(e,round,entries[turnIndex].id)) : entries,round,turnIndex});
  };

  const toggleCondition = (entryId: string, cond: string) => {
    const entries = state.entries.map((e) => {
      if (e.id !== entryId) return e;
      const has = e.conditions.includes(cond);
      return {
        ...e,
        deadlines: (e.deadlines ?? []).filter(d => d.label !== cond),
        conditions: has ? e.conditions.filter((c) => c !== cond) : [...e.conditions, cond],
      };
    });
    void persist({ ...state, entries });
  };

  const live = state.active && current;
  const broadcastLabel = live ? "Ocultar faixa de turno" : "Exibir faixa de turno";
  const field = system === "assimilacao";
  const stepDisabled = (field && !live) || ((field || ordem) && saving);
  const endScene = () => setJournal({
    title: state.sceneName, round: state.round,
    names: state.entries.map(e => e.name), revision: state.updatedAt,
  });
  const sceneControls = (inspect: (id: string) => void) => (
    <>
      <header className="encounter-scene">
        <div className="encounter-scene-line">
          {system !== "etmos" && <span className="scene-system"><TurnSeal key={cue} system={system} />{field ? (live ? "Ao vivo" : "Preparação") : getSystemMeta(system).shortName}</span>}
          <button className="btn-ghost-glass encounter-broadcast" type="button" disabled={(field || ordem) && (!current || saving)} aria-pressed={state.active}
            aria-label={ordem ? broadcastLabel : undefined}
            title={ordem ? `${broadcastLabel}. A fila continua compartilhada com a mesa.` : "Alternar a visibilidade da iniciativa para os jogadores"}
            onClick={() => void persist({ ...state, active: !state.active })}>
            {system === "etmos" && <Stamp kind="olho" />}
            {ordem ? (live ? <Eye size={19} aria-hidden /> : <EyeOff size={19} aria-hidden />) : field ? (live ? "Ocultar dos jogadores" : "Mostrar aos jogadores") : state.active ? "Cena ao vivo" : "Ativar na mesa"}
          </button>
        </div>
        <h2>{field && !current ? "Preparar iniciativa" : state.sceneName || "Cena em andamento"}</h2>
        {(!field || current) && <div className="encounter-turn">
          <div className="encounter-round">{system === "etmos" && <TurnSeal key={cue} system={system} />}<small>Rodada</small><strong className="font-mono-num">{state.round}</strong></div>
          <div className="encounter-actor" aria-live="polite">
            <small>{live ? "Em turno" : current ? "Iniciativa preparada" : "Ordem de iniciativa"}{current && ` · ${position} de ${order.length}`}</small>
            {current ? <button type="button" className="actor-link" onClick={() => inspect(current.id)} aria-label={`Abrir turno de ${current.name}`}>
              <strong>{current.name}</strong><Eye size={15} aria-hidden="true" />
            </button> : <strong>Aguardando combatentes</strong>}
            {next && <button type="button" className="actor-link actor-next" onClick={() => inspect(next.id)}>
              {nextLabel} · {next.name}<ChevronRight size={14} aria-hidden="true"/>
            </button>}
          </div>
          {current && <div className="encounter-step">
            <button type="button" className="btn-ghost-glass" aria-label="Turno anterior" disabled={stepDisabled || (state.round <= 1 && position === 1)} onClick={() => stepTurn(-1)}><ChevronLeft size={16}/></button>
            <button type="button" className="btn-accent" disabled={stepDisabled} onClick={() => stepTurn(1)}>Próximo turno <ChevronRight size={16}/></button>
          </div>}
        </div>}
        {current && <div className="turn-track" aria-hidden="true">
          {order.map((entry, i) => <i key={entry.id} data-state={i + 1 === position ? "now" : i < position ? "past" : "future"} />)}
        </div>}
        {field && !current && <p>Escolha os Infectados, NPCs e perigos. Confira quem começa antes de mostrar a cena.</p>}
      </header>
      {system === "etmos" && openBestiary && <Conflict cid={campaignId} chars={characters} open={openBestiary} />}
      {field ? <div className="field-scene-tools">
        <button type="button" className={current ? "btn-ghost-glass" : "btn-accent"} disabled={saving}
          onClick={() => setPrep({entries:state.entries, source:state})}>
          <UserPlus size={16}/>{current ? "Participantes e ordem" : "Escolher participantes"}
        </button>
        {current && <button type="button" className="btn-danger" disabled={saving} onClick={endScene}>Encerrar cena</button>}
      </div> : <details className="encounter-tools" key={state.entries.length ? "populated" : "empty"} open={!state.entries.length && !openBestiary}>
        <summary>
          {ordem && <SlidersHorizontal size={17} aria-hidden />}
          {system === "etmos" && <Stamp kind="livro" />}Preparar cena
          {ordem ? <ChevronRight size={16} aria-hidden /> : <span>{openBestiary ? "Nome, ordem e encerramento" : "Participantes e iniciativa"}</span>}
        </summary>
        <div className="encounter-setup">
          <label>Nome da cena
            <input type="text" className="input-dark" value={draftName ?? state.sceneName}
              onChange={e => setDraftName(e.target.value)}
              onBlur={() => {if(draftName!==undefined && draftName!==state.sceneName) persist({...state,sceneName:draftName});setDraftName(undefined)}} placeholder="Emboscada no porto" />
          </label>
          <div className="my-2 flex flex-wrap gap-2">
            {!openBestiary && <><button
              type="button"
              onClick={() => void importPcs()}
              disabled={importing || saving}
              className="btn-ghost-glass inline-flex items-center gap-1 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium"
            >
              <UserPlus className="h-3.5 w-3.5" /> {system === "beyonders" ? "Rolar iniciativa dos agentes e importar" : ordem ? "Adicionar agentes" : "Preparar iniciativa e importar PCs"}
            </button>
            <button
              type="button"
              onClick={importVisibleNpcs}
              className="btn-ghost-glass inline-flex items-center gap-1 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium"
            >
              <Users className="h-3.5 w-3.5" /> Importar NPCs
            </button></>}
            <button
              type="button"
              title={ordem ? "Ordenar por iniciativa" : undefined}
              aria-label={ordem ? "Ordenar por iniciativa" : undefined}
              onClick={sortEntries}
              className="btn-ghost-glass inline-flex items-center gap-1 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium"
            >
              <ArrowDownWideNarrow size={17} aria-hidden />{!ordem && " Ordenar"}
            </button>
          </div>

          {!openBestiary && <div className="combatant-entry">
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              aria-label="Nome do combatente ou perigo" placeholder="Nome do combatente ou perigo"
              className="input-dark rounded-[var(--radius-control)] px-3 py-1.5 text-xs"
            />
            <input
              type="number"
              value={customInit}
              onChange={(e) => setCustomInit(Number(e.target.value) || 0)}
              className="input-dark font-mono-num w-20 rounded-[var(--radius-control)] px-2.5 py-1.5 text-center text-xs"
              aria-label="Valor de iniciativa"
              title="Valor de iniciativa"
            />
            <button
              type="button"
              disabled={!customName.trim()}
              onClick={addCustom}
              className={`${state.entries.length ? "btn-ghost-glass" : "btn-accent"} inline-flex items-center gap-1 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-semibold`}
            >
              <Plus className="h-3.5 w-3.5" /> Adicionar
            </button>
          </div>}

          {state.entries.length > 0 && <button type="button" disabled={saving} className="btn-danger encounter-end"
            onClick={endScene}>
            {ordem && <Flag size={16} aria-hidden />} Encerrar cena
          </button>}
        </div>
      </details>}
      {system==="generic" && <EncounterTemplates campaign={campaignId} state={state} characters={characters}/>}
      {state.entries.flatMap(e=>(e.deadlines??[]).filter(d=>d.due).map(d=><div className="scene-tool scene-actions" role="status" key={e.id+d.label}>
        <strong>{e.name} · {d.label}</strong><span>Revisar duração</span>
        <button className="btn-ghost-glass" onClick={()=>toggleCondition(e.id,d.label)}>Encerrar condição</button>
        <button className="btn-ghost-glass" onClick={()=>void persist({...state,entries:state.entries.map(row=>row.id===e.id?{...row,deadlines:row.deadlines?.filter(x=>x.label!==d.label)}:row)})}>Manter sem prazo</button>
      </div>))}
    </>
  );
  return (
    <section className="encounter" data-system={system} aria-label="Gerenciamento de combate">
      {saving && <span role="status" className="sr-only">Salvando iniciativa…</span>}
      <fieldset disabled={!scene} aria-busy={saving} className="contents">
      {prep && field && <AssimSceneSetup source={prep.source} characters={characters} npcs={npcs}
        close={() => setPrep(null)} save={next => saveInitiativeState(campaignId, next, prep.source)}/>}
      {prep && !field && <PrepareInitiative entries={prep.entries} characters={characters} system={system} close={()=>setPrep(null)}
        save={async entries=>{const source=prep.source;const previous=(ordem || source.active)?source.entries[source.turnIndex]?.id:undefined;
          await saveInitiativeState(campaignId,{...source,entries,turnIndex:Math.max(0,entries.findIndex(e=>e.id===previous))},source);}}/>}
      {journal && <SceneJournal campaignId={campaignId} scene={journal} close={()=>setJournal(null)} />}
      <CombatRoster followTurn
        onInspect={ordem ? () => setInspectMobile(window.matchMedia("(max-width: 767px)").matches) : undefined}
        etmos={system === "etmos"} key={initialSelection} initialSelection={initialSelection} renderPanels={(roster, inspector, inspect) => <>
          {sceneControls(inspect)}
          {order.length > 0 && <div className="encounter-body">
            <div className="encounter-columns">
              <section className="encounter-order"><h3>{system === "etmos" && <Stamp kind="raio" />}Ordem de iniciativa <span className="font-mono-num">{state.entries.length}</span></h3>{roster}</section>
              {inspectMobile ? (
                <Modal open title="Inspetor de combate" onClose={() => setInspectMobile(false)}>
                  {inspector}
                </Modal>
              ) : inspector}
            </div>
          </div>}
        </>} rows={order.map(entry => {
            const char = findLinkedCharacter(entry);
            const npc = entry.npcId ? npcsById.get(entry.npcId) : undefined;
            const name = system === "assimilacao" && npc?.visibilityState === "hidden" ? npc.name : entry.name;
            return {id: entry.id, name, enemy: entry.kind !== "pc", initiative: entry.initiative, active: (ordem || state.active) && entry.id === current?.id,
              portrait: char?.avatarUrl ?? npc?.avatarUrl,
              summary: <>
                {system === "etmos" && <Stats entry={entry} char={char} />}
                {entry.sceneResources ? entry.sceneResources.map(r=>`${r.label} ${r.current}/${r.max}`).join(" · ") : <InitiativeBadge proezas={proezas} character={char} campaignId={campaignId} system={system} className="text-[var(--text-secondary)]"/>}
                {entry.conditions.length > 0 && <span className="encounter-row-conditions">{entry.conditions.join(" · ")}</span>}
              </>};
          })} editInitiative={(id,value) => replaceEntries(state.entries.map(e => e.id === id ? {...e,initiative:value} : e))}
            remove={id => replaceEntries(state.entries.filter(e => e.id !== id))}>
            {id => {
              const entry = state.entries.find(e => e.id === id)!;
              const npc = entry.npcId ? npcsById.get(entry.npcId) : undefined;
              const inspected = system === "assimilacao" && npc?.visibilityState === "hidden" ? { ...entry, name: npc.name } : entry;
              const linked = findLinkedCharacter(entry);
              const reaction = reactions[id]?.round === state.round ? reactions[id].skill : "";
              const options = ordem && linked ? defenseReactions(normalizeOrdemData(linked.systemData)) : [];
              const reserves=entry.sceneResources;
              const changeReserves=(items:NonNullable<InitiativeEntry["sceneResources"]>)=>persist({...state,entries:state.entries.map(e=>e.id===id?{...e,sceneResources:items}:e)});
              return <InitiativeInspector sceneName={state.sceneName} key={id} entry={inspected} char={linked} portrait={npc?.avatarUrl} system={system} campaignId={campaignId}
                ordemControls={ordem && <>
                  {entry.kind === "pc" && (linked ? (
                    <details className="op-reactions">
                      <summary>{options.find(r => r.skill === reaction)?.label || "Reação livre"} · Rodada {state.round}</summary>
                      {options.map(r => (
                        <button key={r.skill} type="button" disabled={reaction ? reaction !== r.skill : !r.trained}
                          aria-pressed={reaction === r.skill}
                          onClick={() => setReactions(prev => ({ ...prev, [id]: {round:state.round, skill:reaction ? "" : r.skill} }))}>
                          {reaction === r.skill ? "Desfazer" : r.label}
                          <small>{r.trained ? r.when : `Exige treino em ${r.skill}`}</small>
                        </button>
                      ))}
                    </details>
                  ) : <button type="button" className="btn-ghost-glass px-3"
                    aria-pressed={!!reaction}
                    onClick={() => setReactions(prev => ({ ...prev, [id]: {round:state.round, skill:reaction ? "" : "Reação usada"} }))}>
                    {reaction || "Reação livre"} · Rodada {state.round}
                  </button>)}
                  {entry.npcId && <button type="button" className="btn-ghost-glass px-3"
                    aria-pressed={!!resolved[id]}
                    onClick={() => setResolved(prev => ({ ...prev, [id]: !prev[id] }))}>
                    {resolved[id] ? "Enigma resolvido · Reabrir" : "Marcar enigma como resolvido"}
                  </button>}
                </>}
                sceneReserves={system === "etmos" ? <>
                  {entry.id !== current?.id && <button type="button" className="btn-ghost-glass p-2"
                    aria-pressed={entry.conditions.includes(actions[3])}
                    disabled={!entry.conditions.includes(actions[3]) && entry.conditions.length >= 12}
                    onClick={() => toggleCondition(entry.id, actions[3])}>
                    {entry.conditions.includes(actions[3]) ? "Reação usada" : "Reação livre"}
                  </button>}
                  {entry.kind !== "pc" ?
                    <BeastControls entry={entry} patch={patch => replaceEntries(state.entries.map(e => e.id === id ? {...e,...patch} : e))} /> :
                    linked && renderSheet && <div className="encounter-resources">{renderSheet(linked)}</div>}
                </> :
                  system==="generic" && (reserves || !linked) ? <div className="scene-form">
                  {(reserves??[]).map(r=><ResourceBar key={r.id} label={r.label} current={r.current} max={r.max} color="var(--accent)"
                    adjust={d=>void changeReserves((reserves??[]).map(item=>item.id===r.id?{...item,current:Math.max(0,Math.min(item.max,item.current+d))}:item))}/>)}
                  <details><summary>Adicionar reserva da cena</summary><form className="scene-form" onSubmit={ev=>{ev.preventDefault();const f=new FormData(ev.currentTarget);
                    const label=String(f.get("label")).trim(), max=Number(f.get("max"));if(label && max>0)void changeReserves([...(reserves??[]),{id:safeUuid(),label,current:max,max}]);}}>
                    <label>Reserva<input name="label" required maxLength={64}/></label><label>Capacidade<input name="max" type="number" min={1} max={999} required defaultValue={10}/></label><button type="submit" className="btn-accent">Adicionar</button></form></details>
                </div>:undefined}
                duration={<ConditionDuration labels={entry.conditions} deadlines={entry.deadlines} anchors={order.map(e=>({id:e.id,name:e.name}))}
                  change={(label,anchor)=>void persist({...state,entries:state.entries.map(e=>e.id!==id?e:{...e,deadlines:[
                    ...(e.deadlines??[]).filter(d=>d.label!==label), ...(anchor ? [nextDeadline(label,anchor,state.round,order.map(e=>e.id),current?.id??"")]:[])]})})}/>}
                renderSheet={renderSheet} conditions={quickConditions} toggle={label => toggleCondition(id,label)}/>;
            }}
      </CombatRoster>
      </fieldset>
    </section>
  );
}
