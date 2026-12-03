"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { CharacterCreationWizard } from "../../../../../../packages/beyonders-sheet/wizard";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { createCharacter } from "@/lib/firebase/characters";
const defaultPermissions = {};

export default function NewCharacterPage() {
  const { campaign, member } = useCampaign();
  const router = useRouter();
  const list = "/c/" + campaign.id + "/characters";
  useEffect(() => {
    if (campaign.system !== "beyonders") router.replace(list);
  }, [campaign.system, router, list]);

  if (campaign.system !== "beyonders") return null;
  const permissions = member.beyondersPermissions ?? defaultPermissions;
  return <CharacterCreationWizard permissions={permissions} playerName={member.displayName} defaultAvatar=""
    onCancel={() => router.push(list)}
    onCreate={async agent => {
      const id = await createCharacter({ campaignId: campaign.id, userId: member.uid, name: agent.character.name,
        concept: agent.character.concept, playerName: member.displayName, system: "beyonders", initialSystemData: agent });
      router.replace(list + "/" + id);
    }} />;
}
