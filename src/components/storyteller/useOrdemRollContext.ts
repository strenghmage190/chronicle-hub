"use client";

import { useOrdemPanel } from "./useOrdemPanel";
import { useState } from "react";
import type { CharacterData } from "@/lib/v5/types";
import { logDiceRoll, logSecretDiceRoll } from "@/lib/firebase/dice";
import { useCampaign } from "../providers/CampaignProvider";
import { useToast } from "../ui/ToastProvider";
import { ordemEdition, readOrdemDossier } from "../character/ordemDossierData";
import type { RollContext } from "../devkit/OrdemTableRolls";
import type { TableRoll } from "../devkit/ordemTable";
import { rollPayload } from "./ordemRollLog";

export function dossierScore(sheet: ReturnType<typeof readOrdemDossier> | undefined, edition: ReturnType<typeof ordemEdition>) {
  const beta = edition === "vigilia";
  return (key: string) => {
    const base = sheet?.values[key] ?? (beta ? 4 : 0);
    const penalties = sheet?.meters.effects.filter(e => e.attribute === key).length ?? 0;
    return Math.max(beta ? 4 : 0, base - penalties * (beta ? 2 : 1));
  };
}

export function useOrdemRollContext(characters: CharacterData[]) {
  const { campaign, member } = useCampaign();
  const { pushToast } = useToast();
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const { stage, skin } = useOrdemPanel();
  const [id, select] = useState("");
  const [busy, setBusy] = useState(false);
  const agents = characters.filter(c => c.system === "ordem_paranormal");
  const agent = agents.find(c => c.id === id);
  const edition = ordemEdition(agent ? agent.systemData?.ordemEdition : campaign.ordemEdition);
  const sheet = agent && readOrdemDossier(agent, edition);
  const value = dossierScore(sheet, edition);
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
  const context: RollContext = {
    edition, host, skin, stage, value, log,
    actors: agents.map(c => c.name),
    element: sheet?.meters.manifestation || sheet?.meters.affinity || "Conhecimento",
    live: { key: edition + ":" + (agent?.id ?? ""), privateActors: agents.map(c => !!c.isPrivate), selected: agent ? agents.indexOf(agent) : agents.length, busy,
      select: index => select(agents[index]?.id ?? "") },
  };
  return { context, setHost };
}
