import type { AssimilacaoMutationCatalogEntry } from "../compendium/assimilacao";
import type { EnemyTier, NpcEnemyStatblock } from "../v5/types";
import { enemyPreset, setEtmosPool } from "./enemies";
import { rollDraft, type Draft } from "./npcDraft";

// Reapply only the values still following the old preset. An extra attack or
// an omitted one belongs to the storyteller, as does each edited formula.
export function scaleEnemy(
  block: NpcEnemyStatblock,
  tier: EnemyTier,
  archetype = block.archetype,
  vd?: number,
): NpcEnemyStatblock {
  const { system, element } = block;
  const defaultVd = enemyPreset(system, block.tier, block.archetype).vd;
  const before = enemyPreset(
    system,
    block.tier,
    block.archetype,
    block.vd,
    element,
  );
  let after = enemyPreset(
    system,
    tier,
    archetype,
    vd ?? (block.vd !== defaultVd ? block.vd : undefined),
    element,
  );
  for (const k of ["physical", "social", "mental"] as const) {
    if (block.standardPools[k] === before.standardPools[k]) continue;
    if (system === "etmos") {
      after = setEtmosPool(after, k, block.standardPools[k]);
      Object.assign(before, setEtmosPool(before, k, block.standardPools[k]));
    } else after.standardPools[k] = block.standardPools[k];
  }
  const result = {
    ...block,
    tier,
    archetype,
    vd: after.vd,
    standardPools: after.standardPools,
  };
  for (const k of [
    "level",
    "defense",
    "pressure",
    "hpMax",
    "willpowerMax",
    "attributes",
    "disturbingPresence",
  ] as const) {
    if (block[k] === before[k]) Object.assign(result, { [k]: after[k] });
  }
  if (JSON.stringify(before.resources) === JSON.stringify(block.resources))
    result.resources = after.resources;
  if (block.hpMax - block.hpCurrent > result.hpMax) result.hpMax = block.hpMax;
  result.hpCurrent = result.hpMax - (block.hpMax - block.hpCurrent);
  result.willpowerCurrent = Math.max(
    0,
    result.willpowerMax - (block.willpowerMax - block.willpowerCurrent),
  );
  result.attacks = block.attacks.map((a) => {
    const old = before.attacks.find((item) => item.id === a.id);
    const next = after.attacks.find((item) => item.id === a.id);
    if (!old || !next) return a;
    const attack = { ...a };
    for (const k of ["name", "poolOrFormula", "damageFormula"] as const) {
      if (a[k] === old[k]) attack[k] = next[k];
    }
    return attack;
  });
  return result;
}

export function rollField(
  draft: Draft,
  key: Exclude<keyof Draft, "block">,
  roles: string[],
  random = Math.random,
) {
  const next = rollDraft(draft.block.system, roles, draft, ["block"], random);
  return { ...draft, [key]: next[key] };
}

export function mutationMatches(
  card: AssimilacaoMutationCatalogEntry,
  query: string,
  category: string,
  cost: string,
) {
  const normalize = (s: string) =>
    s
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
  return (
    (!category || category === card.category) &&
    (!cost || cost === card.levels?.[0]?.cost) &&
    normalize(
      [
        card.name,
        card.cardCode,
        card.category,
        card.levelOne,
        card.description,
      ].join(" "),
    ).includes(normalize(query.trim()))
  );
}

export function splitDraft(
  { secret, block, ...identity }: Draft,
  manual = false,
) {
  return {
    identity,
    secret,
    stats: manual
      ? {
          ...block,
          exceptions: ["Ajuste manual do Mestre", block.exceptions]
            .filter(Boolean)
            .join(" · "),
        }
      : block,
  };
}
