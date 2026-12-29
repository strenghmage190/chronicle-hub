"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCampaign } from "@/components/providers/CampaignProvider";
import {
  AssimilacaoWizard,
  BeyondersWizard,
  EtmosWizard,
  GenericWizard,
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
  const common = {
    open: true,
    presentation: "page",
    initialMode: fast ? "quick" : "guided",
    campaign,
    userId: member.uid,
    defaultPlayerName: member.displayName,
    isStoryteller,
    onClose: back,
    onCreated: (id: string) => router.replace(list + "/" + id),
  } as const;

  return (
    <Suspense fallback={<SectionLoading creation title="Preparando a criação de personagem…" />}>
      <div data-creation-scene key={campaign.id + ":" + system + ":" + member.uid + ":" + (campaign.ordemEdition ?? "arquivo")}>
        {system === "vtm_v5" ? (
          <VampireWizard {...common} system={system}
            onCreated={(id, awakened) => router.replace(list + "/" + id + (awakened ? "?despertar=1" : ""))}
          />
        ) : system === "vtm_v20" ? (
          <V20Wizard {...common} />
        ) : system === "ordem_paranormal" ? (
          <OrdemWizard {...common} />
        ) : system === "assimilacao" ? (
          <AssimilacaoWizard {...common} />
        ) : system === "etmos" ? (
          <EtmosWizard {...common} etmosManuscript={etmosManuscript} />
        ) : system === "generic" ? (
          <GenericWizard {...common} />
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
