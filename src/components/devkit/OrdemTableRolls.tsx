"use client";

import { useState, type CSSProperties, type HTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Eye, LockKeyhole, Search } from "lucide-react";
import { ORDEM_PAPERS } from "@/lib/systems/ordemAssets";
import { OrdemRollModal } from "./OrdemRollModal";
import { ritualStyle, skillCatalog } from "./OrdemSkills";
import { ShieldSeal } from "./OrdemShieldSeal";
import { tableHistory, type Audience, type TableRoll } from "./ordemTable";
import type { Edition } from "./ordemRoll";
import "./ordem-table.css";

const profiles: Record<string, number>[] = [
  { agi: 2, for: 3, int: 1, pre: 1, vig: 3, Luta: 10, Fortitude: 5, Atletismo: 5,
    fis: 10, men: 6, emo: 8, Vigor: 8 },
  { agi: 2, for: 1, int: 2, pre: 3, vig: 1, Ocultismo: 10, Vontade: 5,
    fis: 6, men: 8, emo: 10, Bruxaria: 10, Disciplina: 8 },
];

function Entry({ row, expanded, toggle }: { row: TableRoll; expanded: boolean; toggle: () => void }) {
  const hidden = row.secret && !expanded;
  return <article className="ot-entry" data-secret={row.secret}>
    <button aria-expanded={expanded} onClick={toggle}>
      {row.secret ? <LockKeyhole size={17}/> : expanded ? <ShieldSeal name="rolagem"/> : <Eye size={16}/>}
      {hidden ? <span>Teste secreto<small>Só o mestre · Abrir</small></span> : <>
        <span>{row.actor}<small>{row.skill || row.attribute} · DT {row.dt}</small></span>
        <b>{row.total}</b>
      </>}
      <ChevronDown size={15}/>
    </button>
    {expanded && <div className="ot-record">
      <small>{row.secret ? "Secreto" : "Público"} · {row.attribute}</small>
      <div className="ot-faces">
        {row.rolls.map((n, i) => <span key={i} data-kept={row.keptIndex === null || row.keptIndex === i}>{n}</span>)}
        <small>{row.dice.formula}</small>
      </div>
      <strong>{row.outcome}</strong>
    </div>}
  </article>;
}

export type RollContext = {
  edition: Edition; actors: string[]; log: (row: TableRoll) => void;
  value: (key: string) => number; host: HTMLElement | null;
  skin: HTMLAttributes<HTMLDivElement>; stage: number; element: string;
};

export function agentScore(context: RollContext, index: number, key: string) {
  if (!index) return context.value(key);
  return profiles[index - 1]?.[key] ?? (context.edition === "vigilia" ? 4 : 0);
}

export function TableTest({ context, secret, skill, close }: {
  context: RollContext; secret: boolean; skill?: string; close: () => void;
}) {
  const { edition, actors, log, value, host, skin, stage, element } = context;
  const beta = edition === "vigilia";
  const { attrs, list } = skillCatalog(edition);
  const names = [...actors, "Mestre"];
  function score(index: number, key: string) {
    if (index === actors.length) return beta ? 6 : attrs.some(a => a.key === key) ? 1 : 0;
    return agentScore(context, index, key);
  }
  const selected = list.find(s => s.name === (skill || (beta ? "Inspecionar" : "Investigação")));
  return host && createPortal(<div {...skin} style={{ ...skin.style, ...ritualStyle(element),
    "--wear": stage / 4, "--worn": stage ? 'url("' + ORDEM_PAPERS[stage > 2 ? 5 : 6] + '")' : "none",
  } as CSSProperties}>
    <OrdemRollModal edition={edition} attribute={attrs.find(a => a.key === selected?.attr) ?? attrs[0]}
      skill={selected?.name} skills={list} attrs={attrs} convert={false} value={value}
      close={close} table={{ actors: names, secret, value: score, log }}/>
  </div>, host);
}

export function TableRolls({ rows, context }: { rows: TableRoll[]; context: RollContext }) {
  const [mode, setMode] = useState<"public" | "secret" | null>(null);
  const [audience, filter] = useState<Audience>("all");
  const [query, search] = useState("");
  const [opened, expand] = useState<TableRoll | null | undefined>();
  const visible = tableHistory(rows, audience, query);
  const current = opened === undefined && !visible[0]?.secret ? visible[0] : opened;
  return <section className="ot" aria-label="Rolagens da mesa">
    <div className="ot-buttons">
      <button aria-label="Teste público" aria-haspopup="dialog" onClick={() => setMode("public")}><Eye size={17}/>Público</button>
      <button aria-label="Teste secreto" aria-haspopup="dialog" onClick={() => setMode("secret")}><LockKeyhole size={16}/>Secreto</button>
    </div>
    <div className="ot-find">
      <label><Search size={14}/><input type="search" aria-label="Buscar rolagem" placeholder="Nome ou perícia" value={query}
        onChange={e => { search(e.target.value); expand(undefined); }}/></label>
      <select aria-label="Filtrar rolagens" value={audience} onChange={e => { filter(e.target.value as Audience); expand(undefined); }}>
        <option value="all">Todas</option><option value="public">Públicas</option><option value="secret">Secretas</option>
      </select>
    </div>
    <div className="ot-log" key={rows.length}>
      {visible.length === 0 && <p>{rows.length ? "Nenhum teste encontrado." : "Nenhuma rolagem."}</p>}
      {visible.map((row, i) => <Entry key={i} row={row} expanded={row === current} toggle={() => expand(row === current ? null : row)}/>)}
    </div>
    {mode && <TableTest secret={mode === "secret"} close={() => setMode(null)}
      context={{ ...context, log: row => { context.log(row); expand(undefined); } }}/>}
  </section>;
}
