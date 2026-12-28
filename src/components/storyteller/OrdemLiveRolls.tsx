"use client";

import { useOrdemPanel } from "./useOrdemPanel";
import { useState, type ReactNode } from "react";
import type { CharacterData, DiceLogEntry } from "@/lib/v5/types";
import { logDiceRoll, logSecretDiceRoll } from "@/lib/firebase/dice";
import { rollMillis } from "@/lib/dice/v5RollDisplay";
import { useCampaign } from "../providers/CampaignProvider";
import { useToast } from "../ui/ToastProvider";
import { ordemEdition, readOrdemDossier } from "../character/ordemDossierData";
import { TableRolls } from "../devkit/OrdemTableRolls";
import type { TableRoll } from "../devkit/ordemTable";
import { rollPayload, rollRow } from "./ordemRollLog";

export default function OrdemLiveRolls({ characters, entries, children, error }: {
  characters: CharacterData[]; entries: DiceLogEntry[]; children: ReactNode; error?: string;
}) {
  const { campaign, member } = useCampaign();
  const { pushToast } = useToast();
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const { stage, skin } = useOrdemPanel();
  const [id, select] = useState("");
  const [busy, setBusy] = useState(false);
  const [full, setFull] = useState(false);
  const agents = characters.filter(c => c.system === "ordem_paranormal");
  const agent = agents.find(c => c.id === id);
  const edition = ordemEdition(agent ? agent.systemData?.ordemEdition : campaign.ordemEdition);
  const sheet = agent && readOrdemDossier(agent, edition);
  const beta = edition === "vigilia";
  function value(key: string) {
    const base = sheet?.values[key] ?? (beta ? 4 : 0);
    const penalties = sheet?.meters.effects.filter(e => e.attribute === key).length ?? 0;
    return Math.max(beta ? 4 : 0, base - penalties * (beta ? 2 : 1));
  }
  const rows = entries.filter(e => e.system === "ordem_paranormal")
    .sort((a,b) => rollMillis(b) - rollMillis(a))
    .map(e => rollRow(e, agents.find(c => c.id === e.details?.characterId)?.name));
  async function log(row: TableRoll) {
    if (!row.secret && agent?.isPrivate) return;
    setBusy(true);
    try {
      const send = row.secret ? logSecretDiceRoll : logDiceRoll;
      await send(campaign.id, rollPayload(row, member.uid, member.displayName, agent?.id));
    } catch {
      pushToast({ title: "O teste não foi salvo no histórico.", variant: "error" });
    } finally { setBusy(false); }
  }
  return <>
    <div ref={setHost}/>
    <div {...skin}>
      <div className="osh">
        <section className="ol-sheet osh-tools">
          <div className="osh-line">Rolagens da mesa</div>
          {error && <p role="alert">{error}</p>}
          <TableRolls rows={rows} context={{
            edition, host, skin, stage, value, log,
            actors: agents.map(c => c.name),
            element: sheet?.meters.manifestation || sheet?.meters.affinity || "Conhecimento",
            live: { key: edition + ":" + (agent?.id ?? ""), privateActors: agents.map(c => !!c.isPrivate), selected: agent ? agents.indexOf(agent) : agents.length, busy,
              select: index => select(agents[index]?.id ?? "") },
          }}/>
          <button className="osh-action" aria-expanded={full} onClick={() => setFull(!full)}>
            {full ? "Recolher histórico" : "Histórico completo e ações"}
          </button>
        </section>
      </div>
    </div>
    {full && children}
  </>;
}
