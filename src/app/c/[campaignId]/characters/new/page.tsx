"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { CharacterCreationWizard, type WizardProps } from "../../../../../../packages/beyonders-sheet/wizard";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { createCharacter } from "@/lib/firebase/characters";
import { formatFirebaseError } from "@/lib/firebase/auth";

export default function NewCharacterPage() {
  const { campaign, member } = useCampaign();
  const router = useRouter();
  const list = "/c/" + campaign.id + "/characters";
  const [permissions, setPermissions] = useState<WizardProps["permissions"] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (campaign.system !== "beyonders") { router.replace(list); return; }
    let active = true;
    getDoc(doc(requireFirebaseDb(), "campaigns", campaign.id, "members", member.uid))
      .then(snapshot => { if (active) setPermissions(snapshot.data()?.beyondersPermissions ?? {}); })
      .catch(reason => { if (active) setError(formatFirebaseError(reason)); });
    return () => { active = false; };
  }, [campaign.id, campaign.system, member.uid, router, list]);

  if (error) return <p className="beyonders-ritual" role="alert">{error}</p>;
  if (!permissions) return <p className="beyonders-ritual" role="status">Carregando criação de personagem…</p>;
  return <CharacterCreationWizard permissions={permissions} playerName={member.displayName} defaultAvatar=""
    onCancel={() => router.push(list)}
    onCreate={async agent => {
      const id = await createCharacter({ campaignId: campaign.id, userId: member.uid, name: agent.character.name,
        concept: agent.character.concept, playerName: member.displayName, system: "beyonders", initialSystemData: agent });
      router.replace(list + "/" + id);
    }} />;
}
