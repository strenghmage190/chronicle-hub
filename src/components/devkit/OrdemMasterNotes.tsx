"use client";

import { useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Bookmark, Paperclip, Plus, Search, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { safeUuid } from "@/lib/utils";
import { ORDEM_PAPERS } from "@/lib/systems/ordemAssets";
import { ShieldSeal } from "./OrdemShieldSeal";
import { normalizeSkill, type Edition } from "./ordemRoll";
import { saveNote, type MasterNote, type Notes } from "./ordemShield";
import type { RollContext } from "./OrdemTableRolls";
import "./ordem-notebook.css";
import "./ordem-master-notes.css";

const samples = {
  arquivo: ["Plantão das 03h17", "Se desligarem o rádio, tocar a mesma mensagem no telefone da bilheteria.", "Dora mentiu", "A chave do depósito ainda está presa ao cordão no pescoço dela."],
  vigilia: ["O vigésimo passo", "Na volta, pedir que contem os passos em voz alta. Deixar o último para a voz da margem.", "A travessia", "Ivo aceita levar o grupo até a pedra, mas se recusa a olhar o reflexo."],
  legado: ["A folha que falta", "Entregar a cópia da página só depois que reconhecerem a caligrafia de Helena.", "Dívida de Nair", "A arquivista prometeu devolver o original antes do amanhecer."],
};

export function masterNotes(edition: Edition, empty: boolean, long: boolean): Notes {
  const [title, text, other, detail] = samples[edition];
  return { scratch: "", pages: empty ? [] : [
    { id: "cue", title: long ? text : title, text: long ? (text + "\n\n").repeat(14) : text, pinned: true },
    { id: "secret", title: other, text: detail, pinned: false },
  ] };
}

export function MasterNotes({ context, notes, update, persist }: {
  persist?: (before: MasterNote | null, next: MasterNote | null) => Promise<boolean>;
  context: Pick<RollContext, "host" | "stage" | "skin">; notes: Notes; update: (notes: Notes) => void;
}) {
  const { host, skin, stage } = context;
  const [query, search] = useState("");
  const [draft, set] = useState<MasterNote | null>(null);
  const [view, show] = useState<"read" | "edit" | "discard" | "delete">("read");
  const [saved, remember] = useState<MasterNote | null>(null);
  async function commit(before: MasterNote | null, next: MasterNote | null) {
    if (persist) {
      if (!await persist(before, next)) return;
      if (!before) update({ ...notes, scratch: "" });
    } else {
      update(next ? saveNote(notes, next) : { ...notes, pages: notes.pages.filter(p => p.id !== before?.id) });
    }
    if (draft) { set(null); if (next) search(""); }
  }
  const filter = normalizeSkill(query);
  const pages = notes.pages.filter(p => normalizeSkill(p.title + " " + p.text).includes(filter))
    .sort((a,b) => Number(b.pinned) - Number(a.pinned));
  function cancel() {
    if (view === "discard") return show("edit");
    if (view === "delete") return show("read");
    if (draft && view === "edit") {
      if (draft.title !== (saved?.title ?? "") || draft.text !== (saved?.text ?? notes.scratch) ||
        draft.pinned !== (saved?.pinned ?? false)) return show("discard");
      if (saved) return show("read");
    }
    set(null);
  }
  const longTitle = draft && draft.title.length > 36;
  const title = view === "discard" ? "Descartar alterações?" : view === "delete" ? "Excluir nota?" :
    view === "read" ? (longTitle ? "Anotação" : draft?.title || "Sem título") : saved ? "Editar nota" : "Nova nota";
  return <section className="ol-sheet osh-board omn" aria-label="Notas do mestre">
    <div className="osh-line">
      <span><ShieldSeal name="segredo"/>Só o mestre</span>
      <button className="osh-action" onClick={() => {
        remember(null); set({ id: safeUuid(), title: "", text: notes.scratch, pinned: false }); show("edit");
      }}><Plus size={16}/>{notes.scratch.trim() ? "Guardar" : "Nova nota"}</button>
    </div>
    <div className="oj-leaf">
      <textarea rows={2} aria-label="Notas da cena" placeholder="Rascunho da cena…" value={notes.scratch}
        onChange={e => update({ ...notes, scratch: e.target.value })}/>
    </div>
    <div className="ocl-filters">
      <label><Search size={16}/><input type="search" aria-label="Buscar notas" placeholder="Buscar notas" value={query} onChange={e => search(e.target.value)}/></label>
      <b>{pages.length} / {notes.pages.length}</b>
    </div>
    <div className="omn-index chronicle-scroll">
      {!pages.length && <p>{filter ? "Nenhuma nota encontrada." : "Guarde o primeiro rascunho para abrir o caderno."}</p>}
      {pages.map(page => <div key={page.id}>
        <button aria-pressed={page.pinned} aria-label={"Fixar " + (page.title || page.text.slice(0,40))}
          title={page.pinned ? "Desafixar" : "Fixar no topo"} onClick={() => commit(page, { ...page, pinned: !page.pinned })}>
          {page.pinned ? <Paperclip size={21}/> : <Bookmark size={17}/>}
        </button>
        <button onClick={() => { remember(page); set(page); show("read"); }}>
          <strong>{page.title || "Sem título"}</strong><span>{page.text}</span>
        </button>
      </div>)}
    </div>
    {host && draft && createPortal(<div {...skin} style={{ ...skin.style, "--wear": stage / 4,
      "--worn": stage ? 'url("' + ORDEM_PAPERS[stage > 2 ? 5 : 6] + '")' : "none",
    } as CSSProperties}>
      <Modal open onClose={cancel} title={title} eyebrow="Notas do mestre" emblem={<ShieldSeal name={view === "edit" ? "notas" : "segredo"}/>}
        frameClassName="ol-sheet ocl-modal oj-modal omn-modal" maxWidthClass="max-w-md"
        footer={<div className="ol-actions">
          <button onClick={cancel}>{view === "read" ? "Fechar" : view === "discard" ? "Continuar" : "Cancelar"}</button>
          {view === "read" && <>
            <button aria-label="Excluir nota" title="Excluir nota" onClick={() => show("delete")}><Trash2 size={17}/></button>
            <button className="ol-primary" onClick={() => show("edit")}>Editar</button>
          </>}
          {view === "edit" && <button className="ol-primary" disabled={!draft.text.trim()} onClick={() => {
            void commit(saved, { ...draft, title: draft.title.trim(), text: draft.text.trim() });
          }}>Salvar</button>}
          {view === "discard" && <button className="ol-danger" onClick={() => set(null)}>Descartar</button>}
          {view === "delete" && <button className="ol-danger" onClick={() => {
            void commit(saved, null);
          }}>Excluir</button>}
        </div>}>
        {view === "delete" ? <p>Excluir “{draft.title || draft.text.slice(0,60)}” do caderno?</p> :
          view === "discard" ? <p>As alterações feitas nesta janela serão perdidas.</p> :
          <div className="oj-leaf">
            {view === "read" ? <>{longTitle && <h3>{draft.title}</h3>}<p>{draft.text}</p></> : <>
              <input name="subject" aria-label="Título" placeholder="Título opcional" maxLength={96} value={draft.title} onChange={e => set({ ...draft, title: e.target.value })}/>
              <textarea rows={6} aria-label="Texto da nota" placeholder="O que precisa lembrar?" value={draft.text} onChange={e => set({ ...draft, text: e.target.value })}/>
              <div className="oj-margin"><button aria-pressed={draft.pinned} onClick={() => set({ ...draft, pinned: !draft.pinned })}>
                <Bookmark size={16} fill={draft.pinned ? "currentColor" : "none"}/>Fixar no topo
              </button></div>
            </>}
          </div>}
      </Modal>
    </div>,host)}
  </section>;
}
