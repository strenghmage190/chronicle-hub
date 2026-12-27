"use client";

import { useCallback, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Archive, FileSearch, Pencil, Stamp } from "lucide-react";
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
  edit: "Identificação da fita",
  archive: "Arquivar evidência?",
};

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
  const [title, setTitle] = useState(stress === "Vazio" ? "" : stress === "Texto Longo"
    ? "Gravação recuperada na estação de retransmissão abandonada de Santa Clara"
    : "Vozes na estação");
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
  const close = () => setDialog(null);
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
            <span>Áudio de campo · 03h17</span>
            <strong role="status">{!title ? "Sem registro" : archived ? "Arquivada" : "Em análise"}</strong>
          </div>
          <div className="ol-evidence">
            <Cassette />
            <div>
              <h4 className="font-display">{title || "Fita sem identificação"}</h4>
              <p>{title ? "Dois passos no corredor. A segunda voz repete a pergunta antes que ela seja feita." : "Identifique a gravação para iniciar a análise."}</p>
            </div>
          </div>
          <div className="ol-actions" ref={findHost}>
            <button className="ol-read" disabled={!title} onClick={() => setDialog("inspect")}><FileSearch />Examinar</button>
            <button disabled={archived} onClick={() => setDialog("edit")}><Pencil />{title ? "Editar" : "Identificar"}</button>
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
                <button onClick={close}>{dialog === "inspect" ? "Fechar" : "Cancelar"}</button>
                {dialog === "edit" && <button className="ol-primary" type="submit" form="ol-identification">Salvar</button>}
                {dialog === "archive" && <button className="ol-primary" onClick={() => { setArchived(true); close(); }}><Stamp />Arquivar</button>}
              </div>
            }>
            {dialog === "inspect" && <>
              <Cassette />
              <p className="font-mono-num">03h17min08s · Voz distante</p>
              <p>“Tem alguém aí?”</p>
              <p className="font-mono-num">03h17min11s · Investigadora</p>
              <p>“Tem alguém aí?”</p>
            </>}
            {dialog === "edit" && <form id="ol-identification" onSubmit={e => {
              e.preventDefault();
              setTitle(String(new FormData(e.currentTarget).get("title")).trim());
              close();
            }}>
              <label>Nome da evidência
                <input name="title" defaultValue={title} required pattern=".*\S.*" maxLength={120} placeholder="Nome da gravação" />
              </label>
            </form>}
            {dialog === "archive" && <p>A fita continuará disponível para consulta. Para editar a identificação, reabra o registro.</p>}
          </Modal>
        </div>, host)}
    </div>
  );
}
