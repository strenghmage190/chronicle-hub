"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Columns3, PanelLeftClose, PanelRightClose } from "lucide-react";
import "./workspace.css";

const layouts = { standard: "Padrão", cris: "Estilo C.R.I.S.", focus: "Foco" };
const densities = { compact: "Compacto", normal: "Padrão", spacious: "Amplo" };
type Layout = keyof typeof layouts;
type Density = keyof typeof densities;
type Side = "roster" | "echo";
type Prefs = { layout: Layout; density: Density; roster: number; echo: number; collapsed: boolean;
  objectives: boolean; library: boolean };
const initial: Prefs = { layout:"standard", density:"normal", roster:0, echo:0, collapsed:false,
  objectives:true, library:true };
const key = "chronicle:beyonders:combat-workspace:v1";
const clamp = (n:number, min:number, max:number) => Math.min(max,Math.max(min,n));

function restore(): Prefs {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? "{}");
    const prefs = {...initial};
    if (Object.hasOwn(layouts,data.layout)) prefs.layout = data.layout;
    if (Object.hasOwn(densities,data.density)) prefs.density = data.density;
    for (const side of ["roster","echo"] as const)
      if (Number.isFinite(data[side]) && data[side] > 0) prefs[side] = clamp(data[side],160,650);
    for (const flag of ["collapsed","library","objectives"] as const)
      if (typeof data[flag] === "boolean") prefs[flag] = data[flag];
    return prefs;
  } catch { return {...initial}; }
}
export function ShieldWorkspace({
  toolbar, roster, inspector, echo, add, objectives, objectiveCount, primaryProgress,
  combatantCount, openPublic, openLibrary, pane, echoRequest,
}: {
  toolbar(organize: ReactNode): ReactNode;
  roster: ReactNode;
  inspector: ReactNode;
  echo: ReactNode;
  add(showLibrary: boolean): ReactNode;
  objectives: ReactNode;
  objectiveCount: number;
  primaryProgress?: { name: string; total: string };
  combatantCount: number;
  openPublic(): void;
  openLibrary(): void;
  pane: string;
  echoRequest: number;
}) {
  const [showObjectives, setShowObjectives] = useState(false);
  const [prefs,set] = useState<Prefs>(initial);
  const [ready,loaded] = useState(false);
  const lastEchoRequest = useRef(echoRequest);
  useEffect(()=>{
    if(lastEchoRequest.current !== echoRequest) set(p=>({...p,collapsed:false,layout:p.layout==="focus"?"standard":p.layout}));
    lastEchoRequest.current=echoRequest;
  },[echoRequest]);
  const grid = useRef<HTMLDivElement>(null);
  const [width,measure] = useState(1000);
  const drag = useRef<{id:number;x:number;start:number}|null>(null);
  useEffect(()=>{ set(restore()); loaded(true); },[]);
  useEffect(()=>{ if(ready) try { localStorage.setItem(key,JSON.stringify(prefs)); } catch {} },[ready,prefs]);
  useEffect(()=>{
    const node = grid.current!;
    const observer = new ResizeObserver(([entry])=>measure(entry.contentRect.width));
    observer.observe(node); return ()=>observer.disconnect();
  },[]);
  const change = (patch:Partial<Prefs>) => set(p=>({...p,...patch}));
  const collapsed = prefs.layout === "focus" || prefs.collapsed;
  // Reserve space for the inspector even when the app sidebar or window changes width.
  const available = Math.max(0, width - 16 - Math.min(360, width * .38));
  const columns = width - 16;
  const minimum = Math.min(195,Math.floor(available*.43));
  const echoWidth = collapsed ? 38 : clamp(prefs.echo || columns * .26,minimum,Math.min(650,available-minimum));
  const rosterWidth = clamp(prefs.roster || columns * .30,minimum,Math.min(650,available-echoWidth));
  function separator(side:Side) {
    const isEcho = side === "echo";
    const sign = isEcho && prefs.layout !== "cris" ? -1 : 1;
    const value = isEcho ? echoWidth : rosterWidth;
    const max = Math.min(650,available-(isEcho ? rosterWidth : echoWidth));
    const resize = (n:number) => change({[side]:Math.round(clamp(n,minimum,max))});
    return <div className={'ws-split ws-split-'+side} role="separator" aria-label={'Redimensionar '+(isEcho?'Eco da Névoa':'Ordem de Conflito')}
      aria-orientation="vertical" aria-valuemin={minimum} aria-valuemax={Math.round(max)} aria-valuenow={Math.round(value)}
      tabIndex={isEcho && collapsed ? -1 : 0} onDoubleClick={()=>change({[side]:initial[side]})}
      onKeyDown={e=>{ if(e.key==="ArrowLeft" || e.key==="ArrowRight"){ e.preventDefault();resize(value+sign*(e.key==="ArrowLeft"?-16:16)); } }}
      onPointerDown={e=>{ if(e.button!==0)return; e.currentTarget.setPointerCapture(e.pointerId); drag.current={id:e.pointerId,x:e.clientX,start:value}; }}
      onPointerMove={e=>{ const d=drag.current;if(d?.id===e.pointerId) resize(d.start+sign*(e.clientX-d.x)); }}
      onLostPointerCapture={()=>{drag.current=null;}}/>;
  }
  const reopen=()=>change({collapsed:false,layout:prefs.layout==="focus"?"standard":prefs.layout});
  const organize = <details className="ws-menu"><summary className="ws-tool" title="Organizar tela" aria-label="Organizar tela"><Columns3 size={16}/></summary>
      <div className="ws-options">
        <fieldset><legend>Ordem das colunas</legend>{(Object.keys(layouts) as Layout[]).map(layout=><button key={layout} aria-pressed={layout===prefs.layout} onClick={()=>change({layout,collapsed:layout==="focus"})}>{layouts[layout]}</button>)}</fieldset>
        <fieldset><legend>Densidade</legend>{(Object.keys(densities) as Density[]).map(density=><button key={density} aria-pressed={density===prefs.density} onClick={()=>change({density})}>{densities[density]}</button>)}</fieldset>
        <label><input type="checkbox" checked={!collapsed} onChange={()=>collapsed?reopen():change({collapsed:true})}/> Eco da Névoa</label>
        <label><input type="checkbox" checked={prefs.objectives} onChange={e=>change({objectives:e.target.checked})}/> Objetivos de Conflito</label>
        <label><input type="checkbox" checked={prefs.library} onChange={e=>change({library:e.target.checked})}/> Biblioteca de Ameaças</label>
        <button type="button" className="btn-ghost-glass mt-1" onClick={()=>set({...initial})}>Restaurar padrão</button>
      </div></details>;
  const objectivesActive = prefs.objectives && showObjectives;
  const CollapseIcon = prefs.layout === "cris" ? PanelLeftClose : PanelRightClose;
  return <section className="ws" data-layout={prefs.layout} data-density={prefs.density} data-collapsed={collapsed} data-mobile={pane}>
    {toolbar(organize)}
    <div className="ws-grid" ref={grid} style={{"--roster":rosterWidth+"px","--echo":echoWidth+"px"} as CSSProperties}>
      <section className="ws-roster">
        <header>
          <h2 className="font-display">Ordem de Conflito</h2>
          <span className="ws-header-count font-mono-num" title="Combatentes">{combatantCount}</span>
          {add(prefs.library)}
        </header>
        <div className="ws-body ws-roster-scroll" hidden={objectivesActive}>{roster}</div>
        {objectivesActive && <div className="ws-body">{objectives}</div>}
        {!objectivesActive && prefs.objectives && primaryProgress && (
          <button type="button" className="btn-ghost-glass ws-primary-progress" title={primaryProgress.name} onClick={() => setShowObjectives(true)}>
            <span className="truncate">{primaryProgress.name}</span>
            <span className="font-mono-num">{primaryProgress.total}</span>
          </button>
        )}
        <nav className="ws-roster-footer" aria-label="Ferramentas da Ordem de Conflito">
          {prefs.objectives && (
            <button type="button" className="btn-ghost-glass" title="Objetivos de Conflito" aria-pressed={objectivesActive}
              onClick={() => setShowObjectives(!objectivesActive)}>
              Objetivos <span className="font-mono-num">({objectiveCount})</span>
            </button>
          )}
          {prefs.library && <button type="button" className="btn-ghost-glass" title="Biblioteca de ameaças e NPCs"
            aria-haspopup="dialog" onClick={openLibrary}>Biblioteca</button>}
          <button type="button" className="btn-ghost-glass" title="Iniciativa pública dos jogadores"
            aria-label="Visão dos jogadores" aria-haspopup="dialog" onClick={openPublic}>Visão pública</button>
        </nav>
      </section>
      {separator("roster")}
      <section className="ws-inspector"><div className="ws-body">{inspector}</div></section>
      {separator("echo")}
      <section className="ws-echo"><header><h2 className="font-display">Eco da Névoa</h2><button className="btn-ghost-glass ws-tool" title="Recolher Eco da Névoa" aria-label="Recolher Eco da Névoa" onClick={()=>change({collapsed:true})}><CollapseIcon size={16}/></button></header>
        <div className="ws-body">{echo}</div><button className="ws-rail" onClick={reopen} aria-label="Expandir Eco da Névoa">Eco da Névoa</button></section>
    </div>
  </section>;
}
