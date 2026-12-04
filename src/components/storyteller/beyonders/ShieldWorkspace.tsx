"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Columns3, PanelRightClose } from "lucide-react";
import "./workspace.css";

const layouts = { standard: "Padrão", cris: "Estilo C.R.I.S.", focus: "Foco" };
const densities = { compact: "Compacto", normal: "Padrão", spacious: "Amplo" };
type Layout = keyof typeof layouts;
type Density = keyof typeof densities;
type Side = "roster" | "echo";
type Prefs = { layout: Layout; density: Density; roster: number; echo: number; collapsed: boolean;
  objectives: boolean; library: boolean; objectivesOpen: boolean; libraryOpen: boolean };
const initial: Prefs = { layout:"standard", density:"normal", roster:300, echo:270, collapsed:false,
  objectives:true, library:true, objectivesOpen:true, libraryOpen:false };
const key = "chronicle:beyonders:combat-workspace:v1";
const clamp = (n:number, min:number, max:number) => Math.min(max,Math.max(min,n));

function restore(): Prefs {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? "{}");
    const prefs = {...initial};
    if (Object.hasOwn(layouts,data.layout)) prefs.layout = data.layout;
    if (Object.hasOwn(densities,data.density)) prefs.density = data.density;
    for (const side of ["roster","echo"] as const)
      if (Number.isFinite(data[side])) prefs[side] = clamp(data[side],160,650);
    for (const flag of ["collapsed","library","objectives","libraryOpen","objectivesOpen"] as const)
      if (typeof data[flag] === "boolean") prefs[flag] = data[flag];
    return prefs;
  } catch { return {...initial}; }
}
export function ShieldWorkspace({ toolbar, roster, inspector, echo, add, objectives, library, extra, pane, libraryRequest, echoRequest }:{
  toolbar(organize: ReactNode): ReactNode;
  roster:ReactNode; inspector:ReactNode; echo:ReactNode; add:ReactNode; objectives:ReactNode; library:ReactNode;
  extra:ReactNode; pane:string; libraryRequest:string; echoRequest:number;
}) {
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
    if(libraryRequest) set(p=>({...p,library:true,libraryOpen:true}));
  },[libraryRequest]);
  useEffect(()=>{
    const node = grid.current!;
    const observer = new ResizeObserver(([entry])=>measure(entry.contentRect.width));
    observer.observe(node); return ()=>observer.disconnect();
  },[]);
  const change = (patch:Partial<Prefs>) => set(p=>({...p,...patch}));
  const collapsed = prefs.layout === "focus" || prefs.collapsed;
  // Reserve space for the inspector even when the app sidebar or window changes width.
  const available = Math.max(0,width-16-Math.min(320,width*.36));
  const minimum = Math.min(195,Math.floor(available*.43));
  const echoWidth = collapsed ? 38 : clamp(prefs.echo,minimum,Math.min(650,available-minimum));
  const rosterWidth = clamp(prefs.roster,minimum,Math.min(650,available-echoWidth));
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
  const organize = <details className="ws-menu"><summary><Columns3 size={15}/>Organizar tela</summary>
      <div className="ws-options">
        <fieldset><legend>Ordem das colunas</legend>{(Object.keys(layouts) as Layout[]).map(layout=><button key={layout} aria-pressed={layout===prefs.layout} onClick={()=>change({layout,collapsed:layout==="focus"})}>{layouts[layout]}</button>)}</fieldset>
        <fieldset><legend>Densidade</legend>{(Object.keys(densities) as Density[]).map(density=><button key={density} aria-pressed={density===prefs.density} onClick={()=>change({density})}>{densities[density]}</button>)}</fieldset>
        <label><input type="checkbox" checked={!collapsed} onChange={()=>collapsed?reopen():change({collapsed:true})}/> Eco da Névoa</label>
        <label><input type="checkbox" checked={prefs.objectives} onChange={e=>change({objectives:e.target.checked})}/> Objetivos de Conflito</label>
        <label><input type="checkbox" checked={prefs.library} onChange={e=>change({library:e.target.checked})}/> Biblioteca de Ameaças</label>
        <button onClick={()=>set({...initial})}>Restaurar padrão</button>
      </div></details>;
  return <section className="ws" data-layout={prefs.layout} data-density={prefs.density} data-collapsed={collapsed} data-mobile={pane}>
    {toolbar(organize)}
    <div className="ws-grid" ref={grid} style={{"--roster":rosterWidth+"px","--echo":echoWidth+"px"} as CSSProperties}>
      <section className="ws-roster"><header>Ordem de Conflito{add}</header><div className="ws-body">{roster}
        <details hidden={!prefs.objectives} open={prefs.objectivesOpen} onToggle={e=>{const open=e.currentTarget.open;set(p=>p.objectivesOpen===open?p:{...p,objectivesOpen:open});}}><summary>Objetivos de Conflito</summary>{objectives}</details>
        <details hidden={!prefs.library} open={prefs.libraryOpen} onToggle={e=>{const open=e.currentTarget.open;set(p=>p.libraryOpen===open?p:{...p,libraryOpen:open});}}><summary>Biblioteca de ameaças e NPCs</summary>{library}</details>{extra}
      </div></section>
      {separator("roster")}
      <section className="ws-inspector"><div className="ws-body">{inspector}</div></section>
      {separator("echo")}
      <section className="ws-echo"><header>Eco da Névoa<button aria-label="Recolher Eco da Névoa" onClick={()=>change({collapsed:true})}><PanelRightClose size={16}/></button></header>
        <div className="ws-body">{echo}</div><button className="ws-rail" onClick={reopen} aria-label="Expandir Eco da Névoa">Eco da Névoa</button></section>
    </div>
  </section>;
}
