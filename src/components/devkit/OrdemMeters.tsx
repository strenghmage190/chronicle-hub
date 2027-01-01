"use client";

import { balancedColumns } from "../character/gammaFear";
import { useGamma } from "../character/GammaPanel";
import { bonusSummary } from "./ordemBonuses";
import { createPortal } from "react-dom";
import { Modal } from "@/components/ui/Modal";
import { Credential, CredentialModal, Portrait } from "./OrdemCredential";
import type { StudyProtection } from "./ordemProtection";
import { OrdemGuard, type ScarReaction } from "./OrdemGuard";
import { initialDanger } from "./ordemGuard";
import { studyElement } from "./OrdemAffinity";
import { OrdemArchiveRest } from "./OrdemArchiveRest";
import type { RestContext } from "./ordemArchiveRest";
import { OrdemInterlude } from "./OrdemInterlude";
import { peMax, pdMax } from "./ordemRest";
import { Notebook, NotebookStrip } from "./OrdemNotebook";
import { sampleJournal } from "./ordemJournal";
import { sampleIdentity } from "./ordemIdentity";
import { useState, useId, type CSSProperties, type ReactNode } from "react";
import { Camera, Pencil, MoonStar, HeartPulse, Eye, Zap, TriangleAlert, Activity, Brain, BatteryCharging, Flame, Backpack, RotateCcw, ChevronDown } from "lucide-react";
import { ResourceFill } from "@/components/ui/ResourceFill";
import { OrdemVitalGauge, VitalFrame } from "./OrdemVitalGauge";
import { vitalRows } from "./ordemVitals";
export { vitalRows } from "./ordemVitals";
import { OrdemAfflictions } from "./OrdemAfflictions";
import type { Effect } from "./ordemEffects";
import { advancePowerTurn, type ActivePower } from "./ordemPowers";
import { renderCompendiumRuleText } from "@/components/compendium/CompendiumMechanics";
import "./ordem-meters.css";
import { tickConditions, vitalConditions } from "./ordemStudyConditions";

type Edition = "arquivo" | "vigilia" | "legado";

const tracks = {
  pv: { label: "Vida", unit: "PV", icon: Activity, max: 30 },
  san: { label: "Sanidade", unit: "SAN", icon: Brain, max: 24 },
  pe: { label: "Esforço", unit: "PE", icon: BatteryCharging, max: peMax },
  pd: { label: "Determinação", unit: "PD", icon: Flame, max: pdMax },
  load: { label: "Carga avulsa", unit: "", icon: Backpack, max: 15 },
};
type Track = keyof typeof tracks;

export function sampleMeters(edition: Edition, critical: boolean, empty: boolean, long = false) {
  const beta = edition === "vigilia";
  const low = critical || empty;
  return {
    lastRest: "", tempPD: 0,
    protection: 0, reaction: "", blocked: false,
    danger: initialDanger(low && !beta),
    manifestation: "Conhecimento", connection: "", affinity: "", pact: "",
    journal: sampleJournal(edition, empty, long),
    identity: sampleIdentity(edition, empty, long),
    pvMax: beta ? 22 : tracks.pv.max,
    pv: low ? 0 : beta ? 18 : 26,
    sanMax: tracks.san.max,
    used: [] as string[],
    turnUses: [] as string[],
    powerElements: {} as Record<string, string>, activePowers: [] as ActivePower[],
    cursed: false,
    san: low ? 0 : 18,
    pe: low ? 0 : 12,
    pd: low ? 0 : 15,
    nex: empty ? 0 : 35,
    survivorStage: 1,
    level: beta ? 3 : 6,
    load: 0,
    determination: beta,
    effects: [] as Effect[], turnLog: [] as string[], fearCount: 0, horrorLog: [] as string[],
    rank: 0,
    injuries: 0,
    traumas: 0,
  };
}
type Values = ReturnType<typeof sampleMeters>;

// A escala é apenas visual. Nível, NEX e carga não representam dano.
export function meterWear(values: Values, peLimit = tracks.pe.max, pdLimit = tracks.pd.max) {
  const physical = Math.max(0, 1 - values.pv / Math.max(1, values.pvMax));
  const mental = values.determination
    ? Math.max(0, 1 - values.pd / Math.max(1, pdLimit))
    : Math.max(0, 1 - values.san / Math.max(1, values.sanMax));
  const fatigue = values.determination ? 0 : Math.max(0, 1 - values.pe / Math.max(1, peLimit));
  const strain = values.effects.length;
  const damage = Math.floor(Math.max(physical, mental, fatigue * .75) * 4);
  return { physical, mental, fatigue, stage: Math.min(4, damage + strain) };
}

