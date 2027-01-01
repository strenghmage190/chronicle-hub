"use client";

import { useState, type CSSProperties } from "react";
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

const choices = Object.keys(elements) as Element[];
type Exposure = Attunement & { nex: number };

// Sem transcendência, a ficha de teste mantém a identidade de Medo.
export function studyElement(stats: Pick<Exposure, "nex" | "affinity">) {
  return stats.nex >= 50 && choices.some(name => stats.affinity === name) ? stats.affinity : "Medo";
}

export const sheetElements = ["Medo", ...choices] as const;

export function sheetElement(stats: Pick<Exposure, "nex" | "affinity">, preference?: string) {
  return sheetElements.find(name => name === preference) ?? studyElement(stats);
}

export function tableElement(edition: Edition, stats?: Exposure | null) {
  if (edition === "arquivo") return stats ? studyElement(stats) : "Medo";
  return stats?.manifestation || stats?.affinity || "Conhecimento";
}

export function OrdemAffinity({ edition, stats, update, skin, host, studyHost }: {
  studyHost?: HTMLElement | null;
  edition: Edition; stats: Exposure;
  update: (patch: Partial<Exposure>) => void;
  host: HTMLElement | null; skin: React.HTMLAttributes<HTMLDivElement>;
}) {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<Element | "Medo">("Conhecimento");
  const [pact, setPact] = useState("");
  const [transcend, setTranscend] = useState(false);
  const eligible = stats.nex >= 50;
  const legacy = edition === "legado";
  const linked = eligible && !!stats.affinity;
  const current = choice === "Medo" ? null : elements[choice];
  // A escolha colore somente o diálogo até o registro da afinidade.
  const preview = studyHost ? {
    "data-element": choice,
    style: { ...skin.style, "--seal": `url("${getOrdemElementCutoutSrc(choice, "light")}")` } as CSSProperties,
  } : undefined;
  function show(requested?: Element) {
    const candidate = stats.connection || stats.manifestation;
    const initial = candidate in elements ? candidate as Element : "Conhecimento";
    setChoice(requested ?? (studyHost && !linked && !stats.connection ? "Medo" : initial));
    setPact(stats.pact);
    setTranscend(!!requested || !!stats.affinity);
    setOpen(true);
  }
  function save() {
    if (choice === "Medo") return;
    const simulate = !!studyHost && !eligible;
    const active = simulate || (eligible && (legacy || transcend));
    update({ ...(simulate && { nex: 50 }), manifestation: choice, connection: eligible || simulate ? choice : "",
      affinity: active ? choice : "", pact: active && legacy ? pact : "" });
    setOpen(false);
  }
  return <>
    {studyHost && createPortal(<div className="op1-elements" role="group" aria-label="Simular afinidade">
      <span aria-live="polite">{linked ? "Afinidade · " + stats.affinity : "Sem afinidade"} · NEX {stats.nex}%</span>
      {sheetElements.map(name => <button key={name} type="button" data-mark={name}
        aria-pressed={studyElement(stats) === name} aria-haspopup={name === "Medo" ? undefined : "dialog"}
        title={name === "Medo" ? "Retirar afinidade da ficha de teste" : "Simular afinidade com " + name}
        onClick={() => name === "Medo"
          ? update({ manifestation: "Medo", affinity: "", pact: "" })
          : show(name)}>
        <i aria-hidden style={{ maskImage: 'url("' + getOrdemElementCutoutSrc(name, "light") + '")' }} />{name}
      </button>)}
    </div>, studyHost)}
    <button aria-haspopup="dialog" onClick={() => show()} title="Afinidade e transcendência" aria-label="Afinidade e transcendência">
      <ScanEye size={16} />{linked ? <><span className="oa-link" aria-hidden />{stats.affinity}</> : "Afinidade"}
    </button>
    {open && host && createPortal(<div {...skin} {...preview}>
      <Modal open onClose={() => setOpen(false)} eyebrow={"NEX " + stats.nex + "% · " + (legacy ? "Legado" : "Ordo Realitas")}
        title={legacy ? "Afinidade e pacto" : "Transcendência"} frameClassName="ol-sheet oa-modal" maxWidthClass="max-w-md"
        footer={<div className="ol-actions">
          <button onClick={() => setOpen(false)}>Cancelar</button>
          <button className="ol-primary" disabled={!current} onClick={save}>{eligible ? "Registrar" : studyHost ? "Simular afinidade · NEX 50%" : "Prévia visual"}</button>
        </div>}>
        <div className="oa-image" key={choice} style={current ? { backgroundImage: `url("${current.art}")` } : undefined}>
          <span style={{ backgroundImage: `url("${getOrdemElementCutoutSrc(choice, "light")}")` }} />
          <strong className={studyHost ? "op1-title" : undefined}>{studyHost ? <span className="sr-only">{choice}</span> : choice}</strong>
        </div>
        <div className="oa-choices">{choices.map(name =>
          <button key={name} aria-pressed={name === choice} onClick={() => {
            setChoice(name);
            setPact(name === stats.connection ? stats.pact : "");
          }}>
            {studyHost && <i aria-hidden style={{ maskImage: `url("${getOrdemElementCutoutSrc(name, "light")}")` }} />}
            {name}
          </button>)}</div>
        {!current ? <p>Escolha um elemento para ver sua marca e seu opressor.</p> : !eligible ? <p>A conexão exige NEX 50%. {studyHost
          ? "A simulação leva o agente de teste a 50% e registra a transcendência após a conexão."
          : "A prévia muda apenas a manifestação visual."}</p> : legacy ?
          <label>Subafinidade<select value={pact} onChange={e => setPact(e.target.value)}>
            <option value="">Sem pacto</option>
            {current.pacts.map(name => <option key={name}>{name}</option>)}
          </select></label> :
          <label className="od-check"><input type="checkbox" checked={transcend}
            onChange={e => setTranscend(e.target.checked)} />Transcendi após a conexão</label>}
        {current && <div className="oa-note" role="status">
          <b>Opressor · {current.oppressor}</b>
          {legacy ? pact && eligible ? "O pacto restringe outros elementos. Registre os benefícios, as modificações e o dano adicional à parte."
            : "A afinidade abre um pacto opcional com o elemento."
            : "A primeira transcendência após a conexão concede afinidade. Dispensa componentes do elemento e concede +2d20 contra ele e −2d20 contra o opressor."}
        </div>}
      </Modal>
    </div>, host)}
  </>;
}
