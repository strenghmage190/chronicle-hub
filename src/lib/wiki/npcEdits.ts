import type { NpcEnemyStatblock as Block, ThreatRatings } from "../v5/types";

type Rating = keyof ThreatRatings;

// Firestore may return nested map keys in a different order.
function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  return Array.isArray(a) === Array.isArray(b) &&
    Object.keys(a).length === Object.keys(b).length &&
    Object.entries(a).every(([key, value]) =>
      Object.prototype.hasOwnProperty.call(b, key) && same(value, (b as Record<string, unknown>)[key]));
}

export function npcChanges(original: Block, draft: Block, current?: Block) {
  const fields: Partial<Block> = {};
  const ratings = new Map<Rating, number | undefined>();
  function changed(before: unknown, next: unknown, actual: unknown) {
    if (same(before, next)) return false;
    if (current && !same(before, actual) && !same(next, actual))
      throw new Error("Este campo mudou durante a edição. Reabra a ficha.");
    return true;
  }
  for (const key of Object.keys(draft) as (keyof Block)[]) {
    if (key === "assimilationRatings") continue;
    if (changed(original[key], draft[key], current?.[key]))
      Object.assign(fields, { [key]: draft[key] });
  }
  const before = original.assimilationRatings;
  const next = draft.assimilationRatings;
  for (const key of Object.keys({ ...before, ...next }) as Rating[]) {
    if (changed(before?.[key], next?.[key], current?.assimilationRatings?.[key]))
      ratings.set(key, next?.[key]);
  }
  return { fields, ratings };
}

export function previewNpcChanges(block: Block, changes: ReturnType<typeof npcChanges>): Block {
  const result = { ...block, ...changes.fields };
  if (changes.ratings.size) {
    const ratings = { ...block.assimilationRatings };
    for (const [key, value] of changes.ratings) {
      if (value === undefined) delete ratings[key];
      else ratings[key] = value;
    }
    result.assimilationRatings = ratings;
  }
  return result;
}
