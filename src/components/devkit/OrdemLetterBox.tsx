"use client";

import { useState, type CSSProperties, type HTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { LockKeyhole, MailPlus, Reply } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ORDEM_PAPERS } from "@/lib/systems/ordemAssets";
import { ShieldSeal } from "./OrdemShieldSeal";
import { markRead, sendLetter, thread, type Letter } from "./ordemLetters";
import "./ordem-letters.css";

function Envelope({ open }: { open: boolean }) {
  return <span className="omb-envelope" aria-hidden>
    <svg viewBox="0 0 72 58" fill="none" stroke="currentColor" strokeLinejoin="round">
      {open && <>
        <path d="M2 22 35 2 70 22" fill="#c5a576"/>
        <path d="M10 44 8 11 61 7 64 42Z" fill="#fff1d5"/>
        <path d="M16 17 48 15M16 21 54 19M16 25 36 24"/>
      </>}
      <path d={open ? "M2 22 36 40 70 22V56H2Z" : "M2 14H70V56H2Z"} fill="#e7ce9f"/>
      <path d="M3 55 27 35M69 55 45 35M6 52H66" opacity=".65"/>
      {!open && <path d="M2 14 33 39Q36 41 39 39L70 14Z" fill="#f8e7c5"/>}
    </svg>
    {!open && <ShieldSeal name="segredo"/>}
  </span>;
}

type Live = {
  ids: string[];
  send: (uid: string, message: string, root?: string) => Promise<string>;
  mark: (key: string, read: boolean) => Promise<void>;
};

type View = { mode: "write" } | { mode: "read"; item: Letter };
const serial = (item: Letter) => "Nº " + String(item.id).padStart(2, "0");

function LetterModal({ view, box, names, close, send, unread, live, busy, error }: {
  live?: Live; busy: boolean; error: string;
  view: View; box: Letter[]; names: string[]; close: () => void;
  send: (agent: number, text: string, replyTo?: number) => void; unread: (id: number) => void;
}) {
  const item = view.mode === "write" ? null : view.item;
  const [choice, choose] = useState(item?.live?.uid ?? (live ? "" : String(item?.agent ?? 0)));
  const agent = live ? live.ids.indexOf(choice) : Number(choice);
  const [body, write] = useState("");
  const [editing, edit] = useState(view.mode !== "read");
  const [discard, confirm] = useState(false);
  const recipient = names[agent] || item?.live?.name || "";
  function cancel() {
    if (busy) return;
    if (discard) confirm(false);
    else if (body.trim()) confirm(true);
    else close();
  }
  const title = discard ? "Descartar bilhete?" : !editing ? (item?.outgoing ? "Bilhete enviado" : "Bilhete secreto")
    : item ? "Responder" : "Novo bilhete";
  return <Modal open onClose={cancel} frameClassName="ol-sheet ocl-modal omb-modal" maxWidthClass="max-w-md"
    title={title} eyebrow={item ? serial(item) + " · Confidencial" : "Correspondência do mestre"}
    emblem={<Envelope open={!editing}/>}
    footer={<fieldset className="ol-actions" disabled={busy}>
      {discard ? <>
        <button onClick={() => confirm(false)}>Continuar</button>
        <button className="ol-primary" onClick={close}>Descartar</button>
      </> : editing ? <>
        <button onClick={cancel}>Cancelar</button>
        <button className="ol-primary" disabled={agent < 0 || !recipient || !body.trim()} onClick={() => send(agent, body, item?.id)}>
          <LockKeyhole size={15}/>Enviar</button>
      </> : item && <>
        {item.outgoing ? <button onClick={close}>Fechar</button> : <button onClick={() => unread(item.id)}>Marcar não lido</button>}
        <button className="ol-primary" disabled={agent < 0} onClick={() => edit(true)}><Reply size={16}/>{item.outgoing ? "Continuar" : "Responder"}</button>
      </>}
    </fieldset>}>
    {error && <p role="alert">{error}</p>}
    {busy && <p role="status">Salvando bilhete…</p>}
    {discard ? <p>O texto ainda não foi enviado. Descartar o rascunho para {recipient}?</p> : editing ?
      <div className="omb-write">
        {item ? <div className="omb-to">Para <b>{recipient}</b></div> :
          <label>Destinatário<select aria-label="Destinatário" value={choice} onChange={e => choose(e.target.value)}>
            {live && <option value="">Escolher jogador</option>}
            {names.map((name, i) => <option key={i} value={live?.ids[i] ?? i}>{name}</option>)}
          </select></label>}
        {item && <blockquote>{item.body}</blockquote>}
        <label>Mensagem<textarea autoFocus={!!item} maxLength={1200} rows={5} placeholder="Escreva o bilhete…" value={body}
          onChange={e => write(e.target.value)}/></label>
        <small>{live ? "Privado" : "Simulação local"}{recipient && " · Apenas para " + recipient}</small>
      </div> : item && <div className="omb-thread">
        {thread(box, { ...item, agent }).map(message => <article key={message.id} data-out={message.outgoing}>
          <header><b>{message.outgoing ? "Para " : "De "}{recipient}</b><small>{serial(message)}</small></header>
          <div>{message.body}</div>
          <footer>{message.outgoing ? "Mestre" : recipient}</footer>
        </article>)}
      </div>}
  </Modal>;
}

