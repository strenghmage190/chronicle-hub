import { ASSIMILACAO_MUTATIONS_CATALOG, mutationByCode } from "@/lib/compendium/assimilacao";
import type { AssimilacaoMutationItem } from "./assimilacao";
import type { EnemyTier, NpcEnemyStatblock } from "@/lib/v5/types";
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
  return Array.from(
    { length: Math.max(1, Math.min(MAX_INFECTED_MUTATIONS, count)) },
    () => available.splice(Math.floor(random() * available.length), 1)[0].cardCode,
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

// Cartas da forja usam o primeiro efeito. As fichas convertidas registram as escolhas exatas.
export function threatCards(block: NpcEnemyStatblock) {
  const cards: AssimilacaoMutationItem[] = [...(block.assimilationMutations ?? [])];
  const powers = new Set(block.disciplinesOrPowers);
  for (const m of cards) powers.delete(m.name);
  const codes = new Set(block.assimilationMutationCodes);
  for (const card of ASSIMILACAO_MUTATIONS_CATALOG) if (powers.has(card.name)) codes.add(card.cardCode);
  for (const code of codes) {
    const card = mutationByCode.get(code);
    if (!card) {
      powers.add(code);
      continue;
    }
    powers.delete(card.name);
    if (cards.some((m) => m.cardCode === code || m.name === card.name)) continue;
    cards.push({
      id: card.id,
      name: card.name,
      category: card.category,
      cardCode: code,
      description: card.description,
      rank: 1,
      pressures: 0,
    });
  }
  return { cards, powers: [...powers] };
}

export function removeThreatPower(block: NpcEnemyStatblock, name: string): Partial<NpcEnemyStatblock> {
  return {
    disciplinesOrPowers: block.disciplinesOrPowers.filter((power) => power !== name),
    ...(block.assimilationMutationCodes && {
      assimilationMutationCodes: block.assimilationMutationCodes.filter(
        (code) => mutationByCode.get(code)?.name !== name,
      ),
    }),
    ...(block.assimilationMutations && {
      assimilationMutations: block.assimilationMutations.filter((m) => m.name !== name),
    }),
  };
}
