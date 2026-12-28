"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { ScanEye } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ORDEM_SCENES, getOrdemElementCutoutSrc } from "@/lib/systems/ordemAssets";
import type { Edition } from "./ordemRoll";
import "./ordem-affinity.css";

const elements = {
  Sangue: { art: ORDEM_SCENES.affinitySangue, oppressor: "Morte", pacts: ["Violência", "Paixão", "Carne"] },
  Morte: { art: ORDEM_SCENES.affinityMorte, oppressor: "Energia", pacts: ["Paradoxo", "Decomposição", "Parasitismo"] },
  Conhecimento: { art: ORDEM_SCENES.affinityConhecimento, oppressor: "Sangue", pacts: ["Segredos", "Precisão", "Iluminação"] },
  Energia: { art: ORDEM_SCENES.affinityEnergia, oppressor: "Conhecimento", pacts: ["Termodinâmica", "Aleatoriedade"] },
};
type Element = keyof typeof elements;
type Attunement = { manifestation: string; affinity: string; connection: string; pact: string };

export function OrdemAffinity({ edition, stats, update, skin, host }: {
  edition: Edition; stats: Attunement & { nex: number };
  update: (patch: Partial<Attunement>) => void;
  host: HTMLElement | null; skin: React.HTMLAttributes<HTMLDivElement>;
}) {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<Element>("Conhecimento");
  const [pact, setPact] = useState("");
  const [transcend, setTranscend] = useState(false);
  const eligible = stats.nex >= 50;
  const legacy = edition === "legado";
  const linked = eligible && !!stats.affinity;
  const current = elements[choice];
  function show() {
    const candidate = stats.connection || stats.manifestation;
    setChoice(candidate in elements ? candidate as Element : "Conhecimento");
    setPact(stats.pact);
    setTranscend(!!stats.affinity);
    setOpen(true);
  }
  function save() {
    const active = eligible && (legacy || transcend);
    update({ manifestation: choice, connection: eligible ? choice : "",
      affinity: active ? choice : "", pact: active && legacy ? pact : "" });
    setOpen(false);
  }
  return <>
    <button aria-haspopup="dialog" onClick={show} title="Afinidade e transcendência" aria-label="Afinidade e transcendência">
      <ScanEye size={16} />{linked ? <><span className="oa-link" aria-hidden />{stats.affinity}</> : "Afinidade"}
    </button>
    {open && host && createPortal(<div {...skin}>
      <Modal open onClose={() => setOpen(false)} eyebrow={"NEX " + stats.nex + "% · " + (legacy ? "Legado" : "Ordo Realitas")}
        title={legacy ? "Afinidade e pacto" : "Transcendência"} frameClassName="ol-sheet oa-modal" maxWidthClass="max-w-md"
        footer={<div className="ol-actions">
          <button onClick={() => setOpen(false)}>Cancelar</button>
          <button className="ol-primary" onClick={save}>{eligible ? "Registrar" : "Prévia visual"}</button>
        </div>}>
        <div className="oa-image" style={{ backgroundImage: `url("${current.art}")` }}>
          <span key={choice} style={{ backgroundImage: `url("${getOrdemElementCutoutSrc(choice, "light")}")` }} />
          <strong>{choice}</strong>
        </div>
        <div className="oa-choices">{(Object.keys(elements) as Element[]).map(name =>
          <button key={name} aria-pressed={name === choice} onClick={() => {
            setChoice(name);
            setPact(name === stats.connection ? stats.pact : "");
          }}>{name}</button>)}</div>
        {!eligible ? <p>A conexão exige NEX 50%. A prévia muda apenas a manifestação visual.</p> : legacy ?
          <label>Subafinidade<select value={pact} onChange={e => setPact(e.target.value)}>
            <option value="">Sem pacto</option>
            {current.pacts.map(name => <option key={name}>{name}</option>)}
          </select></label> :
          <label className="od-check"><input type="checkbox" checked={transcend}
            onChange={e => setTranscend(e.target.checked)} />Transcendi após a conexão</label>}
        <div className="oa-note" role="status">
          <b>Opressor · {current.oppressor}</b>
          {legacy ? pact && eligible ? "O pacto restringe outros elementos. Registre os benefícios, as modificações e o dano adicional à parte."
            : "A afinidade abre um pacto opcional com o elemento."
            : "A primeira transcendência após a conexão concede afinidade. Dispensa componentes do elemento e concede +2d20 contra ele e −2d20 contra o opressor."}
        </div>
      </Modal>
    </div>, host)}
  </>;
}