export function LetterBox({ names, box, update, host, skin, stage, unread, live }: {
  live?: Live;
  names: string[]; box: Letter[]; update?: (box: Letter[]) => void; host: HTMLElement | null;
  skin: HTMLAttributes<HTMLDivElement>; stage: number; unread: number;
}) {
  const [sent, showSent] = useState(false);
  const [view, open] = useState<View | null>(null);
  const items = box.filter(item => item.outgoing === sent);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  function close() { setError(""); open(null); }
  async function mark(item: Letter, read: boolean) {
    if (!live || !item.live) return update?.(markRead(box, item.id, read));
    try { await live.mark(item.live.key, read); }
    catch { setError("Não foi possível atualizar a leitura."); }
  }
  function read(item: Letter) {
    setError("");
    if (!item.read) void mark(item, true);
    open({ mode: "read", item });
  }
  async function send(agent: number, text: string, replyTo?: number) {
    if (busy) return;
    setBusy(true);
    try {
      const parent = view?.mode === "read" ? view.item : undefined;
      if (live) await live.send(live.ids[agent], text, typeof parent?.root === "string" ? parent.root : undefined);
      else update?.(sendLetter(box, agent, text, replyTo));
      showSent(true);
      close();
    } catch { setError("Falha no envio. Seu texto foi mantido."); }
    finally { setBusy(false); }
  }
  return <section className="omb" aria-label="Bilhetes secretos">
    <div className="osh-line"><span role="status">{unread ? unread + (unread === 1 ? " não lido" : " não lidos") : "Bilhetes"}</span>
      <button disabled={!names.length} aria-haspopup="dialog" aria-label="Novo bilhete" className="osh-action"
        onClick={() => { setError(""); open({ mode: "write" }); }}><MailPlus size={16}/>Novo</button></div>
    {!view && error && <p role="alert">{error}</p>}
    <div className="omb-folders">
      <button aria-pressed={!sent} onClick={() => showSent(false)}>Recebidos</button>
      <button aria-pressed={sent} onClick={() => showSent(true)}>Enviados</button>
    </div>
    <div className="omb-list" key={String(sent) + box.length}>
      {!items.length && <p>{!names.length ? "Sem agentes em campo." : sent ? "Nenhum bilhete enviado." : "Nenhum bilhete recebido."}</p>}
      {items.map(item => <button key={item.live?.key ?? item.id} aria-haspopup="dialog" data-read={item.read} onClick={() => read(item)}>
        <Envelope open={item.read && !sent}/>
        <span>{names[item.agent] || item.live?.name || "Ex-integrante"}<small>{item.live?.name && item.live.name !== names[item.agent] && item.live.name + " · "}{serial(item)} · {sent ? "Enviado" : !item.read ? "Não lido" :
          box.some(m => m.outgoing && m.agent === item.agent && m.root === item.root) ? "Respondido" : "Lido"}</small></span>
        {!item.read && <LockKeyhole size={15}/>}
      </button>)}
    </div>
    {host && view && createPortal(<div {...skin} style={{ ...skin.style, "--wear": stage / 4,
      "--worn": stage ? 'url("' + ORDEM_PAPERS[stage > 2 ? 5 : 6] + '")' : "none",
    } as CSSProperties}>
      <LetterModal view={view} names={names} box={box} close={close} send={send} live={live} error={error} busy={busy}
        unread={() => { if (view.mode === "read") { void mark(view.item, false); open(null); } }}/>
    </div>, host)}
  </section>;
}