export function Meter({ id, value, max, status, change, vitalElement, mark, vigilia }: {
  vigilia?: boolean;
  mark?: ReactNode;
  vitalElement?: string;
  id: Track;
  value: number;
  max: number;
  status?: string;
  change: (value: number) => void;
}) {
  const context=useGamma();const gamma=id==="pv"||id==="pd"?context:null;
  const temp=gamma?(id==="pv"?gamma.g.tempPV:gamma.g.tempPD):0;
  const { label, unit, icon } = tracks[id];
  const Icon = vitalElement ? ({ pv: HeartPulse, san: Eye, pe: Zap, pd: Flame, load: Backpack })[id] : icon;
  const [input, setInput] = useState<string | null>(null);
  const clamp = (number: number) => Math.max(0, Math.min(max, Math.round(number)));
  const deltas = [-1, 1];
  return (
    <div className="om-meter" data-track={id} data-empty={value === 0}
      style={{ "--points": max, "--depletion": 1 - value / Math.max(1, max) } as CSSProperties}>
      {mark}
      <div className="om-label">
        <label>
          {mark ? label : vitalElement ? <>
            <span className="op1-badge" aria-hidden><VitalFrame element={vitalElement} />
              <Icon key={value} size={24} />
            </span>
            <span className="op1-resource">{label}</span>
          </>
            : <><Icon size={19} aria-hidden />{label}</>}
          <span className="font-mono-num om-value">
            <input type="number" aria-label={label} min={0} max={max} step="any" inputMode="numeric"
              value={input ?? value} onFocus={e => e.currentTarget.select()}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter") e.currentTarget.blur();
                if (e.key === "Escape") {
                  e.currentTarget.value = String(value);
                  e.currentTarget.blur();
                }
              }}
              onBlur={e => {
                const number = e.currentTarget.valueAsNumber;
                if (Number.isFinite(number) && clamp(number) !== value) change(clamp(number));
                setInput(null);
              }} />
            <span>{`/ ${max}`}</span>
            {unit && <small>{unit}</small>}
          </span>
        </label>
      </div>
      <div className="om-controls">
        {deltas.map(delta => {
          const next = clamp(value + delta);
          return <button key={delta} type="button" className="font-mono-num"
            aria-label={`${delta < 0 ? "Diminuir" : "Aumentar"} ${label}`}
            disabled={next === value} onClick={() => change(next)}>
            {vitalElement ? <>
              <VitalFrame element={vitalElement} />
              <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="2.2">
                <path d={delta < 0 ? "M3 10H17" : "M3 10H17M10 3V17"} />
              </svg>
            </> : delta < 0 ? "−" : "+"}
          </button>;
        })}
        {vitalElement || (vigilia && id === "pv") ? <OrdemVitalGauge label={label} unit={unit} value={value} max={max} change={change} />
          : gamma?<div className="gx-tally" role="group" aria-label={label+" · "+value+" de "+max}
          style={{gridTemplateColumns:"repeat("+balancedColumns(max)+",minmax(0,1fr))"}}>
          {Array.from({length:Math.min(max,200)},(_,i)=>{
            const n=i+1,after=n===value?n-1:n;
            return <button type="button" key={n} aria-pressed={n<=value} aria-label={label+" para "+after}
              tabIndex={n===Math.min(200,Math.max(1,value))?0:-1}
              onKeyDown={e=>{
                const delta=e.key==="ArrowLeft"||e.key==="ArrowDown"?-1:e.key==="ArrowRight"||e.key==="ArrowUp"?1:0;
                if(!delta)return;
                e.preventDefault();
                const next=clamp(value+delta);
                change(next);
                e.currentTarget.parentElement?.querySelectorAll("button")[Math.max(0,next-1)]?.focus();
              }}
              onClick={()=>change(after)}><i/></button>
          })}
          {temp>0&&<small>+{temp} temporários</small>}
          {max>200&&<small>+{max-200} pontos na reserva</small>}
        </div>:<div className="om-track" role="meter" aria-label={label}
          aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}
          aria-valuetext={`${value} de ${max} ${unit}`}>
          <ResourceFill current={value} max={max} className="om-fill" />
          {!gamma && id === "pv" && <svg aria-hidden="true" viewBox="0 0 400 60" preserveAspectRatio="none">
            <path d={value === 0 ? "M0 32H400" :
              "M0 32H19Q24 22 29 32H42L46 39 52 5 58 53 63 31H71Q81 12 91 32H119Q124 22 129 32H142L146 39 152 5 158 53 163 31H171Q181 12 191 32H219Q224 22 229 32H242L246 39 252 5 258 53 263 31H271Q281 12 291 32H319Q324 22 329 32H342L346 39 352 5 358 53 363 31H371Q381 12 391 32H400"} />
          </svg>}
        </div>}
      </div>
      {vigilia && id === "pv" && temp > 0 && <small className="gx-temp-pv">+{temp} PV temporários</small>}
      {status && <strong className="om-warning" role="status">{vitalElement && <TriangleAlert size={16} aria-hidden />}{status}</strong>}
    </div>
  );
}

