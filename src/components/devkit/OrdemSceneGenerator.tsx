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
import { ScenePrint } from "./OrdemScenePrint";
import "./ordem-scenes.css";

type View = "new" | "edit" | "preview" | "screen" | "test";
type PublicScene = ReturnType<typeof projection>;

function SceneEditor({ initial, create, context, save, close, copy }: {
  copy?: boolean;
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
        <button className="ol-primary" disabled={!draft.title.trim() || !draft.text.trim() || draft.title.length > 160 || draft.text.length > 5000}
          onClick={() => save(draft)}>{create ? "Criar cena" : copy ? "Salvar cópia" : "Salvar"}</button>}
    </div>}>
    {discard ? <p>As alterações desta cena ainda não foram salvas.</p> :
      <div className="ocl-fields">
        <label>Título<input value={draft.title} maxLength={160} onChange={e => set({ ...draft, title: e.target.value })}/></label>
        <label>Clima<input value={draft.mood} maxLength={30} placeholder="Ex. Neblina" onChange={e => set({ ...draft, mood: e.target.value })}/></label>
        <label>Imagem<select value={draft.art} onChange={e => set({ ...draft, art: e.target.value as SceneCard["art"] })}>
          {Object.entries(pictures).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
        <label>Narração para a mesa<textarea maxLength={5000} rows={3} value={draft.text} onChange={e => set({ ...draft, text: e.target.value })}/></label>
        <label>Teste secreto<select value={draft.skill} onChange={e => set({ ...draft, skill: e.target.value })}>
          {draft.skill && !list.some(s => s.name === draft.skill) && <option value={draft.skill}>{draft.skill}</option>}
          <option value="">Sem teste</option>{list.map(s => <option key={s.name}>{s.name}</option>)}
        </select></label>
        <label>Nota do mestre<textarea rows={2} value={draft.secret} onChange={e => set({ ...draft, secret: e.target.value })}/></label>
      </div>}
  </Modal>;
}

function Spotlight({ scene, live, project, close, busy, online }: {
  busy: boolean; online: boolean;
  scene: PublicScene; live: boolean; project: () => void; close: () => void;
}) {
  return <Modal open onClose={close} title={scene.title} eyebrow={live ? "Em cena" : online ? "Prévia da mesa" : "Prévia da mesa · Local"}
    frameClassName={"ol-sheet ocl-modal osc-slide" + (live ? " osc-live" : "")}
    maxWidthClass={live ? "max-w-3xl" : "max-w-md"}
    footer={<div className="ol-actions">
      {live ? <button onClick={close}>Encerrar projeção</button> : <>
        <button onClick={close}>Voltar</button>
        <button className="ol-primary" disabled={busy} onClick={project}><Projector/>{busy ? "Projetando…" : "Projetar"}</button>
      </>}
    </div>}>
    <ScenePrint scene={scene}/>
    <div className="osc-text">{scene.text}</div>
  </Modal>;
}

export function SceneGenerator({ deck, update, context, archive }: {
  archive?: { copy: boolean; prepare: () => void; project: (scene: PublicScene) => Promise<boolean> };
  deck: Deck; update: (next: Deck) => void | boolean; context: RollContext;
}) {
  const [view, open] = useState<View | null>(null);
  const [busy, setBusy] = useState(false);
  const { stage, host, skin } = context;
  const { cards, selected } = deck;
  const card = cards[selected];
  const close = () => { if (!busy) open(null); };
  async function project() {
    if (!archive) return open("screen");
    setBusy(true);
    try { if (await archive.project(projection(card))) open(null); }
    finally { setBusy(false); }
  }
  const skill = card?.skill.split("/").map(s => s.trim()).find(name => skillCatalog(context.edition).list.some(s => s.name === name));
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
        {card.skill && !skill && <button title={card.skill} onClick={() => open("edit")}>Definir perícia</button>}
        {skill && <button aria-label={"Teste secreto de " + skill} aria-haspopup="dialog" onClick={() => open("test")}>
          <Dices size={16}/><span>{skill}</span></button>}
        <button aria-haspopup="dialog" className="osh-action" onClick={() => open("preview")}><Projector size={16}/>Projetar</button>
      </div>
    </>}
    {archive && card && <div className="osc-actions"><button onClick={archive.prepare}>Preparar em privado</button></div>}
    {view === "test" && card && <TableTest context={context} secret skill={skill} close={close}/>}
    {host && view && view !== "test" && createPortal(<div {...skin} style={{ ...skin.style, "--wear": stage / 4,
      "--worn": stage ? 'url("' + ORDEM_PAPERS[stage > 2 ? 5 : 6] + '")' : "none",
    } as CSSProperties}>
      {view === "new" || view === "edit" ?
        <SceneEditor initial={view === "new" ? { title: "", text: "", mood: "", art: card?.art ?? "porta", skill: "", secret: "" } : card}
          context={context} create={view === "new"} copy={archive?.copy} close={close}
          save={draft => { if (update(saveScene(deck, draft, view === "new")) !== false) close(); }}/> :
        <Spotlight scene={projection(card)} live={view === "screen"} project={project} online={!!archive} busy={busy} close={close}/>}
    </div>, host)}
  </section>;
}
