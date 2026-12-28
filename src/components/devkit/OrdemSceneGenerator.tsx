"use client";

import { useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Dices, LockKeyhole, Pencil, Plus, Projector, Shuffle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ORDEM_PAPERS } from "@/lib/systems/ordemAssets";
import { ShieldSeal } from "./OrdemShieldSeal";
import { skillCatalog } from "./OrdemSkills";
import { TableTest, type RollContext } from "./OrdemTableRolls";
import { drawScene, pictures, projection, saveScene, type Deck, type SceneCard } from "./ordemScenes";
import "./ordem-scenes.css";

type View = "new" | "edit" | "preview" | "screen" | "test";
type PublicScene = ReturnType<typeof projection>;

function ScenePrint({ scene }: { scene: PublicScene }) {
  return <div className="osc-print" data-art={scene.art} style={{ backgroundImage: `url("/images/ordem/papers/lab-${scene.art}.webp")` }}>
    <svg aria-hidden viewBox="0 0 320 120" fill="none" stroke="currentColor" preserveAspectRatio="xMidYMid slice">
      <path d="M10 28V10H30M290 10H310V28M10 92V110H30M290 110H310V92" strokeWidth="2"/>
      <g transform="translate(253 60)">
        <circle r="46" strokeDasharray="1 5" strokeWidth="3"/>
        <circle r="40"/><path d="M-52 0H52M0-52V52" opacity=".55"/>
        {scene.art === "relogio" && <path d="M0-32V0L23 14M-34 0H-28M34 0H28M0 34V28" strokeWidth="3"/>}
        {scene.art === "bosque" && <path d="M-28 20 0-30 28 20ZM0-18-16 12H16ZM0 11V33M-12 27H12"/>}
        {scene.art === "porta" && <path d="M-22 26V-24H20V26M-14 26V-18L9-12V32L-14 26ZM1 8H5"/>}
        {scene.art === "xerox" && <path d="M-20-27H11L21-16V26H-20ZM11-27V-16H21M-12-8H13M-12 0H6M-12 8H13M-12 16H1"/>}
      </g>
    </svg>
    {scene.mood && <span>{scene.mood}</span>}
  </div>;
}

