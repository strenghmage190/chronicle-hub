"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCampaign } from "@/components/providers/CampaignProvider";
import {
  AssimilacaoWizard,
  BeyondersWizard,
  EtmosWizard,
  OrdemWizard,
  supportsCreationPage,
  VampireWizard,
  V20Wizard,
} from "@/components/character/CharacterCreationWizard";
import { creationDraftKey } from "@/components/character/wizard/useRitualDraft";
import { SectionLoading } from "@/components/layout/SectionLoading";
import { createCharacter } from "@/lib/firebase/characters";

const defaultPermissions = {};

export default function NewCharacterPage() {
  const { campaign, member, isStoryteller } = useCampaign();
  const router = useRouter();
  const [fast] = useState(()=>typeof window!=="undefined" && new URLSearchParams(window.location.search).get("modo")==="rapida");
  const [etmosManuscript] = useState<number | undefined>(() => {
    if (typeof window === "undefined") return undefined;
    const raw = new URLSearchParams(window.location.search).get("manuscrito");
    if (raw === null) return undefined;
    const parsed = Number(raw);
    return Number.isInteger(parsed) && parsed >= 0 ? parsed : undefined;
  });
  const list = "/c/" + campaign.id + "/characters";
  const system = campaign.system ?? "vtm_v5";
  const supported = supportsCreationPage(system);

  useEffect(() => {
    if (!supported) router.replace(list);
  }, [supported, router, list]);

  if (!supported) return <SectionLoading title="Abrindo fichas…" />;
  const back = () => router.replace(list);
  return (
    <Suspense fallback={<SectionLoading creation title="Preparando a criação de personagem…" />}>
      <div data-creation-scene key={campaign.id + ":" + system + ":" + member.uid + ":" + (campaign.ordemEdition ?? "arquivo")}>
        {system === "vtm_v5" ? (
          <VampireWizard initialMode={fast?"quick":"guided"}
            open
            presentation="page"
            campaign={campaign}
            userId={member.uid}
            defaultPlayerName={member.displayName}
            isStoryteller={isStoryteller}
            system={system}
            onClose={back}
            onCreated={(id, awakened) => router.replace(list + "/" + id + (awakened ? "?despertar=1" : ""))}
          />
        ) : system === "vtm_v20" ? (
          <V20Wizard
            open
            presentation="page"
            initialMode={fast ? "quick" : "guided"}
            campaign={campaign}
            userId={member.uid}
            defaultPlayerName={member.displayName}
            isStoryteller={isStoryteller}
            onClose={back}
            onCreated={(id) => router.replace(list + "/" + id)}
          />
        ) : system === "ordem_paranormal" ? (
          <OrdemWizard
            open
            presentation="page"
            initialMode={fast ? "quick" : "guided"}
            campaign={campaign}
            userId={member.uid}
            defaultPlayerName={member.displayName}
            isStoryteller={isStoryteller}
            onClose={back}
            onCreated={(id) => router.replace(list + "/" + id)}
          />
        ) : system === "assimilacao" ? (
          <AssimilacaoWizard
            open
            presentation="page"
            initialMode={fast ? "quick" : "guided"}
            campaign={campaign}
            userId={member.uid}
            defaultPlayerName={member.displayName}
            isStoryteller={isStoryteller}
            onClose={back}
            onCreated={(id) => router.replace(list + "/" + id)}
          />
        ) : system === "etmos" ? (
          <EtmosWizard
            open
            presentation="page"
            initialMode={fast ? "quick" : "guided"}
            etmosManuscript={etmosManuscript}
            campaign={campaign}
            userId={member.uid}
            defaultPlayerName={member.displayName}
            isStoryteller={isStoryteller}
            onClose={back}
            onCreated={(id) => router.replace(list + "/" + id)}
          />
        ) : (
          <BeyondersWizard
            draftKey={creationDraftKey(system, campaign.id, member.uid)}
            permissions={member.beyondersPermissions ?? defaultPermissions}
            playerName={member.displayName}
            defaultAvatar=""
            onCancel={back}
            onCreate={async (agent, isPrivate) => {
              const id = await createCharacter({
                isPrivate, campaignId: campaign.id, userId: member.uid, name: agent.character.name,
                concept: agent.character.concept, playerName: member.displayName, system, initialSystemData: agent,
              });
              router.replace(list + "/" + id);
            }}
          />
        )}
      </div>
    </Suspense>
  );
}
