"use client";

import { Fragment, useEffect, useState } from "react";
import { doc, onSnapshot, runTransaction, serverTimestamp } from "firebase/firestore";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { updateCampaignSettings } from "@/lib/firebase/campaigns";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { sanitizeImageUrl } from "@/lib/bridge/ecdise";
import { sections, type DeskSection } from "./ordemLayout";
import { ArquivoDesk, type DeskAction } from "./ArquivoDesk";
import { OrdemGroupRest } from "./OrdemGroupRest";
import { useOrdemSkin } from "./useOrdemPanel";
import type { Campaign, CharacterData } from "@/lib/v5/types";
import { useToast } from "@/components/ui/ToastProvider";
import { ordemEdition, ordemEditions, readOrdemDossier } from "../character/ordemDossierData";
import { InvestigationBoard } from "../session/InvestigationBoard";
import { FieldTeam } from "../devkit/OrdemFieldTeam";
import { FieldManual, type ManualControls } from "../devkit/OrdemFieldManual";
import { PressureBar } from "../devkit/OrdemPressureBar";
import { ShieldSeal } from "../devkit/OrdemShieldSeal";
import { readPressure, changePressure, initialPressure, type Pressure } from "../devkit/ordemShield";
import "../devkit/ordem-lab.css";
import "../devkit/ordem-shield.css";
import "../character/ordem-arquivo-sheet.css";
import "../character/ordem-gamma-sheet.css";
import "../character/ordem-legado-sheet.css";

type Edition = keyof typeof ordemEditions;
type Resource = "pv" | "san" | "pe" | "pd";

function fieldAgent(character: CharacterData) {
  const edition = ordemEdition(character.systemData?.ordemEdition);
  const { meters, portrait, peLimit, pdLimit, defense } = readOrdemDossier(character, edition);
  return { ...meters, live: { id: character.id, edition, defense, peLimit, pdLimit,
    portrait: sanitizeImageUrl(portrait) ?? character.avatarUrl ?? undefined } };
}