function SceneEditor({ initial, create, context, save, close }: {
  initial: SceneCard; create: boolean; context: RollContext; save: (card: SceneCard) => void; close: () => void;
}) {
  const [draft, set] = useState(initial);
  const [discard, confirm] = useState(false);
  const { list } = skillCatalog(context.edition);
  function cancel() {
    if (discard) confirm(false);
    else if (draft !== initial) confirm(true);
    else close();
  }
  return <Modal open onClose={cancel} title={discard ? "Descartar alterações?" : create ? "Nova cena" : "Editar cena"}
    eyebrow="Arquivo de cenas" emblem={<ShieldSeal name="notas"/>} frameClassName="ol-sheet ocl-modal osc-modal" maxWidthClass="max-w-md"
    footer={<div className="ol-actions">
      <button onClick={cancel}>{discard ? "Continuar" : "Cancelar"}</button>
      {discard ? <button className="ol-primary" onClick={close}>Descartar</button> :
        <button className="ol-primary" disabled={!draft.title.trim() || !draft.text.trim()}
          onClick={() => save(draft)}>{create ? "Criar cena" : "Salvar"}</button>}
    </div>}>
    {discard ? <p>As alterações desta cena ainda não foram salvas.</p> :
      <div className="ocl-fields">
        <label>Título<input value={draft.title} maxLength={80} onChange={e => set({ ...draft, title: e.target.value })}/></label>
        <label>Clima<input value={draft.mood} maxLength={30} placeholder="Ex. Neblina" onChange={e => set({ ...draft, mood: e.target.value })}/></label>
        <label>Imagem<select value={draft.art} onChange={e => set({ ...draft, art: e.target.value as SceneCard["art"] })}>
          {Object.entries(pictures).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
        <label>Narração para a mesa<textarea rows={3} value={draft.text} onChange={e => set({ ...draft, text: e.target.value })}/></label>
        <label>Teste secreto<select value={draft.skill} onChange={e => set({ ...draft, skill: e.target.value })}>
          <option value="">Sem teste</option>{list.map(s => <option key={s.name}>{s.name}</option>)}
        </select></label>
        <label>Nota do mestre<textarea rows={2} value={draft.secret} onChange={e => set({ ...draft, secret: e.target.value })}/></label>
      </div>}
  </Modal>;
}

function Spotlight({ scene, live, project, close }: {
  scene: PublicScene; live: boolean; project: () => void; close: () => void;
}) {
  return <Modal open onClose={close} title={scene.title} eyebrow={live ? "Em cena" : "Prévia da mesa · Local"}
    frameClassName={"ol-sheet ocl-modal osc-slide" + (live ? " osc-live" : "")}
    maxWidthClass={live ? "max-w-3xl" : "max-w-md"}
    footer={<div className="ol-actions">
      {live ? <button onClick={close}>Encerrar projeção</button> : <>
        <button onClick={close}>Voltar</button>
        <button className="ol-primary" onClick={project}><Projector/>Projetar</button>
      </>}
    </div>}>
    <ScenePrint scene={scene}/>
    <div className="osc-text">{scene.text}</div>
  </Modal>;
}

export function SceneGenerator({ deck, update, context }: {
  deck: Deck; update: (next: Deck) => void; context: RollContext;
}) {
  const [view, open] = useState<View | null>(null);
  const { stage, host, skin } = context;
  const { cards, selected } = deck;
  const card = cards[selected];
  const close = () => open(null);
  return <section className="osc" aria-label="Gerador rápido de cenas">
    <div className="osc-actions">
      <button className="osh-action" disabled={cards.length < 2} onClick={() => update(drawScene(deck))}><Shuffle size={16}/>Sortear</button>
      <button aria-haspopup="dialog" onClick={() => open("new")}><Plus size={16}/>Nova cena</button>
    </div>
    {!card ? <p>Crie a primeira cena para começar.</p> : <>
      <div className="osc-index">
        <select aria-label="Cenas salvas" value={selected} onChange={e => update({ ...deck, selected: Number(e.target.value) })}>
          {cards.map((c, i) => <option key={i} value={i}>{String(i + 1).padStart(2,"0")} · {c.title}</option>)}
        </select>
        <button aria-haspopup="dialog" aria-label="Editar cena" title="Editar cena" onClick={() => open("edit")}><Pencil size={16}/></button>
      </div>
      <div aria-live="polite">
        <ScenePrint scene={projection(card)}/>
        <div className="osc-text">{card.text}</div>
      </div>
      {card.secret && <div className="osc-secret"><b><LockKeyhole size={13}/> Mestre</b>{card.secret}</div>}
      <div className="osc-actions">
        {card.skill && <button aria-label={"Teste secreto de " + card.skill} aria-haspopup="dialog" onClick={() => open("test")}>
          <Dices size={16}/><span>{card.skill}</span></button>}
        <button aria-haspopup="dialog" className="osh-action" onClick={() => open("preview")}><Projector size={16}/>Projetar</button>
      </div>
    </>}
    {view === "test" && card && <TableTest context={context} secret skill={card.skill} close={close}/>}
    {host && view && view !== "test" && createPortal(<div {...skin} style={{ ...skin.style, "--wear": stage / 4,
      "--worn": stage ? 'url("' + ORDEM_PAPERS[stage > 2 ? 5 : 6] + '")' : "none",
    } as CSSProperties}>
      {view === "new" || view === "edit" ?
        <SceneEditor initial={view === "new" ? { title: "", text: "", mood: "", art: card?.art ?? "porta", skill: "", secret: "" } : card}
          context={context} create={view === "new"} close={close}
          save={draft => { update(saveScene(deck, draft, view === "new")); close(); }}/> :
        <Spotlight scene={projection(card)} live={view === "screen"} project={() => open("screen")} close={close}/>}
    </div>, host)}
  </section>;
}
