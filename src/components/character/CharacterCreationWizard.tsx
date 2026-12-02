"use client";

import dynamic from "next/dynamic";
import { useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createCharacter } from "@/lib/firebase/characters";
import { getSystemMeta } from "@/lib/systems/catalog";
import type { Campaign } from "@/lib/v5/types";
import type { WizardMode } from "./wizard/WizardShell";

const VampireCreationWizard = dynamic(
  () =>
    import("@/components/character/VampireCreationWizard").then(
      (m) => m.VampireCreationWizard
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
  const { pushToast } = useToast();
  const system = campaign.system ?? "vtm_v5";
  const sysMeta = getSystemMeta(system);

  const [name, setName] = useState("");
  const [playerName, setPlayerName] = useState(defaultPlayerName);
  const [concept, setConcept] = useState("");
  const [creating, setCreating] = useState(false);

  if (!open) return null;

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

  if (system === "generic") {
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

  if (system === "vtm_v5" || system === "vtm_v20") {
    return (
      <VampireCreationWizard
        open={open}
        onClose={onClose}
        campaignId={campaign.id}
        userId={userId}
        defaultPlayerName={defaultPlayerName}
        system={system}
        onCreated={onCreated}
        initialMode={initialMode}
      />
    );
  }

  const handleFallbackCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    try {
      const id = await createCharacter({
        campaignId: campaign.id,
        userId,
        name: name.trim(),
        playerName: playerName.trim() || defaultPlayerName,
        clan: "Agente",
        concept: concept.trim(),
        system,
      });
      pushToast({ title: "Ficha criada!", variant: "success" });
      onClose();
      onCreated(id);
    } catch (err) {
      pushToast({
        title: "Erro ao criar ficha",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setCreating(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Nova Ficha (${sysMeta.shortName})`}
      subtitle="Crie o personagem e personalize atributos, perícias e poderes."
      footer={
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="fallback-create-char-form"
            disabled={creating || !name.trim()}
            className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
          >
            {creating ? "Criando..." : "Criar Ficha"}
          </button>
        </div>
      }
    >
      <form id="fallback-create-char-form" onSubmit={handleFallbackCreate} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Nome do Personagem
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Arthur Cervero"
              className="input-dark w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Nome do Jogador
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="input-dark w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Conceito / Ocupação
            </label>
            <input
              type="text"
              maxLength={200}
              value={concept}
              onChange={(e) => setConcept(e.target.value)}
              className="input-dark w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
