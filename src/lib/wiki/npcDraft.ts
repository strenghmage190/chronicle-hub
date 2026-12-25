import type { CampaignSystem } from "../systems/types";
import type {
  EnemyTier,
  NpcEnemyStatblock,
  NpcRelationship,
} from "../v5/types";
import { archetypes, enemyPreset, elements } from "./enemies";
import {
  drawInfectedMutations,
  infectedStatblock,
  INFECTED_SIZES,
} from "../systems/infectedForge";

export type Draft = {
  name: string;
  roleTitle: string;
  appearance: string;
  personality: string;
  motivations: string;
  secret: string;
  relationship: NpcRelationship;
  block: NpcEnemyStatblock;
};
export type Lock =
  | keyof Draft
  | `mutation:${string}`
  | "hpCurrent"
  | "hpMax"
  | "attacks"
  | "defense"
  | "tier"
  | "archetype";

export function validateDraft({ block: b }: Draft) {
  if (
    b.hpCurrent > b.hpMax ||
    b.hpMax < 1 ||
    b.hpCurrent < 0 ||
    b.hpSuperficial + b.hpAggravated > b.hpMax
  )
    return "A vitalidade precisa caber no máximo da ficha. Ajuste ou destrave os valores.";
  if (b.willpowerCurrent > b.willpowerMax)
    return "Confira o limite da força de vontade.";
  return "";
}
export function rollDraft(
  system: CampaignSystem,
  roles: string[],
  previous?: Draft,
  locks: Lock[] = [],
  random = Math.random,
  mutationLimit?: number,
): Draft {
  const pick = <T>(pool: readonly T[]) =>
    pool[Math.floor(random() * pool.length)];
  const keep = (key: Lock) => previous && locks.includes(key);
  const old = previous?.block;
  const tier =
    old && keep("tier")
      ? old.tier
      : pick<EnemyTier>(["minion", "standard", "elite", "boss"]);
  const archetype =
    old && keep("archetype") ? old.archetype : pick(archetypes[system]);
  function mutations() {
    const pinned =
      old?.assimilationMutationCodes?.filter((code) =>
        keep(`mutation:${code}`),
      ) ?? [];
    const count = mutationLimit ?? Math.max(pinned.length, pick([1, 2, 3]));
    if (!keep("block") && pinned.length > count)
      throw new Error(
        `Há ${pinned.length} mutações fixadas. Aumente o limite ou solte uma trava antes de sortear.`,
      );
    return [
      ...new Set([...pinned, ...drawInfectedMutations(count, random)]),
    ].slice(0, count);
  }
  const block =
    system === "assimilacao"
      ? infectedStatblock(
          INFECTED_SIZES.find((size) => size.tier === tier)!,
          mutations(),
        )
      : enemyPreset(
          system,
          tier,
          archetype,
          undefined,
          system === "ordem_paranormal" ? pick(elements) : "",
        );
  if (system === "beyonders") block.sequence = pick([7, 8, 9]);
  if (old) {
    if (keep("hpMax")) {
      block.hpMax = old.hpMax;
      block.hpCurrent = old.hpMax;
    }
    if (keep("hpCurrent")) block.hpCurrent = old.hpCurrent;
    if (keep("attacks")) block.attacks = old.attacks;
    if (keep("defense")) block.defense = old.defense;
  }
  const next: Draft = {
    name:
      pick(["Inês", "Lino", "Luz", "Raul", "Nara", "Íris", "Ciro", "Noa"]) +
      " " +
      pick([
        "Saldanha",
        "Vidal",
        "Neves",
        "Fontes",
        "Barreto",
        "Leal",
        "Prado",
        "Neri",
      ]),
    roleTitle: pick(roles) || archetype,
    appearance: pick([
      "Usa luvas de cores diferentes.",
      "Tem uma mecha branca e um corte na sobrancelha.",
      "Traz um lenço bordado com iniciais alheias.",
      "Usa um anel largo preso por um cordão.",
    ]),
    personality: pick([
      "Pede licença antes de discordar.",
      "Nunca dá a primeira resposta sem olhar para a porta.",
      "Repete a última palavra de cada pergunta.",
      "Anota tudo, inclusive as próprias promessas.",
    ]),
    motivations: pick([
      "Quer saldar uma dívida antes do próximo encontro.",
      "Procura uma testemunha que sumiu.",
      "Quer tirar a família da cidade.",
      "Precisa conquistar a confiança de um rival.",
    ]),
    secret: pick([
      "Entregou um mapa falso ao grupo.",
      "É a única pessoa que voltou da última expedição.",
      "Vende informações a dois lados do conflito.",
      "Reconheceu um dos personagens por uma fotografia.",
    ]),
    relationship: pick(["ally", "neutral", "hostile"] as const),
    block,
  };
  if (previous)
    for (const field of locks)
      if (Object.hasOwn(next, field))
        Object.assign(next, { [field]: previous[field as keyof Draft] });
  return next;
}
