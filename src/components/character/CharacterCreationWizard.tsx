"use client";

import dynamic from "next/dynamic";
import type { Campaign } from "@/lib/v5/types";
import type { WizardMode } from "./wizard/WizardShell";

const VampireWizardSteps = dynamic(
  () =>
    import("@/components/character/wizard/VampireWizardSteps").then(
      (m) => m.VampireWizardSteps
    ),
  { ssr: false }
);

const OrdemWizardSteps = dynamic(
  () =>
    import("@/components/character/wizard/OrdemWizardSteps").then(
      (m) => m.OrdemWizardSteps
    ),
  { ssr: false }
);

const AssimilacaoWizardSteps = dynamic(
  () =>
    import("@/components/character/wizard/AssimilacaoWizardSteps").then(
      (m) => m.AssimilacaoWizardSteps
    ),
  { ssr: false }
);

const GenericWizardSteps = dynamic(
  () =>
    import("@/components/character/wizard/GenericWizardSteps").then(
      (m) => m.GenericWizardSteps
    ),
  { ssr: false }
);

interface CharacterCreationWizardProps {
  open: boolean;
  onClose: () => void;
  campaign: Campaign;
  userId: string;
  defaultPlayerName: string;
  isStoryteller: boolean;
  onCreated: (characterId: string) => void;
  initialMode?: WizardMode;
}

export function CharacterCreationWizard({
  open,
  onClose,
  campaign,
  userId,
  defaultPlayerName,
  isStoryteller,
  onCreated,
  initialMode = "guided",
}: CharacterCreationWizardProps) {
  if (!open) return null;

  const system = campaign.system ?? "vtm_v5";

  if (system === "assimilacao") {
    return (
      <AssimilacaoWizardSteps
        open={open}
        onClose={onClose}
        campaign={campaign}
        userId={userId}
        defaultPlayerName={defaultPlayerName}
        isStoryteller={isStoryteller}
        onCreated={onCreated}
        initialMode={initialMode}
      />
    );
  }

  if (system === "ordem_paranormal") {
    return (
      <OrdemWizardSteps
        open={open}
        onClose={onClose}
        campaign={campaign}
        userId={userId}
        defaultPlayerName={defaultPlayerName}
        isStoryteller={isStoryteller}
        onCreated={onCreated}
        initialMode={initialMode}
      />
    );
  }

  if (system === "vtm_v5" || system === "vtm_v20") {
    return (
      <VampireWizardSteps
        open={open}
        onClose={onClose}
        campaign={campaign}
        userId={userId}
        defaultPlayerName={defaultPlayerName}
        isStoryteller={isStoryteller}
        system={system}
        onCreated={onCreated}
        initialMode={initialMode}
      />
    );
  }

  return (
    <GenericWizardSteps
      open={open}
      onClose={onClose}
      campaign={campaign}
      userId={userId}
      defaultPlayerName={defaultPlayerName}
      isStoryteller={isStoryteller}
      onCreated={onCreated}
      initialMode={initialMode}
    />
  );
}
