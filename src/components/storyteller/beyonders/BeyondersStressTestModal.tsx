"use client";
import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { loadCampaignBeyondersAgents } from "@/lib/firebase/beyondersParty";
import type { CharacterData } from "@/lib/v5/types";
import type { Enemy } from "@/lib/systems/beyondersEnemy";
import { BeyondersStressTestPanel } from "./BeyondersStressTestPanel";

export function BeyondersStressTestModal({
  campaignId,
  characters,
  initialCreatures,
  campaignCreatures,
  requireRealParty = false,
  onClose,
}: {
  campaignId: string;
  characters: CharacterData[];
  initialCreatures: Enemy[];
  campaignCreatures: Enemy[];
  requireRealParty?: boolean;
  onClose: () => void;
}) {
  const [party, setParty] = useState<Awaited<
    ReturnType<typeof loadCampaignBeyondersAgents>
  > | null>(null);
  const { pushToast } = useToast();
  useEffect(() => {
    let active = true;
    loadCampaignBeyondersAgents(campaignId, characters).then(
      (p) => {
        if (active) setParty(p);
      },
      (err) => {
        if (!active) return;
        pushToast({
          title: "Falha ao carregar fichas",
          description: err.message,
          variant: "error",
        });
        setParty({
          agents: [],
          skippedCount: characters.filter((c) => c.system === "beyonders")
            .length,
        });
      },
    );
    return () => {
      active = false;
    };
  }, [campaignId, characters, pushToast]);
  return (
    <Modal
      open
      onClose={onClose}
      title="Simular encontro"
      maxWidthClass="max-w-5xl"
    >
      {party && requireRealParty && !party.agents.length ? (
        <p role="status">Nenhuma ficha Beyonders disponível para simular este encontro.</p>
      ) : party ? (
        <BeyondersStressTestPanel
          initialCreatures={initialCreatures}
          campaignCreatures={campaignCreatures}
          party={party}
        />
      ) : (
        <p role="status">Carregando fichas da campanha…</p>
      )}
    </Modal>
  );
}
