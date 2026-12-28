"use client";

import { useState, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Eye, EyeOff, LockKeyhole, Plus, Search } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ORDEM_PAPERS } from "@/lib/systems/ordemAssets";
import { ShieldSeal } from "./OrdemShieldSeal";
import { cluePreview, filterClues, formats, saveClue, type Clue } from "./ordemClues";
import "./ordem-clues.css";

type Mode = "detail" | "edit" | "reveal";
const number = (c: Clue) => String(c.id).padStart(2, "0");
const status = (c: Clue) => c.revealed ? "Revelada" : "Oculta";

function Handout({ clue, tape }: { clue: ReturnType<typeof cluePreview>; tape: ReactNode }) {
  return <article className="ocl-handout">
    {clue.kind === "foto" && <div className="ocl-photo" />}
    {clue.kind === "fita" && tape}
    <h3>{clue.title}</h3>
    <p>{clue.text}</p>
  </article>;
}

function ClueModal({ clue, initial, close, save, toggle, tape }: {
  clue: Clue; initial: Mode; close: () => void; save: (draft: Clue) => void;
  toggle: () => void; tape: ReactNode;
}) {
  const [mode, setMode] = useState(initial);
  const [draft, setDraft] = useState(clue);
  const edit = mode === "edit", reveal = mode === "reveal";
  const title = edit ? (clue.id ? "Editar pista" : "Nova pista") : reveal ? "Revelar pista" : formats[clue.kind];
  const changed = draft.title.trim() !== clue.title || draft.text.trim() !== clue.text || draft.kind !== clue.kind;
  function back() {
    setDraft(clue);
    setMode("detail");
  }
  return <Modal open onClose={close} maxWidthClass="max-w-md" frameClassName="ol-sheet ocl-modal"
    title={title} emblem={<ShieldSeal name={reveal ? "membrana" : edit ? "notas" : "pista"}/>}
    eyebrow={reveal ? "Prévia da equipe" : clue.id ? "Pista " + number(clue) + " · " + status(clue) : "Arquivo do mestre"}
    footer={<div className="ol-actions">
      {edit ? <>
        <button onClick={clue.id ? back : close}>Cancelar</button>
        <button className="ol-primary" disabled={!draft.title.trim()} onClick={() => save(draft)}>{clue.id ? "Salvar" : "Criar pista"}</button>
      </> : reveal ? <>
        <button onClick={back}>Voltar</button>
        <button className="ol-primary" onClick={toggle}>Revelar</button>
      </> : <>
        <button onClick={() => setMode("edit")}>Editar</button>
        <button className="ol-primary" onClick={clue.revealed ? toggle : () => setMode("reveal")}>
          {clue.revealed ? "Ocultar" : "Revelar pista"}</button>
      </>}
    </div>}>
    {edit ? <div className="ocl-fields">
      <label>Título<input maxLength={90} required value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })}/></label>
      <label>Formato<select value={draft.kind} onChange={e => setDraft({ ...draft, kind: e.target.value as Clue["kind"] })}>
        {Object.entries(formats).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select></label>
      <label>Cena<input maxLength={45} placeholder="Sem cena" value={draft.scene} onChange={e => setDraft({ ...draft, scene: e.target.value })}/></label>
      <label>Descrição para a equipe<textarea rows={3} value={draft.text} onChange={e => setDraft({ ...draft, text: e.target.value })}/></label>
      <label>Nota do mestre<textarea rows={2} value={draft.secret} onChange={e => setDraft({ ...draft, secret: e.target.value })}/></label>
      <small>{clue.revealed ? changed ? "Salvar vai ocultar a pista até uma nova revelação." : "A nota fica só com o mestre." : "A pista fica oculta até você revelá-la."}</small>
    </div> : <>
      <Handout clue={cluePreview(clue)} tape={tape}/>
      {reveal ? <p className="ocl-hint">Simulação local. A equipe verá apenas o conteúdo acima.</p> :
        <aside className="ocl-private"><b><LockKeyhole size={15}/> Mestre · {clue.scene || "Sem cena"}</b>
          {clue.secret || "Sem anotação privada."}</aside>}
    </>}
  </Modal>;
}

