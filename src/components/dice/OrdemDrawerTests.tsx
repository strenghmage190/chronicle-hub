import { tableElement } from "../devkit/OrdemAffinity";
import { createPortal } from "react-dom";
import { useState } from "react";
import type { CharacterData } from "@/lib/v5/types";
import { useCampaign } from "../providers/CampaignProvider";
import { ordemEdition, ordemEditions, readOrdemDossier } from "../character/ordemDossierData";
import { meterWear } from "../devkit/OrdemMeters";
import { ritualStyle, skillCatalog } from "../devkit/OrdemSkills";
import { OrdemRollModal, Ritual } from "../devkit/OrdemRollModal";
import { useOrdemSkin } from "../storyteller/useOrdemPanel";
import { rollPayload } from "../storyteller/ordemRollLog";
import "../devkit/ordem-table.css";
import "./ordem-drawer.css";
import "../character/ordem-gamma-sheet.css";

export default function OrdemDrawerTests({ character, secret, actor, busy, send, initial }: {
  character: CharacterData | null; secret: boolean; actor: string; busy: boolean;
  initial?: { attributeKey?: string; skillKey?: string };
  send: (entry: ReturnType<typeof rollPayload>) => void;
}) {
  const { campaign, member, isStoryteller } = useCampaign();
  const edition = ordemEdition(character ? character.systemData?.ordemEdition : campaign.ordemEdition);
  const sheet = character && readOrdemDossier(character, edition);
  const skin = useOrdemSkin(sheet ? meterWear(sheet.meters, sheet.peLimit, sheet.pdLimit).stage : 0);
  const { attrs, list } = skillCatalog(edition);
  const [key, select] = useState(initial?.attributeKey ?? "");
  const attribute = attrs.find(a => a.key === key);
  const value = sheet?.value ?? ((name: string) => edition === "vigilia" ? 4 : attrs.some(a => a.key === name) ? 1 : 0);
  const element = tableElement(edition, sheet?.meters);
  const surface = { ...skin, "data-edition-study": edition, "data-role": edition === "vigilia" ? sheet?.meters.identity.role : undefined, style: { ...skin.style, ...ritualStyle(element) } };
  const restricted = isStoryteller && character?.isPrivate && !secret;
  return <div {...surface}>
    <section className="ol-sheet ordem-drawer-tests">
      <header><Ritual edition={edition} showEmblem/>
        <div><strong>{ordemEditions[edition]}</strong>
          <small>{restricted ? "Ficha privada · ative o modo secreto" : secret ? "Somente o mestre" : "Visível à mesa"} · {actor}</small>
        </div>
      </header>
      <div>
        {attrs.map(a => <button key={a.key} type="button" disabled={restricted} aria-label={a.label} onClick={() => select(a.key)}>
          {edition === "vigilia" ? a.label : a.short}<strong>{edition === "vigilia" && "d"}{value(a.key)}</strong>
        </button>)}
      </div>
    </section>
    {attribute && !restricted && createPortal(<div {...surface}><OrdemRollModal edition={edition} attribute={attribute} skill={key === initial?.attributeKey ? list.find(s => s.name === initial.skillKey)?.name : undefined} attrs={attrs} skills={list}
      activePowers={sheet?.meters.activePowers} value={value} close={() => select("")}
      table={{ element, actors: [actor], secret, busy, value: (_, name) => value(name),
        log: row => send(rollPayload(row, member.uid, member.displayName, character?.id)) }} /></div>, document.body)}
  </div>;
}
