"use client";

import { useEffect, useState, type HTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { Paperclip, Plus, Trash2, Bookmark, BookOpenText } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { safeUuid } from "@/lib/utils";
import type { Edition } from "./ordemIdentity";
import { journalPreview, sections, type Journal, type Page, type Section } from "./ordemJournal";
import "./ordem-notebook.css";

const covers = { arquivo: "Arquivo pessoal", vigilia: "Diário de vigília", legado: "Memórias do legado" };
const prompts = {
  História: "Onde você estava quando tudo começou?",
  Aparência: "O que alguém reconheceria à distância?",
  Personalidade: "O que você faz quando sente medo?",
  Vínculos: "O que une vocês? Ficou alguma promessa?",
  Páginas: "Dê um título à página e escreva aqui.",
  Anotações: "Registre uma pista, uma dúvida ou algo que não quer esquecer.",
};

export function NotebookStrip({ journal, open }: { journal: Journal; open: () => void }) {
  const preview = journalPreview(journal);
  return <button className="oj-strip" aria-haspopup="dialog" onClick={open}>
    <Paperclip size={17} aria-hidden /><b>Anotações</b>
    <span>{preview || <BookOpenText size={17} aria-label="Abrir caderno" />}</span>
  </button>;
}

function QuickNote({ save, close }: { save: (note: Page) => void; close: () => void }) {
  const [text, setText] = useState("");
  const [discard, setDiscard] = useState(false);
  function cancel() {
    if (discard) setDiscard(false);
    else if (text.trim()) setDiscard(true);
    else close();
  }
  return <Modal open title={discard ? "Descartar anotação?" : "Nova anotação"} onClose={cancel}
    maxWidthClass="max-w-lg" frameClassName="ol-sheet oj-modal"
    footer={<div className="ol-actions">
      <button onClick={cancel}>{discard ? "Voltar" : "Cancelar"}</button>
      {discard ? <button className="ol-danger" onClick={close}>Descartar</button> :
        <button className="ol-primary" disabled={!text.trim()} onClick={() => {
          save({ id: safeUuid(), kind: "Anotações", title: "", text });
          close();
        }}>Salvar</button>}
    </div>}>
    {!discard && <div className="oj-leaf"><textarea rows={6} maxLength={16000} aria-label="Nova anotação"
      placeholder={prompts.Anotações} value={text} onChange={e => setText(e.target.value)} /></div>}
  </Modal>;
}

export function Notebook({ journal, edition, save, close, inline, quickHost, skin, draftKey }: {
  draftKey?: string;
  quickHost?: HTMLElement | null; skin?: HTMLAttributes<HTMLDivElement>;
  journal: Journal; edition: Edition; save: (journal: Journal) => void; close: () => void; inline?: boolean;
}) {
  const [edits, setDraft] = useState<Journal | null>(() => {
    if (!draftKey) return null;
    try {
      const saved = JSON.parse(sessionStorage.getItem(draftKey) ?? "null");
      if (Array.isArray(saved?.pages) && saved.pages.every((p: Page) =>
        p && sections.includes(p.kind) && typeof p.id === "string" && typeof p.title === "string" && typeof p.text === "string"))
        return saved;
    } catch { /* Armazenamento opcional */ }
    return null;
  });
  const draft = edits ?? journal;
  const dirty = edits !== null && JSON.stringify(draft) !== JSON.stringify(journal);
  const [localError, setLocalError] = useState(false);
  useEffect(() => {
    if (!draftKey) return;
    try {
      if (dirty) sessionStorage.setItem(draftKey, JSON.stringify(draft));
      else sessionStorage.removeItem(draftKey);
      setLocalError(false);
    } catch { setLocalError(true); }
  }, [draft, dirty, draftKey]);
  const [section, setSection] = useState<Section>(() =>
    journal.pages.find(p => p.id === journal.pin)?.kind ?? "História");
  const [selection, setSelection] = useState<Partial<Record<Section, string | null>>>({ [section]: journal.pin });
  function select(id: string | null) {
    setSelection({ ...selection, [section]: id });
  }
  const [discard, setDiscard] = useState(false);
  const pages = draft.pages.filter(p => p.kind === section);
  const page = pages.find(p => p.id === selection[section]) ?? pages[0];
  const multiple = section === "Vínculos" || section === "Anotações" || section === "Páginas";
  const bond = section === "Vínculos";
  const gamma = inline && edition === "vigilia";
  const pinned = !!page && draft.pin === page.id;
  const label = bond ? "vínculo" : section === "Páginas" ? "página" : "anotação";
  function edit(patch: Partial<Pick<Page, "text" | "title">>) {
    setDraft({ ...draft, pages: draft.pages.map(p => p === page ? { ...p, ...patch } : p) });
  }
  function add() {
    const id = safeUuid();
    setDraft({ ...draft, pages: [...draft.pages, { id, kind: section, title: "", text: "" }] });
    select(id);
  }
  function remove() {
    setDraft({ pages: draft.pages.filter(p => p !== page), pin: pinned ? null : draft.pin });
    select(null);
  }
  function cancel() {
    if (discard) setDiscard(false);
    else if (dirty) setDiscard(true);
    else close();
  }
  const subject = page && multiple && <input name="subject" aria-label={bond ? "Pessoa e relação" : "Título"}
    placeholder={bond ? "Pessoa e relação" : "Título"} value={page.title} maxLength={96}
    onChange={e => edit({ title: e.target.value })} />;
  const footer = <div className="ol-actions">
      <button onClick={cancel}>{discard ? "Voltar" : "Cancelar"}</button>
      {discard ? <button className="ol-danger" onClick={() => {
        setDraft(null);
        setDiscard(false);
        if (!inline) close();
      }}>Descartar</button>
        : <button className="ol-primary" onClick={() => {
          const kept = draft.pages.filter(p => !["Anotações", "Vínculos", "Páginas"].includes(p.kind) || p.text.trim() || p.title.trim());
          const next = { pages: kept, pin: kept.some(p => p.id === draft.pin) ? draft.pin : null };
          save(next);
          setDraft(null);
          close();
        }}>Salvar</button>}
    </div>;
  const content = <>
    {discard ? <p>As mudanças em todas as páginas abertas serão perdidas.</p> : <>
      <div className="oj-index" role="group" aria-label="Páginas pessoais">
        {sections.map(kind => <button key={kind} aria-pressed={kind === section}
          onClick={() => setSection(kind)}>{kind}</button>)}
      </div>
      {multiple && <div className="oj-tools">
        {pages.length === 1 && subject}
        {pages.length > 1 && <select aria-label={"Escolher " + label}
          value={page.id} onChange={e => select(e.target.value)}>
          {pages.map((p, i) => <option key={p.id} value={p.id}>
            {i + 1} · {p.title.trim() || p.text.trim().slice(0, 40) || "Sem título"}
          </option>)}
        </select>}
        <button onClick={add} aria-label={"Adicionar " + label} title={"Adicionar " + label}>
          <Plus size={18} />{!page && "Adicionar " + label}</button>
        {page && <button onClick={remove} aria-label={"Excluir " + label} title={"Excluir " + label}>
          <Trash2 size={16} /></button>}
      </div>}
      {page ? <div key={page.id} className="oj-leaf">
        {pages.length > 1 && subject}
        <textarea rows={6} maxLength={16000} aria-label={"Texto · " + section} placeholder={prompts[section]}
          value={page.text} onChange={e => edit({ text: e.target.value })} />
        <div className="oj-margin">
          <button title="Mostra um atalho para esta página junto ao retrato" aria-pressed={pinned} onClick={() => setDraft({ ...draft, pin: pinned ? null : page.id })}>
            <Bookmark size={17} fill={pinned ? "currentColor" : "none"} />
            {pinned ? "Fixado no monitor" : "Fixar no monitor"}
          </button>
          {gamma ? <div className="gx-pages">
            {[-1,1].map(delta=>{
              const at = draft.pages.indexOf(page);
              const next = draft.pages[at+delta];
              return <button key={delta} aria-label={delta < 0 ? "Folha anterior" : "Próxima folha"} disabled={!next}
                onClick={()=>{setSection(next.kind);setSelection({...selection,[next.kind]:next.id});}}>
                {delta < 0 ? "‹ F. " + String(at+1).padStart(2,"0") : "›"}
              </button>;
            })}
            {!multiple && <button onClick={()=>{
              const id=safeUuid();
              setSection("Páginas");
              setSelection({...selection,"Páginas":id});
              setDraft({...draft,pages:[...draft.pages,{id,kind:"Páginas",title:"",text:""}]});
            }}>+ Página</button>}
          </div> : <span aria-hidden>F. {String(draft.pages.indexOf(page) + 1).padStart(2, "0")}</span>}
        </div>
      </div> : <div className="oj-empty"><BookOpenText size={32} />{prompts[section]}</div>}
    </>}
  </>;
  if (inline) return <section className="ol-sheet oj-modal ordem-live-notebook" aria-label={covers[edition]}>
    {quickHost && createPortal(<div {...skin}><QuickNote close={close} save={note => {
      save({ ...journal, pages: [...journal.pages, note] });
      setDraft(previous => previous && ({ ...previous, pages: [...previous.pages, note] }));
      setSelection(previous => ({ ...previous, Anotações: note.id }));
    }} /></div>, quickHost)}
    <h2>{gamma && <BookOpenText size={18} aria-hidden />}{covers[edition]}</h2>
    {dirty && draftKey && <small role="status">{localError ? "Salve antes de sair desta versão" : "Rascunho nesta aba · ainda não enviado"}</small>}
    {content}
    {footer}
  </section>;
  return <Modal open onClose={cancel} eyebrow={covers[edition]} maxWidthClass="max-w-lg"
    title={discard ? "Descartar alterações?" : section} frameClassName="ol-sheet oj-modal"
    footer={footer}>
    {content}
  </Modal>;
}
