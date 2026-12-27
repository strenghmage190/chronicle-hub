"use client";

import { useCallback, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Archive, FileSearch, Pencil, Stamp, Trash2, LockKeyhole, Users } from "lucide-react";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Modal } from "@/components/ui/Modal";
import { ORDEM_ELEMENT_SYMBOLS, ORDEM_PAPERS, ORDEM_SCENES, getOrdemElementCutoutSrc } from "@/lib/systems/ordemAssets";
import { useStress } from "./stress";
import "./ordem-lab.css";

const editions = {
  arquivo: "Ordem Paranormal",
  vigilia: "Ordem II · Contos da Vigília",
  legado: "Renascimento Legado",
};
const states = ["Íntegra", "Perturbada", "Instável", "Comprometida", "Ruptura"];
const dialogs = {
  inspect: "Exame da evidência",
  edit: "Protocolo da gravação",
  discard: "Descartar alterações?",
  archive: "Arquivar evidência?",
};

const accessOptions = [
  { value: "Restrita", label: <><LockKeyhole size={15} />Restrita</> },
  { value: "Equipe", label: <><Users size={15} />Equipe</> },
];

function Cassette() {
  return (
    <div className="ol-tape" aria-hidden="true">
      <div>FITA K7 <span>60</span></div>
      <div className="ol-track"><i /><b /><i /></div>
      <div>LADO A <span>◀ ◀　■　▶</span></div>
    </div>
  );
}

