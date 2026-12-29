"use client";

import { lazy, Suspense, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { loadOfficialCompendiumItems } from "@/lib/compendium/officialCatalogAsync";
import type { CampaignSystem } from "@/lib/systems/types";
import type { Campaign } from "@/lib/v5/types";
import type { WizardMode } from "./wizard/WizardShell";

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
const GenericWizard = lazy(generic);

export function supportsCreationPage(system: CampaignSystem): boolean {
  return (
    system === "vtm_v5" ||
    system === "vtm_v20" ||
    system === "beyonders" ||
    system === "ordem_paranormal" ||
    system === "assimilacao" ||
    system === "etmos"
  );
}

export function useCreationButton(campaign: Campaign, openDialog: () => void) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const system = campaign.system ?? "vtm_v5";
  const page = supportsCreationPage(system);
  const url = `/c/${campaign.id}/characters/new`;

  function prepare() {
    if (page) router.prefetch(url);
    const load = {
      vtm_v5: vampire, vtm_v20: v20, ordem_paranormal: ordem,
      assimilacao, generic, beyonders, etmos,
    }[system];
    void load().catch(() => {});
    if (system !== "beyonders") void loadOfficialCompendiumItems(system).catch(() => {});
  }

  return {
    pending,
    button: {
      onMouseEnter: prepare, onFocus: prepare, onTouchStart: prepare,
      disabled: pending, "aria-busy": pending,
      onClick() {
        if (page) startTransition(() => router.push(url));
        else openDialog();
      },
    },
  };
}

interface CharacterCreationWizardProps {
  open: boolean;
  onClose: () => void;
  campaign: Campaign;
  userId: string;
  defaultPlayerName: string;
  isStoryteller: boolean;
  onCreated: (characterId: string) => void;
  initialMode?: WizardMode;
  etmosManuscript?: number;
}

export function CharacterCreationWizard(props: CharacterCreationWizardProps) {
  if (!props.open) return null;
  const system = props.campaign.system ?? "vtm_v5";
  return (
    <Suspense key={JSON.stringify([system, props.campaign.id, props.userId, props.isStoryteller])} fallback={
      <Modal open title="Nova ficha" onClose={props.onClose}>
        <p role="status" className="text-sm text-[var(--text-secondary)]">Preparando a criação de personagem…</p>
      </Modal>
    }>
      {system === "etmos" ? <EtmosWizard {...props} /> : system === "assimilacao" ? <AssimilacaoWizard {...props} /> :
        system === "ordem_paranormal" ? <OrdemWizard {...props} /> :
        system === "vtm_v20" ? <V20Wizard {...props} /> :
        system === "vtm_v5" ? <VampireWizard {...props} system={system} /> :
        <GenericWizard {...props} />}
    </Suspense>
  );
}
