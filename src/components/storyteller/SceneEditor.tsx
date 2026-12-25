"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { SceneDraft } from "@/lib/firebase/scenePlans";
import type { CampaignSystem } from "@/lib/systems/types";
import type { EncounterTemplate } from "@/lib/systems/encounterTemplates";
import type { NpcPublic } from "@/lib/v5/types";

const Gallery = dynamic(() => import("./SceneProjectionDialog").then(m => m.SceneProjectionDialog));
const field = "input-dark block min-h-11 w-full min-w-0 mt-1 px-3 py-2";
const quiet = "btn-ghost-glass min-h-11 px-3";

export function SceneEditor({ initial, system, npcs, templates, busy, cancel, save }: {
  initial: SceneDraft;
  system: CampaignSystem;
  npcs: NpcPublic[];
  templates: EncounterTemplate[];
  busy: boolean;
  cancel: () => void;
  save: (draft: SceneDraft) => void;
}) {
  const [gallery, setGallery] = useState(false);
  const [imageUrl, setImage] = useState(initial.imageUrl);
  const [filter, setFilter] = useState("");
  const [ids, setIds] = useState(initial.npcIds);
  const options = npcs.filter(n => ids.includes(n.id) || n.name.toLowerCase().includes(filter.toLowerCase()));
  const hasGallery = ["beyonders", "vtm_v5", "assimilacao"].includes(system);
  return <>
    <form onSubmit={event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const read = (key:string) => String(data.get(key) ?? "").trim();
      save({
        title:read("title"), order:Number(read("order")), scenario:read("scenario"),
        body:read("body"), imageUrl, trackUrl:read("trackUrl"), npcIds:ids,
        encounterId:read("encounterId"), clue:read("clue"), conditions:read("conditions"),
        hook:read("hook"), delay:Number(read("delay")), sessionNumber:Number(read("sessionNumber")),
        basis:read("basis") === "calendar" ? "calendar" : "clock",
      });
    }}>
      <fieldset disabled={busy} className="min-w-0 space-y-5 text-sm">
        <div className="grid grid-cols-[5rem_1fr] gap-3">
          <label>Ordem<input className={field} type="number" name="order" required min={1} max={9999} defaultValue={initial.order}/></label>
          <label className="min-w-0">Título privado<input className={field} name="title" required maxLength={160} defaultValue={initial.title}/></label>
        </div>
        <fieldset className="min-w-0 space-y-3 border-l-2 border-[var(--accent)] pl-3">
          <legend className="font-display mb-2 font-bold">A mesa verá ao iniciar</legend>
          <label className="block">Cenário público<input className={field} name="scenario" required maxLength={160} defaultValue={initial.scenario}/></label>
          <label className="block">Narração pública<textarea className={field} name="body" rows={3} maxLength={5000} defaultValue={initial.body}/></label>
          {hasGallery && <div className="flex flex-wrap items-center gap-2">
            {imageUrl && <img src={imageUrl} width={112} height={64} alt="Cenário selecionado"/>}
            <button type="button" className={quiet} onClick={()=>setGallery(true)}>Escolher imagem</button>
            {imageUrl && <button type="button" className={quiet} onClick={()=>setImage(null)}>Remover imagem</button>}
          </div>}
          <label className="block">Link público da trilha · opcional
            <input className={field} name="trackUrl" type="url" maxLength={600} placeholder="https://…" defaultValue={initial.trackUrl}/>
          </label>
        </fieldset>
        <details open={!!(initial.clue || initial.conditions || ids.length || initial.encounterId)}>
          <summary className="min-h-11 cursor-pointer font-semibold">Bastidores · só para Mestres</summary>
          <div className="space-y-3">
            <label className="block">Pista secreta<textarea name="clue" className={field} maxLength={5000} defaultValue={initial.clue}/></label>
            <label className="block">Condições e testes<textarea name="conditions" className={field} maxLength={2000} defaultValue={initial.conditions}/></label>
            <label className="block">Modelo de encontro
              <select className={field} name="encounterId" defaultValue={initial.encounterId}>
                <option value="">Sem encontro</option>
                {templates.map(t=><option value={t.id} key={t.id}>{t.name}</option>)}
              </select>
            </label>
            <label className="block">NPCs envolvidos · {ids.length}/30
              <input className={field} placeholder="Filtrar por nome" value={filter} onChange={e=>setFilter(e.target.value)}/>
            </label>
            <div className="chronicle-scroll max-h-40 overflow-y-auto">
              {ids.filter(id=>!npcs.some(n=>n.id===id)).map(id=><button key={id} className={quiet} type="button" onClick={()=>setIds(ids.filter(i=>i!==id))}>Desvincular NPC indisponível</button>)}
              {options.map(n=><label key={n.id} className="flex min-h-11 items-center gap-2 break-all">
                <input type="checkbox" checked={ids.includes(n.id)} disabled={ids.length>=30 && !ids.includes(n.id)}
                  onChange={e=>setIds(e.target.checked ? [...ids,n.id] : ids.filter(id=>id!==n.id))}/>{n.name}
              </label>)}
              {!options.length && <p>Nenhum NPC encontrado.</p>}
            </div>
          </div>
        </details>
        <details open={!!initial.hook}>
          <summary className="min-h-11 cursor-pointer font-semibold">Agendar consequência privada</summary>
          <label>Gancho para o Diário<textarea className={field} name="hook" maxLength={2000} defaultValue={initial.hook}/></label>
          <div className="my-3 grid gap-3 sm:grid-cols-3">
            <label>Contar pelo<select className={field} name="basis" defaultValue={initial.basis}>
              <option value="clock">Relógio da mesa</option><option value="calendar">Calendário</option>
            </select></label>
            <label>Após quantos dias<input className={field} type="number" required name="delay" min={1} max={9999} defaultValue={initial.delay}/></label>
            <label>Nº da sessão<input className={field} type="number" required name="sessionNumber" min={1} max={9999} defaultValue={initial.sessionNumber}/></label>
          </div>
          <p>O prazo começa ao iniciar. A confirmação cria uma entrada privada com o gancho e os NPCs envolvidos.</p>
        </details>
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className={quiet} onClick={cancel}>Cancelar</button>
          <button className="btn-accent min-h-11 px-4">Salvar rascunho privado</button>
        </div>
      </fieldset>
    </form>
    {gallery && <Gallery open title="Escolher cenário para o rascunho" system={system}
      onSelect={src=>{setImage(src);setGallery(false);}} onClose={()=>setGallery(false)}/>}
  </>;
}