export function OrdemLab() {
  const stress = useStress();
  const [edition, setEdition] = useState("arquivo");
  const [paper, setPaper] = useState("manila");
  const [damage, setDamage] = useState(stress === "Alerta Crítico" ? 4 : 0);
  const [element, setElement] = useState("Conhecimento");
  const [focus, setFocus] = useState(false);
  const [scar, setScar] = useState(false);
  const [record, setRecord] = useState({
    title: stress === "Vazio" ? "" : stress === "Texto Longo"
      ? "Gravação recuperada na estação de retransmissão abandonada de Santa Clara"
      : "Vozes na estação",
    kind: "Áudio de campo",
    access: "Restrita",
    note: stress === "Vazio" ? "" : "Conferir o relógio da estação.",
    reviewed: false,
  });
  const { title } = record;
  const [draft, setDraft] = useState(record);
  const [archived, setArchived] = useState(false);
  const [dialog, setDialog] = useState<keyof typeof dialogs | null>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const findHost = useCallback((node: HTMLDivElement | null) => setHost(node?.closest<HTMLElement>(".dk") ?? null), []);
  const symbol = getOrdemElementCutoutSrc(element, paper === "manila" ? "dark" : "light");
  const wornPaper = element === "Sangue" ? ORDEM_PAPERS[5] : ORDEM_PAPERS[6];
  const skin = {
    className: "ordem-lab",
    "data-edition-study": edition,
    "data-paper": paper,
    "data-fx": focus ? "off" : "on",
    "data-scar": scar,
    "data-element": element,
    style: {
      "--wear": damage / 4,
      "--seal": `url("${symbol}")`,
      "--desk": `url("${ORDEM_SCENES.desk}")`,
      "--strip": `url("${ORDEM_PAPERS[1]}")`,
      "--manifestation": damage ? `url("/images/ordem/papers/lab-${element.toLowerCase()}.webp")` : "none",
      "--worn": damage ? `url("${wornPaper}")` : "none",
      "--paper": `url("${ORDEM_SCENES.manilaPaper}")`,
    } as CSSProperties,
  };
  const changed = (Object.keys(record) as (keyof typeof record)[]).some(key => draft[key] !== record[key]);
  function close() {
    if (dialog === "edit" && changed) setDialog("discard");
    else if (dialog === "discard") setDialog("edit");
    else setDialog(null);
  }
  return (
    <div {...skin}>
      <div className="ol-controls">
        <label>Variante
          <select value={edition} onChange={e => setEdition(e.target.value)}>
            {Object.entries(editions).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>Superfície
          <select value={paper} onChange={e => setPaper(e.target.value)}>
            <option value="manila">Manila</option><option value="slate">Ardósia</option>
          </select>
        </label>
        <label>Desgaste
          <select value={damage} onChange={e => setDamage(Number(e.target.value))}>
            {states.map((name, i) => <option key={name} value={i}>{name}</option>)}
          </select>
        </label>
        <label>Manifestação
          <select value={element} onChange={e => setElement(e.target.value)}>
            {Object.keys(ORDEM_ELEMENT_SYMBOLS).map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label><input type="checkbox" checked={scar} onChange={e => setScar(e.target.checked)} />Cicatriz</label>
        <label><input type="checkbox" checked={focus} onChange={e => setFocus(e.target.checked)} />Modo foco</label>
      </div>
      <div className="ol-desk">
        <section className="ol-sheet">
          <div className="ol-file">
            <span>{record.kind} · 03h17</span>
            <strong role="status">{!title ? "Sem registro" : archived ? "Arquivada" : record.reviewed ? "Revisada" : "Em análise"}</strong>
          </div>
          <div className="ol-evidence">
            <Cassette />
            <div>
              {title && <div className="ol-access">
                {record.access === "Restrita" ? <LockKeyhole size={14} /> : <Users size={14} />}
                {record.access}
              </div>}
              <h4 className="font-display">{title || "Fita sem identificação"}</h4>
              <p>{title ? "Dois passos no corredor. A segunda voz repete a pergunta antes que ela seja feita." : "Identifique a gravação para iniciar a análise."}</p>
            </div>
          </div>
          <div className="ol-actions" ref={findHost}>
            <button className="ol-read" disabled={!title} onClick={() => setDialog("inspect")}><FileSearch />Examinar</button>
            <button disabled={archived} onClick={() => { setDraft(record); setDialog("edit"); }}><Pencil />{title ? "Editar" : "Identificar"}</button>
            <button className="ol-primary" disabled={!title} onClick={() => archived ? setArchived(false) : setDialog("archive")}>
              <Archive />{archived ? "Reabrir" : "Arquivar"}
            </button>
          </div>
        </section>
      </div>
      {host && dialog && createPortal(
        <div {...skin}>
          <Modal open onClose={close} frameClassName="ol-sheet" eyebrow={title || "Fita sem identificação"}
            title={dialogs[dialog]} footer={
              <div className="ol-actions">
                <button ref={button => { if (button && document.activeElement === document.body) button.focus(); }} onClick={close}>
                  {dialog === "inspect" ? "Fechar" : dialog === "discard" ? "Continuar editando" : "Cancelar"}
                </button>
                {dialog === "discard" && (
                  <button className="ol-danger" onClick={() => setDialog(null)}><Trash2 />Descartar</button>
                )}
                {dialog === "edit" && <button className="ol-primary" type="submit" form="ol-identification" disabled={!draft.title.trim()}>Salvar</button>}
                {dialog === "archive" && <button className="ol-primary" onClick={() => { setArchived(true); close(); }}><Stamp />Arquivar</button>}
              </div>
            }>
            {dialog === "inspect" && <>
              <Cassette />
              <p className="font-mono-num">03h17min08s · Voz distante</p>
              <p>“Tem alguém aí?”</p>
              <p className="font-mono-num">03h17min11s · Investigadora</p>
              <p>“Tem alguém aí?”</p>
              {record.note && <aside className="ol-note">
                <strong>Nota de campo</strong>
                <p>{record.note}</p>
              </aside>}
            </>}
            {dialog === "edit" && (
              <form className="ol-protocol" id="ol-identification" onSubmit={event => {
                event.preventDefault();
                if (!draft.title.trim()) return;
                setRecord({ ...draft, title: draft.title.trim(), note: draft.note.trim() });
                setDialog(null);
              }}>
                <label>Nome da evidência
                  <input name="title" value={draft.title} required maxLength={120} placeholder="Nome da gravação"
                    onChange={e => setDraft({ ...draft, title: e.target.value })} />
                </label>
                <div className="ol-pair">
                  <label>Tipo de gravação
                    <select value={draft.kind} onChange={e => setDraft({ ...draft, kind: e.target.value })}>
                      <option>Áudio de campo</option>
                      <option>Depoimento</option>
                      <option>Interceptação</option>
                    </select>
                  </label>
                  <ChoiceChips label="Classificação" choices={accessOptions} value={draft.access}
                    onChange={access => setDraft({ ...draft, access })} />
                </div>
                <label>Nota de campo
                  <textarea rows={3} maxLength={350} placeholder="Anotar uma pista…"
                    value={draft.note} onChange={e => setDraft({ ...draft, note: e.target.value })} />
                </label>
                <label className="ol-check">
                  <input type="checkbox" checked={draft.reviewed}
                    onChange={e => setDraft({ ...draft, reviewed: e.target.checked })} />
                  Transcrição revisada
                </label>
              </form>
            )}
            {dialog === "discard" && <p>As alterações deste protocolo serão perdidas. A última versão salva continuará no arquivo.</p>}
            {dialog === "archive" && <p>A fita continuará disponível para consulta. Para editar a identificação, reabra o registro.</p>}
          </Modal>
        </div>, host)}
    </div>
  );
}
