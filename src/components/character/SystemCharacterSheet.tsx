"use client";

import { useCampaign } from "@/components/providers/CampaignProvider";
import { CharacterSheet } from "@/components/character/CharacterSheet";
import { GenericCharacterSheet } from "@/components/character/GenericCharacterSheet";
import { OrdemCharacterSheet } from "@/components/character/OrdemCharacterSheet";
import { V20CharacterSheet } from "@/components/character/V20CharacterSheet";

export function SystemCharacterSheet({ characterId }: { characterId: string }) {
  const { campaign } = useCampaign();
  const system = campaign.system ?? "vtm_v5";

  if (system === "ordem_paranormal") {
    return <OrdemCharacterSheet characterId={characterId} />;
  }

  if (system === "vtm_v20") {
    return <V20CharacterSheet characterId={characterId} />;
  }

  if (system === "generic") {
    return <GenericCharacterSheet characterId={characterId} />;
  }

  return <CharacterSheet characterId={characterId} />;
}