export default function OrdemLiveShield({ campaign, viewer, primary, characters, adjust, classic, investigation, book, recruit, order, reorder, action, fullscreen }: {
  action: (tool: DeskAction) => void; fullscreen: boolean;
  order: DeskSection[]; reorder: (next: DeskSection[]) => void;
  recruit: React.ReactNode;
  book: ManualControls; viewer:string; campaign: Campaign; primary: boolean; characters: CharacterData[];
  adjust: (id: string, edition: Edition, field: Resource, delta: number) => void;
  classic: () => void; investigation?: boolean;
}) {
  const { pushToast } = useToast();
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [pressure, setPressure] = useState<Pressure | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const edition = ordemEdition(campaign.ordemEdition);
  const cid = campaign.id;
  useEffect(() => onSnapshot(doc(requireFirebaseDb(), "campaigns", cid, "liveState", "membrane"),
    snap => setPressure(readPressure(snap.data())), err => setError(formatFirebaseError(err))), [cid]);

  async function save(action: () => Promise<void>) {
    setSaving(true);
    try { await action(); }
    catch (err) { pushToast({ title: formatFirebaseError(err), variant: "error" }); }
    finally { setSaving(false); }
  }

  function change(patch: Partial<Pressure>) {
    if (!pressure) return;
    const db = requireFirebaseDb();
    const ref = doc(db, "campaigns", cid, "liveState", "membrane");
    void save(() => runTransaction(db, async tx => {
      const latest = readPressure((await tx.get(ref)).data());
      const next = changePressure(latest, patch.current === undefined ? patch :
        { current: latest.current + (patch.current - pressure.current) });
      tx.set(ref, { value: next.membrane, current: next.current, limit: next.limit, updatedAt: serverTimestamp() });
    }));
  }

  const agents = characters.filter(c => c.system === "ordem_paranormal").map(fieldAgent);
  const stage = pressure?.membrane ?? 0;
  const skin = useOrdemSkin(stage);
  const [editing, arrange] = useState(false);
  const [picked, pick] = useState<DeskSection>();
  const custom = order.some((name, index) => name !== sections[index]);
  function move(target: DeskSection) {
    if (!picked) return pick(target);
    const next = [...order];
    next[order.indexOf(target)] = picked;
    next[order.indexOf(picked)] = target;
    reorder(next);
    pick(undefined);
  }
  const panels = {
    Equipe: <FieldTeam recruit={recruit} agents={agents} edition={edition} guard={0} host={host} skin={skin} stage={stage}
            adjust={(index, patch) => {
              const agent = agents[index];
              for (const field of ["pv", "san", "pe", "pd"] as const) {
                const next = patch[field];
                if (next !== undefined) adjust(agent.live.id, agent.live.edition, field, next - agent[field]);
              }
            }}/>,
    Pistas: <InvestigationBoard surface={{ host, skin, stage }}/>,
    Manual: <aside className="ol-sheet osh-tools">
            <FieldManual key={edition} context={{ host, skin, stage, edition }} pressure={pressure ?? initialPressure(false)}
              {...book}/>
          </aside>,
  };
  return <div {...skin} data-ordem-edition={edition} className={skin.className + " ordem-live-shield"}>
    <div ref={setHost}/>
    <section className="osh" aria-label="Escudo do Mestre" data-stage={stage}>
      <div className="osh-desk">
        {edition==="arquivo" && !investigation && <ArquivoDesk scope={JSON.stringify([cid,viewer])}
          actors={characters.filter(c=>c.system==="ordem_paranormal"&&!c.isPrivate)} stage={stage}
          name={campaign.name} action={action} fullscreen={fullscreen}/>}
        <header className="ol-sheet osh-head">
          <label className="osh-edition">Manual e novas fichas
            <select disabled={!primary || saving} value={edition} onChange={e => {
              const next = ordemEdition(e.target.value);
              void save(() => updateCampaignSettings(cid, { ordemEdition: next }));
            }}>
              {Object.entries(ordemEditions).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <div className="osh-tabs">
            {!investigation && <button aria-expanded={editing} onClick={() => { arrange(!editing); pick(undefined); }}>
              {editing ? "Concluir" : "Organizar"}
            </button>}
            <button onClick={classic}><ShieldSeal name="notas"/>Central clássica</button>
          </div>
        </header>
        {edition==="arquivo" && !investigation && <OrdemGroupRest key={cid+":"+viewer} cid={cid} uid={viewer} characters={characters} host={host}/>}
        {edition==="arquivo" && !investigation && <details className="ol-sheet osh-horror">
          <summary>Sobrevivendo ao Horror · regras da campanha</summary>
          <fieldset disabled={!primary || saving}>
            <label>
              <input type="checkbox" checked={!!campaign.ordemFear} onChange={e=>{
                const ordemFear=e.target.checked;
                void save(()=>updateCampaignSettings(cid,{ordemFear}));
              }}/>
              <span><strong>Medo</strong>2d10 ao zerar SAN ou receber novo dano mental em zero. Com Determinação, use PD.</span>
            </label>
            <label>
              <input type="checkbox" checked={!!campaign.ordemWounds} onChange={e=>{
                const ordemWounds=e.target.checked;
                void save(()=>updateCampaignSettings(cid,{ordemWounds}));
              }}/>
              <span><strong>Ferimentos debilitantes</strong>Fortitude ao sobreviver a dano massivo. Na falha, 1d6 determina o ferimento.</span>
            </label>
          </fieldset>
          {!primary && <small>Somente o Mestre principal pode mudar estas regras.</small>}
        </details>}
        {editing && !investigation && <div className="ol-sheet ordo-order">
          <p aria-live="polite">{picked ? `Trocar ${picked} com qual bloco?` : "Arraste ou selecione dois blocos para trocar de posição."}</p>
          {order.map(name => <button key={name} draggable aria-pressed={picked === name}
            onDragStart={event => { event.dataTransfer.setData("text/plain", name); pick(name); }}
            onDragOver={event => { if (picked) event.preventDefault(); }}
            onDragEnd={() => pick(undefined)}
            onDrop={event => { event.preventDefault(); if (picked) move(name); }}
            onClick={() => move(name)}>{name}</button>)}
          <button disabled={!custom} onClick={() => { reorder([...sections]); pick(undefined); }}>Restaurar</button>
        </div>}
        {error ? <p role="alert">{error}</p> : !pressure ? <p role="status">Carregando Membrana…</p> :
          <fieldset className="min-w-0" disabled={saving}><PressureBar pressure={pressure} set={change} medo={edition==="arquivo"}/></fieldset>}
        <div className={investigation ? "osh-investigation" : "osh-columns"} data-custom-order={custom || undefined}>
          {(investigation ? ["Pistas" as const] : order).map(name =>
            <Fragment key={name}>{panels[name]}</Fragment>)}

        </div>
      </div>
    </section>
  </div>;
}
