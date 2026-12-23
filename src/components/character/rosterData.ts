import type { CharacterData } from "@/lib/v5/types";

// Live queries replace the character object when its document changes.
// A weak key lets the result go when that snapshot leaves the roster.
export function rosterData<T>(normalize: (data: CharacterData["systemData"]) => T) {
  const cache = new WeakMap<CharacterData, T>();
  return (character: CharacterData) => {
    const existing = cache.get(character);
    if (existing !== undefined) return existing;
    const data = normalize(character.systemData);
    cache.set(character, data);
    return data;
  };
}
