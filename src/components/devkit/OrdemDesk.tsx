import type { CSSProperties, ReactNode, Ref } from "react";
import { ArrowLeft, Backpack, BookOpen, ChevronDown, Eye, FileSearch, ScanSearch, Swords } from "lucide-react";
import type { Edition } from "./ordemRoll";
import type { vitalRows } from "./ordemVitals";
import "./ordem-preview.css";

const pages = { os: "Perícias", oc: "Combate", og: "Grimório", oi: "Inventário", case: "Caso" };
const legadoPages = { ...pages, cards: "Evolução" };
const pageIcons = { os: ScanSearch, oc: Swords, og: BookOpen, oi: Backpack, case: FileSearch };

export function OrdemCover({href,back,focus,toggle,credential,disabled,children}:{
  href:string;back:string;focus:boolean;toggle:()=>void;credential:Ref<HTMLDivElement>;disabled:boolean;children:ReactNode;
}) {
  return <>
        <header className="op1-tools">
          <a href={href}><ArrowLeft size={17} />{back}</a>
          <span>Ordem Paranormal <b>1</b></span>
          {children}
          <button type="button" aria-label="Modo foco" title="Modo foco" aria-pressed={focus} onClick={toggle}>
            <Eye size={17} /><span>Modo foco</span>
          </button>
        </header>
        <div className="op1-cover" ref={credential} inert={disabled} />
  </>;
}

export function OrdemDesk({hidden,disabled,assembled,page,setPage,monitor,setMonitor,elemental,legado,edition,rows,children}:{
  hidden?:boolean;disabled?:boolean;assembled:boolean;page:string;setPage:(page:string)=>void;
  monitor:boolean;setMonitor:(visible:boolean)=>void;elemental:boolean;legado?:boolean;
  edition:Edition;rows:ReturnType<typeof vitalRows>;children:ReactNode;
}) {
  return <div className="ol-desk" hidden={hidden} data-page={assembled ? page : undefined}
    data-monitor={(elemental || legado) && monitor} inert={disabled}>
        {legado && assembled && <select className="rlp-page-picker" value={page} aria-label="Seção da ficha"
          onChange={e => { setPage(e.target.value); setMonitor(false); }}>
          {Object.entries(legadoPages).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>}
        {(elemental || (legado && assembled)) && <button type="button" className={elemental ? "op1-vitals" : "rlp-monitor"} aria-expanded={monitor} onClick={() => setMonitor(!monitor)}>
          {rows.map(row => <span key={row.id} data-track={row.id} data-alert={!!row.status}
            style={{ "--level": row.value / Math.max(1, row.max) * 100 + "%" } as CSSProperties}>
            {row.unit} <b className="font-mono-num">{row.value}/{row.max}</b>
          </span>)}<ChevronDown size={17} aria-hidden />
        </button>}
        {assembled && <div role="group" className="op-nav" aria-label="Seções da ficha">
          {Object.entries(legado ? legadoPages : pages).map(([id, name]) => {
            const Icon = pageIcons[id as keyof typeof pages];
            if (legado && id === "os") return null;
            return <button type="button" key={id} aria-pressed={page === id || (!!legado && page === "os" && id === "oc")} onClick={() => { setPage(id); setMonitor(false); }}>
              {elemental && <Icon size={17} aria-hidden />}
              {(elemental || edition === "vigilia") && id === "os" ? <><span className="op1-compact-tab">{name}</span><span className="op1-wide-tab">Atributos</span></> : name}
            </button>;
          })}
        </div>}
    {children}
  </div>;
}