export function OrdemMeters({ locked, liveElement, validateTrail, vitalMark, restControl, rest, autoMassive, protection, vitalElement, credentialHost, nextTurn, turnEffort, scar, preview, combatBar, rankStamp, onAdjust, edition, values, update, restore, spend, load, host, skin, value, startScene, portraitSrc, portraitEditor, editLimits, openNotebook, peLimit, pdLimit, learned, finishScene, applyDamage }: {
  vitalMark?: (track: Track) => ReactNode;
  restControl?: ReactNode;
  rest?: Partial<RestContext>;
  startScene: () => void;
  nextTurn?: () => void;
  turnEffort?: { spent: number; limit: number; unit: string };
  host: HTMLElement | null;
  skin: React.HTMLAttributes<HTMLDivElement>;
  value: (key: string) => number;
  spend: () => void;
  load: { armor: number; used: number; limit: number | null };
  edition: Edition;
  validateTrail?: (name: string) => string;
  preview?: (amount:number)=>string;
  rankStamp?: string;
  onAdjust?: (key: Exclude<Track, "load">, value: number) => void;
  values: Values;
  update: (patch: Partial<Values>) => void;
  restore?: () => void;
  portraitSrc?: string;
  portraitEditor?: ReactNode;
  editLimits?: ReactNode;
  openNotebook?: () => void;
  peLimit?: number;
  pdLimit?: number;
  learned?: string[];
  finishScene?: (patch: Partial<Values>) => void;
  locked?: boolean;
  liveElement?: string;
  vitalElement?: string;
  credentialHost?: HTMLElement | null;
  protection?: StudyProtection;
  combatBar?: HTMLElement | null;
  scar?: ScarReaction;
  autoMassive?:boolean;
  applyDamage?: React.ComponentProps<typeof OrdemGuard>["applyDamage"];
}) {
  const [expanded, setExpanded] = useState<Track | null>(null);
  const [dialog, setDialog] = useState<"identity" | "portrait" | "progress" | "notes" | "rest" | null>(null);
  const editorId = useId();
  const beta = edition === "vigilia";
  const gamma = useGamma();
  const survivor = edition === "arquivo" && values.identity.role === "Sobrevivente";
  const secondary = beta
    ? [
        { id: "level", name: "Nível", display: values.level },
      ] as const
    : [
        { id: "nex", name: survivor ? "Estágio" : "NEX", display: survivor ? values.survivorStage : values.nex + "%" },
        { id: "load", name: "Carga", display: load.used + "/" + load.limit },
      ] as const;

  const study = edition === "arquivo" && vitalElement;
  function advance() {
    if (nextTurn) return nextTurn();
    const regen = values.activePowers.find(e => e.bonuses?.regen)?.bonuses?.regen;
    const fast = values.activePowers.find(e => e.bonuses?.fastHealing)?.bonuses?.fastHealing;
    const gain = (fast ?? 0) + Math.min(regen ?? 0, Math.max(0, Math.floor(values.pvMax / 2) - values.pv));
    update({ ...advancePowerTurn(values), ...(study && { effects: tickConditions(values.effects), reaction: "", blocked: false }), ...(gain && { pv: Math.min(values.pvMax, values.pv + gain) }) });
  }
  const controls = <>
      {turnEffort && <small className="om-turn-effort">Gasto neste turno · {turnEffort.spent}/{turnEffort.limit} {turnEffort.unit}</small>}
      {editLimits}
  </>;
  const credential = <Credential rankStamp={liveElement ? undefined : rankStamp} portraitSrc={portraitSrc} identity={values.identity} open={() => setDialog("identity")} />;
  const free = load.limit === null ? 0 : Math.max(0, load.limit * 2 - load.used);
  return (
    <section inert={locked} className="ol-sheet om-panel" data-role={beta ? values.identity.role : undefined} aria-label="Medidores do agente">
      <header className="om-head">
        {gamma && portraitEditor ? (
          <div className="gx-credential">
            <button type="button" className="gx-name" aria-haspopup="dialog"
              aria-label={"Editar identidade de " + values.identity.name} onClick={() => setDialog("identity")}>
              <strong>{values.identity.name || "Sem identificação"} <Pencil size={14} aria-hidden /></strong>
              <span>{[values.identity.origin, values.identity.trail].filter(Boolean).join(" · ")}</span>
            </button>
            <div className="gx-rank">
              <span>{values.identity.role}</span>
              <button type="button" aria-haspopup="dialog" onClick={() => setDialog("progress")}>Nível {values.level}</button>
            </div>
            <button type="button" className="gx-portrait" aria-label="Trocar foto" title="Trocar foto"
              aria-haspopup="dialog" onClick={() => setDialog("portrait")}>
              <Portrait photo={values.identity.photo} portraitSrc={portraitSrc} />
              <span><Camera size={15} aria-hidden /> Foto</span>
            </button>
          </div>
        ) : credentialHost ? <>
          {createPortal(<div className="op1-credential">
            <h1>Ordo Realitas <span>/</span> Dossiê de agente</h1>
            {credential}
          </div>, credentialHost)}
          <strong>Estado do agente</strong>
          {(liveElement || vitalElement) && <span className="op1-mark" aria-hidden />}
        </> : credential}
        {dialog && host && createPortal(<div {...skin}>
          {dialog === "portrait" ? (
            <Modal open title="Trocar foto" eyebrow={values.identity.name} frameClassName="ol-sheet oi-modal gx-photo-editor"
              maxWidthClass="max-w-md" onClose={() => setDialog(null)}>
              {portraitEditor}
            </Modal>
          ) : dialog === "rest" && edition === "arquivo" ?
            <OrdemArchiveRest stats={values} element={vitalElement || studyElement(values)}
              context={{int:value("int"),training:value("Medicina"),peLimit:peLimit??peMax,pdLimit:pdLimit??pdMax,rank:rankStamp,...rest}}
              close={()=>setDialog(null)} complete={patch=>{
                if (finishScene) finishScene(patch);
                else { startScene(); update(patch); }
              }} />
            : dialog === "rest" ? <OrdemInterlude edition={edition} stats={values} presence={value("pre")}
            update={update} startScene={startScene} finishScene={finishScene} learned={learned} peLimit={peLimit} pdLimit={pdLimit} close={() => setDialog(null)} />
            : dialog === "notes" ? <Notebook journal={values.journal} edition={edition}
            save={journal => update({ journal })} close={() => setDialog(null)} />
            : <CredentialModal validateTrail={validateTrail} preview={preview} portraitSrc={portraitSrc} portraitEditor={gamma && portraitEditor ? <span>Para mudar a foto, use a câmera na ficha.</span> : portraitEditor} edition={edition} values={values} progress={dialog === "progress"}
            close={() => setDialog(null)} update={update} />}
        </div>, host)}
        {restore && <button type="button" className="om-restore" onClick={restore} aria-label="Restaurar exemplo" title="Restaurar exemplo">
          {vitalElement && <VitalFrame element={vitalElement} />}
          <RotateCcw size={17} /><span>Restaurar</span>
        </button>}
      </header>
      <NotebookStrip journal={values.journal} open={openNotebook ?? (() => setDialog("notes"))} />
      <div className="om-main">{vitalRows(values, edition, peLimit, pdLimit).map(row =>
        <Meter key={row.id} vigilia={beta} mark={vitalMark?.(row.id)} vitalElement={liveElement ?? vitalElement} {...row} change={value => onAdjust ? onAdjust(row.id, value) : update({ [row.id]: value })} />)}</div>
      {values.determination && !!values.tempPD && <small className="om-turn-effort">{values.tempPD} PD temporários · até o fim da cena</small>}
      {!liveElement && controls}
      {edition==="arquivo" && !!values.horrorLog.length &&
        <details className="om-horror">
          <summary><strong>Sobrevivendo ao Horror</strong> <span role="status">{values.horrorLog[0]}</span></summary>
          {values.horrorLog.slice(1).map((line,i)=><p key={i}>{line}</p>)}
          <small>Rolagens de Medo na cena · {values.fearCount}</small>
        </details>}
      <OrdemGuard autoMassive={autoMassive} protection={protection} affinityHost={liveElement ? null : credentialHost} nextTurn={study ? advance : nextTurn} scar={scar} combatBar={combatBar} edition={edition} stats={values} value={value} update={update} host={host} skin={skin}
        armor={load.armor} spend={spend} applyDamage={applyDamage} />
      {((!study && nextTurn) || values.activePowers.length > 0 || values.turnUses.length > 0 || values.cursed) &&
        <section className="om-active" aria-label="Efeitos ativos">
          <div><strong>Efeitos ativos</strong>
            {(nextTurn || values.turnUses.length > 0 || values.activePowers.some(item => item.duration === "Turno" || item.rounds || item.bonuses?.regen || item.bonuses?.fastHealing)) &&
              <button type="button" onClick={advance}>Próximo turno</button>}
          </div>
          {values.activePowers.map(effect => <details key={JSON.stringify([effect.name, effect.weapon, !!effect.passive, !!effect.ritual, !!effect.singleHit])}>
            <summary>{effect.name} <small>{bonusSummary(effect) && bonusSummary(effect) + " · "}{effect.affinity && "Afinidade · " + effect.affinity + " · "}
              {effect.rounds ? effect.rounds + (effect.rounds === 1 ? " rodada" : " rodadas") : effect.duration}</small></summary>
            <p>{renderCompendiumRuleText(effect.note)}</p>
            {effect.ritual && effect.name === "Embaralhar" && !!effect.bonuses?.defense &&
              <button type="button" onClick={() => update({ activePowers: values.activePowers.flatMap(item => {
                if (item !== effect) return [item];
                const defense = (item.bonuses?.defense ?? 0) - 2;
                return defense > 0 ? [{ ...item, bonuses: { ...item.bonuses, defense } }] : [];
              }) })}>Perder cópia · −2 Defesa</button>}
            {!effect.passive && <button type="button" onClick={() => update({ activePowers: values.activePowers.filter(item => item !== effect) })}>Encerrar efeito</button>}
          </details>)}
          {values.cursed && <details><summary>Golpes Amaldiçoados <small>Próximo ataque</small></summary>
            <p>Use Ocultismo no lugar de Luta ou Pontaria.</p>
            <button type="button" onClick={() => update({ cursed: false })}>Encerrar efeito</button>
          </details>}
          {values.turnUses.filter(name => !values.activePowers.some(item => item.name === name)).map(name =>
            <small key={name}>{name} · usado neste turno</small>)}
        </section>}
      <div className="om-index" data-beta={beta}>
        {!gamma && secondary.map(({ id, name, display }) => (
          <button type="button" key={id} aria-expanded={id === "load" ? expanded === id : undefined}
            aria-controls={id === "load" ? editorId : undefined} aria-haspopup={id !== "load" ? "dialog" : undefined}
            onClick={() => id === "load" ? setExpanded(expanded === id ? null : id) : setDialog("progress")}>
            {name} <b className="font-mono-num">{display}</b><ChevronDown size={13} aria-hidden />
          </button>
        ))}
        <OrdemAfflictions study={study || (edition==="arquivo" && nextTurn) ? {
          element: study || values.affinity || "Medo",
          vitals: vitalConditions(values), advance,
          ...(!study && {
            log:values.turnLog,
            crisis:(dying:boolean)=>update({danger:{...values.danger,[dying?"dying":"mad"]:true}}),
          }),
        } : undefined} startScene={startScene} edition={edition} stats={values} update={update} host={host} skin={skin} value={value} />
      </div>
      <div id={editorId} hidden={!expanded} className="om-editor" onKeyDown={event => {
        if (event.key === "Escape") {
          document.querySelector<HTMLButtonElement>(`[aria-controls="${editorId}"][aria-expanded="true"]`)?.focus();
          setExpanded(null);
        }
      }}>
        {expanded && (!free && !values.load ? <p>Sem espaço para carga avulsa.</p> :
          <Meter id="load" value={values.load} max={values.load + free} change={load => update({ load })} />)}
      </div>
      <div className="or-foot">
        {restControl ?? <button className="or-open" data-refuge={edition==="arquivo"?vitalElement||studyElement(values):undefined} aria-haspopup="dialog" onClick={() => setDialog("rest")}>
          <MoonStar size={17} />{beta ? "Recuperação" : "Interlúdio"}
        </button>}
        {edition === "arquivo" && <label className="om-option" title="Sobrevivendo ao Horror">
          <input type="checkbox" checked={values.determination} aria-label="Usar Determinação · Sobrevivendo ao Horror"
            onChange={e => update({ determination: e.target.checked })} />
          <span>{vitalElement || liveElement ? "Determinação" : "Usar Determinação"}</span><b aria-hidden>PD</b>
        </label>}
      </div>
      {liveElement && controls}
    </section>
  );
}
