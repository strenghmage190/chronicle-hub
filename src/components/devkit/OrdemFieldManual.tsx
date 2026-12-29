"use client";

import { useState, useLayoutEffect, useRef, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Bookmark, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ORDEM_PAPERS } from "@/lib/systems/ordemAssets";
import { ORDEM_MEMBRANE_RULES } from "@/lib/systems/ordemRules";
import { fieldManual, manualTerm, searchManual } from "./ordemManual";
import { normalizeSkill } from "./ordemRoll";
import { ShieldSeal } from "./OrdemShieldSeal";
import type { RollContext } from "./OrdemTableRolls";
import type { Pressure } from "./ordemShield";
import "./ordem-manual.css";

const editions = { arquivo: "Ordem Paranormal", vigilia: "Contos da Vigília", legado: "Renascimento Legado" };
const folio = (n: number) => String(n + 1).padStart(2, "0");

export type ManualControls = {
  manual: { pin: string; query: string };
  update: (next: ManualControls["manual"]) => void;
};

export function FieldManual({ context, pressure, manual, update }: ManualControls & {
  context: Pick<RollContext, "host" | "skin" | "stage" | "edition">; pressure: Pressure;
}) {
  const { host, skin, stage, edition } = context;
  const { pin, query } = manual;
  const [index, select] = useState(-1);
  const pages = fieldManual(edition);
  const current = ORDEM_MEMBRANE_RULES[stage];
  const page = pages[index];
  const marked = pages.find(p => p.id === pin);
  const matches = searchManual(pages, query);
  const term = manualTerm(query);
  const hit = (row: string[]) => !!term && normalizeSkill(row.join(" ")).includes(term);
  const folioRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const leaf = folioRef.current;
    const scroll = leaf?.closest(".chronicle-scroll");
    if (!scroll) return;
    scroll.scrollTop = 0;
    leaf?.querySelector('[data-hit="true"]')?.scrollIntoView({ block: "nearest" });
  }, [index, term]);
  const turn = (step: number) => select((index + step + pages.length) % pages.length);
  const close = () => select(-1);
  return <section className="ofm" aria-label="Manual de campo">
    <header>
      <ShieldSeal name="regras"/>
      <div><small>{editions[edition]}</small>Manual de campo</div>
      <svg viewBox="0 0 26 54" aria-hidden fill="currentColor"><path d="M1 0H25V53L13 44 1 53Z"/>
        <path d="M5 0V45L13 39 21 45V0" fill="none" stroke="var(--stamp-ink)" strokeDasharray="2 2"/></svg>
    </header>
    <label><Search size={16}/><input aria-label="Buscar regra" type="search" placeholder="Buscar regra ou termo"
      value={query} onChange={e => update({ pin, query: e.target.value })}/></label>
    {!matches.length && <div role="status">Nenhuma regra encontrada.<button onClick={() => update({ pin, query: "" })}>Limpar busca</button></div>}
    {matches.map(p => {
      const found = p.rows.find(hit);
      return <button className="ofm-link" key={p.id} aria-haspopup="dialog" onClick={() => select(pages.indexOf(p))}>
        <ShieldSeal name={p.seal}/>
        <span>{p.title}{found && <small>{found[0]}</small>}</span>
        {p === marked ? <Bookmark size={17} fill="currentColor" aria-label="Marcada"/> : <b>{folio(pages.indexOf(p))}</b>}
      </button>;
    })}
    {!term && <footer>{current.label} · Urgência {pressure.current}/{pressure.limit}</footer>}
    {page && host && createPortal(<div {...skin} style={{ ...skin.style, "--wear": stage / 4,
      "--worn": stage ? 'url("' + ORDEM_PAPERS[stage > 2 ? 5 : 6] + '")' : "none",
    } as CSSProperties}>
      <Modal open onClose={close} frameClassName="ol-sheet ocl-modal ofm-book" maxWidthClass="max-w-md"
        title={page.title} eyebrow={editions[edition] + " · " + folio(index)}
        emblem={<ShieldSeal name={page.seal}/>}
        footer={<div className="ofm-nav">
          <button aria-label="Página anterior" onClick={() => turn(-1)}><ChevronLeft size={18}/>Anterior</button>
          <button aria-label="Marcar página" aria-pressed={page === marked} onClick={() => update({ query, pin: page === marked ? "" : page.id })}>
            <Bookmark size={18} fill={page === marked ? "currentColor" : "none"}/>{page === marked ? "Marcada" : "Marcar"}
          </button>
          <button aria-label="Próxima página" onClick={() => turn(1)}>Próxima<ChevronRight size={18}/></button>
        </div>}>
        <div ref={folioRef} className="ofm-folio" data-page={page.id}>
          <div className="ofm-note">{page.note}</div>
          {page.id === "scene" && <div className="ofm-state">
            <b>{current.label} · Urgência {pressure.current}/{pressure.limit}</b>
            {edition !== "vigilia" && <div>{current.summary}</div>}
          </div>}
          <dl>{page.rows.map(([key, text]) =>
            <div key={key} data-hit={hit([key, text])}>
              <dt>{key}</dt><dd>{text}</dd>
            </div>)}</dl>
          <small>{page.source}</small>
        </div>
      </Modal>
    </div>, host)}
  </section>;
}
