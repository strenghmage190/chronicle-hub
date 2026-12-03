"use client";

import { useSyncExternalStore } from "react";
import type { CampaignSystem } from "@/lib/systems/types";

export interface ActiveCharacterSnapshot {
  id: string;
  campaignId: string;
  name: string;
  system: CampaignSystem;
  beyonders?: import("./sheetOptions").BeyondersContext & { secret?:boolean };
  v5Hunger?: number;
  v5BloodPotency?: number;
  v5WillpowerFree?: number;
  v20WillpowerTemp?: number;
  v20WoundPenalty?: number;
  ordemPeCurrent?: number;
}

type Listener = () => void;

let currentSnapshot: ActiveCharacterSnapshot | null = null;
const listeners = new Set<Listener>();

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

export function setActiveCharacter(snapshot: ActiveCharacterSnapshot): void {
  if (
    currentSnapshot &&
    currentSnapshot.id === snapshot.id &&
    currentSnapshot.campaignId === snapshot.campaignId &&
    currentSnapshot.name === snapshot.name &&
    currentSnapshot.system === snapshot.system &&
    currentSnapshot.beyonders === snapshot.beyonders &&
    currentSnapshot.v5Hunger === snapshot.v5Hunger &&
    currentSnapshot.v5BloodPotency === snapshot.v5BloodPotency &&
    currentSnapshot.v5WillpowerFree === snapshot.v5WillpowerFree &&
    currentSnapshot.v20WillpowerTemp === snapshot.v20WillpowerTemp &&
    currentSnapshot.v20WoundPenalty === snapshot.v20WoundPenalty &&
    currentSnapshot.ordemPeCurrent === snapshot.ordemPeCurrent
  ) {
    return;
  }
  currentSnapshot = snapshot;
  emit();
}

export function clearActiveCharacter(characterId?: string): void {
  if (!currentSnapshot) return;
  if (characterId && currentSnapshot.id !== characterId) return;
  currentSnapshot = null;
  emit();
}

export function getActiveCharacter(): ActiveCharacterSnapshot | null {
  return currentSnapshot;
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useActiveCharacter(): ActiveCharacterSnapshot | null {
  return useSyncExternalStore(subscribe, getActiveCharacter, () => null);
}
