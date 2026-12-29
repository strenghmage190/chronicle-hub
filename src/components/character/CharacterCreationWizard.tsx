"use client";

import { lazy, useTransition } from "react";
import { useRouter } from "next/navigation";
import { loadOfficialCompendiumItems } from "@/lib/compendium/officialCatalogAsync";
import type { CampaignSystem } from "@/lib/systems/types";
import type { Campaign } from "@/lib/v5/types";

const vampire = () => import("./wizard/VampireWizardSteps").then(m => ({ default: m.VampireWizardSteps }));
const v20 = () => import("./wizard/V20WizardSteps").then(m => ({ default: m.V20WizardSteps }));
const ordem = () => import("./wizard/OrdemWizardSteps").then(m => ({ default: m.OrdemWizardSteps }));
const assimilacao = () => import("./wizard/AssimilacaoWizardSteps").then(m => ({ default: m.AssimilacaoWizardSteps }));
const etmos = () => import("./etmos/Wizard");
export const EtmosWizard = lazy(etmos);
const generic = () => import("./wizard/GenericWizardSteps").then(m => ({ default: m.GenericWizardSteps }));
const beyonders = () => import("../../../packages/beyonders-sheet/wizard").then(m => ({ default: m.CharacterCreationWizard }));

export const VampireWizard = lazy(vampire);
export const BeyondersWizard = lazy(beyonders);
export const V20Wizard = lazy(v20);
export const OrdemWizard = lazy(ordem);
export const AssimilacaoWizard = lazy(assimilacao);
export const GenericWizard = lazy(generic);

const creationLoaders = {
  vtm_v5: vampire, vtm_v20: v20, ordem_paranormal: ordem,
  assimilacao, generic, beyonders, etmos,
} satisfies Record<CampaignSystem, () => Promise<unknown>>;

export function supportsCreationPage(system: CampaignSystem): boolean {
  return Object.hasOwn(creationLoaders, system);
}

export function useCreationButton(campaign: Campaign) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const system = campaign.system ?? "vtm_v5";
  const url = `/c/${campaign.id}/characters/new`;

  function prepare() {
    router.prefetch(url);
    void creationLoaders[system]().catch(() => {});
    if (system !== "beyonders") void loadOfficialCompendiumItems(system).catch(() => {});
  }

  return {
    pending,
    button: {
      onMouseEnter: prepare, onFocus: prepare, onTouchStart: prepare,
      disabled: pending, "aria-busy": pending,
      onClick() {
        startTransition(() => router.push(url));
      },
    },
  };
}
