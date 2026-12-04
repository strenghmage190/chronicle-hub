"use client";

import { Skull } from "lucide-react";
import { CampaignCreatures } from "./beyonders/CampaignCreatures";
import { bestiaryCreatureToBeyondersEnemy, npcStatblockToBeyondersEnemy, type Enemy } from "@/lib/systems/beyondersEnemy";
import { useState } from "react";
import { NpcEnemyStatblockPanel } from "@/components/wiki/studio/NpcEnemyStatblockPanel";
import type { ForgeSeed } from "@/components/wiki/studio/EnemyForgeWizard";
import { beyondersBestiary, creatureEnemy } from "@/lib/wiki/beyondersBestiary";
import type { CharacterData, NpcComposite } from "@/lib/v5/types";

export default function BeyondersEncounter({ characters, campaignId, npcs, selected, select, create, addToScene }: {
  addToScene?: (enemy: Enemy) => void;
  characters: CharacterData[]; campaignId: string; npcs: NpcComposite[]; selected: string; select(id: string): void; create(seed?: ForgeSeed): void;
}) {
  const [model, setModel] = useState("");
  const creature = beyondersBestiary.find(c => c.id === model);
  const enemy = npcs.find(n => n.id === selected);
  return <section className="shield-library">
    <CampaignCreatures characters={characters} key={campaignId} campaignId={campaignId}
      addToScene={addToScene} forgeAction={<button type="button" className="btn-accent rounded-lg px-3 py-2" onClick={() => create(creature ? {
        name: creature.name, image: null, visibility: "hidden", clan: "", fields: { publicBio: creature.description },
        block: creatureEnemy(creature),
      } : undefined)}><Skull/>Criar inimigo</button>} selectors={<>
      <label className="grid gap-1 text-sm">Modelo de inimigo
        <select className="input-dark rounded-lg p-2" value={model} onChange={e => setModel(e.target.value)}>
          <option value="">Personalizado</option>
          {[...new Set(beyondersBestiary.map(c => c.group))].map(group => <optgroup key={group} label={group}>
            {beyondersBestiary.filter(c => c.group === group).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </optgroup>)}
        </select>
      </label>
      <button type="button" disabled={!creature || !addToScene} onClick={() => creature && addToScene?.(bestiaryCreatureToBeyondersEnemy(creature))}>Adicionar modelo à cena</button>
    <label className="grid gap-1 text-sm">NPC da campanha
      <select className="input-dark rounded-lg p-2" value={selected} onChange={e => select(e.target.value)}>
        <option value="">Escolher participante</option>
        {npcs.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
      </select>
    </label>
      </>} />
    {enemy && <NpcEnemyStatblockPanel key={enemy.id} campaign={campaignId} npc={enemy.id} onAddToScene={addToScene && (block => addToScene({...npcStatblockToBeyondersEnemy(enemy.name, block), id:enemy.id}))} name={enemy.name} system="beyonders" />}

  </section>;
}