export function ClueBoard({ clues, update, host, skin, stage, tape }: {
  clues: Clue[]; update: (clues: Clue[]) => void; host: HTMLElement | null;
  skin: HTMLAttributes<HTMLDivElement>; stage: number; tape: ReactNode;
}) {
  const [query, search] = useState("");
  const [scene, choose] = useState("");
  const [visibility, filter] = useState("");
  const [active, open] = useState<Clue | null>(null);
  const rows = filterClues(clues, query, scene, visibility);
  const photo = rows.find(c => c.kind === "foto");
  const file = rows.find(c => c.kind === "recorte");
  const audio = rows.find(c => c.kind === "fita");
  const collage = photo && file && audio;
  const rest = collage ? rows.filter(c => c !== photo && c !== file && c !== audio) : rows;
  function reset() { search(""); choose(""); filter(""); }
  function save(draft: Clue) {
    update(saveClue(clues, draft));
    reset();
    open(null);
  }
  function hit(c: Clue) {
    return <button className="ocl-hit" aria-label={c.title + " · " + status(c)} aria-haspopup="dialog" onClick={() => open(c)}/>;
  }
  return <section className="ol-sheet osh-board ocl" aria-label="Mesa tática de pistas">
    <div className="osh-line"><span>Pistas · {rows.length}/{clues.length}</span>
      <button className="osh-action" onClick={() => open({ id: 0, title: "", kind: "recorte", scene, text: "", secret: "", revealed: false })}>
        <Plus size={16}/>Nova pista</button></div>
    {clues.length > 0 && <div className="ocl-filters">
      <label><Search size={15}/><input type="search" value={query} aria-label="Buscar pista" placeholder="Buscar pista" onChange={e => search(e.target.value)}/></label>
      <select aria-label="Cena" value={scene} onChange={e => choose(e.target.value)}>
        <option value="">Todas as cenas</option>
        {[...new Set(clues.map(c => c.scene).filter(Boolean))].map(s => <option key={s}>{s}</option>)}
      </select>
      <select aria-label="Visibilidade" value={visibility} onChange={e => filter(e.target.value)}>
        <option value="">Todas</option><option value="ocultas">Ocultas</option><option value="reveladas">Reveladas</option>
      </select>
    </div>}
    {!rows.length && <div className="ocl-empty"><ShieldSeal name="pista"/>
      {clues.length ? <>Nenhuma pista encontrada.<button onClick={reset}>Limpar filtros</button></> : "Nenhuma pista nesta cena."}</div>}
    {collage && <div className="osh-evidence">
      <figure><div className="ocl-photo"/><figcaption><span>{photo.title}</span><small>{number(photo)} · {status(photo)}</small></figcaption>{hit(photo)}</figure>
      <article><small>Arquivo · {number(file)}</small><b>{file.title}</b><i/><strong>{status(file)}</strong>{hit(file)}</article>
      <div className="osh-tape">{tape}<span>{audio.title}</span><small>{number(audio)} · {status(audio)}</small>{hit(audio)}</div>
      <svg viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
        <path d="M83 29Q148 60 190 22Q158 95 200 148"/>
        <circle cx="83" cy="29" r="5"/><circle cx="190" cy="22" r="5"/><circle cx="200" cy="148" r="5"/>
      </svg>
    </div>}
    {rest.length > 0 && <div className="ocl-list">{rest.map(c =>
      <button key={c.id} aria-haspopup="dialog" onClick={() => open(c)} aria-label={c.title + " · " + status(c)}>
        <b>{number(c)}</b><span>{c.title}<small>{formats[c.kind]} · {c.scene || "Sem cena"}</small></span>
        {c.revealed ? <Eye size={16}/> : <EyeOff size={16}/>}<small>{status(c)}</small>
      </button>)}</div>}
    {host && active && createPortal(<div {...skin} style={{ ...skin.style,
      "--wear": stage / 4, "--worn": stage ? 'url("' + ORDEM_PAPERS[stage > 2 ? 5 : 6] + '")' : "none",
    } as CSSProperties}>
      <ClueModal clue={active} tape={tape} initial={active.id ? "detail" : "edit"} close={() => open(null)} save={save}
        toggle={() => {
          update(clues.map(c => c.id === active.id ? { ...c, revealed: !c.revealed } : c));
          open(null);
        }}/>
    </div>, host)}
  </section>;
}
