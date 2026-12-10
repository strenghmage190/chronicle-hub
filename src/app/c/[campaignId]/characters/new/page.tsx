"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { createCharacter } from "@/lib/firebase/characters";

const CharacterCreationWizard = dynamic(
  () => import("../../../../../../packages/beyonders-sheet/wizard").then(m => m.CharacterCreationWizard),
  { ssr: false },
);
const VampireWizard = dynamic(
  () => import("@/components/character/wizard/VampireWizardSteps").then(m => m.VampireWizardSteps),
  { ssr: false, loading: () => <div className="grid h-dvh place-items-center bg-[#07050a] text-[#f0d8af]" role="status">Preparando o Ritual do Abraço…</div> },
);
const defaultPermissions = {};

export default function NewCharacterPage() {
  const { campaign, member, isStoryteller } = useCampaign();
  const router = useRouter();
  const list = "/c/" + campaign.id + "/characters";
  const isV5 = (campaign.system ?? "vtm_v5") === "vtm_v5";
  useEffect(() => {
    if (!isV5 && campaign.system !== "beyonders") router.replace(list);
  }, [campaign.system, isV5, router, list]);

  if (isV5) {
    return (
      <VampireWizard
        key={campaign.id + ":" + member.uid}
        open
        presentation="page"
        campaign={campaign}
        userId={member.uid}
        defaultPlayerName={member.displayName}
        isStoryteller={isStoryteller}
        system="vtm_v5"
        onClose={() => router.push(list)}
        onCreated={(id, awakened) => router.replace(list + "/" + id + (awakened ? "?despertar=1" : ""))}
      />
    );
  }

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
