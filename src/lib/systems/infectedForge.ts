import { ASSIMILACAO_MUTATIONS_CATALOG, mutationByCode } from "@/lib/compendium/assimilacao";
import type { EnemyTier } from "@/lib/v5/types";
import { enemyPreset } from "@/lib/wiki/enemies";

export const INFECTED_SIZES = [
  { label: "Pequeno", tier: "minion", archetype: "Infectado instável" },
  { label: "Humano", tier: "standard", archetype: "Infectado instável" },
  { label: "Predador", tier: "elite", archetype: "Predador" },
  { label: "Colosso", tier: "boss", archetype: "Aberração" },
] as const satisfies ReadonlyArray<{ label: string; tier: EnemyTier; archetype: string }>;

export const MAX_INFECTED_MUTATIONS = 3;

export function drawInfectedMutations(count: number, random = Math.random): string[] {
  const available = [...ASSIMILACAO_MUTATIONS_CATALOG];
  return Array.from({ length: Math.max(1, Math.min(MAX_INFECTED_MUTATIONS, count)) }, () =>
    available.splice(Math.floor(random() * available.length), 1)[0].cardCode,
  );
}

export function infectedStatblock(size: (typeof INFECTED_SIZES)[number], mutationCodes: string[]) {
  const cards = Array.from(new Set(mutationCodes), (code) => mutationByCode.get(code));
  if (
    cards.length !== mutationCodes.length ||
    cards.length < 1 ||
    cards.length > MAX_INFECTED_MUTATIONS ||
    cards.some((card) => !card)
  ) {
    throw new Error("Escolha de 1 a 3 mutações diferentes do catálogo.");
  }

  return {
    ...enemyPreset("assimilacao", size.tier, size.archetype),
    archetype: `Porte ${size.label}`,
    assimilationMutationCodes: mutationCodes,
    disciplinesOrPowers: cards.map((card) => card!.name),
  };
}
