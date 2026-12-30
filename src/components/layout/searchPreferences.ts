type Read = (key: string) => string | null;
export type Shelf = { pins: string[]; recent: string[] };
export type Keys = { search: string; dice: string };
export const defaultKeys: Keys = { search: "k", dice: "r" };
export const keyLabel = (key: string) => (key === "k" ? "Ctrl/⌘+K" : key);
export function shortcutCommand(
  e: Pick<
    KeyboardEvent,
    | "key"
    | "ctrlKey"
    | "metaKey"
    | "isComposing"
    | "repeat"
    | "shiftKey"
    | "altKey"
  >,
  keys: Keys,
  night: boolean,
) {
  if (e.isComposing || e.repeat || e.shiftKey || e.altKey) return;
  const key = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey)
    return keys.search === "k" && key === "k" ? "search" : undefined;
  if (keys.search !== "k" && key === keys.search) return "search";
  if (key === keys.dice || (night && keys.dice === "r" && key === "d"))
    return "dice";
}
const readLocal: Read = (key) => localStorage.getItem(key);
function parse(read: Read, key: string) {
  try {
    return JSON.parse(read(key) ?? "null");
  } catch {
    return null;
  }
}
export function readKeys(uid: string): Keys {
  const obj = parse(readLocal, "chronicle:keys:" + uid);
  return obj &&
    ["k", "/", "f2"].includes(obj.search) &&
    ["r", "f4", "f8", "off"].includes(obj.dice)
    ? obj
    : defaultKeys;
}
const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((x) => typeof x === "string") : [];
export const shelfKey = (campaign: string, uid: string, gm: boolean) =>
  "chronicle:shelf:" + JSON.stringify([campaign, uid, gm]);
export function readShelf(
  campaign: string,
  uid: string,
  gm: boolean,
  read: Read = readLocal,
): Shelf {
  const saved = parse(read, shelfKey(campaign, uid, gm));
  const night = parse(
    read,
    "chronicle:night-links:" + JSON.stringify([campaign, uid, gm]),
  );
  function section(field: keyof Shelf) {
    const ids = new Set(strings(saved?.[field]));
    for (const [kind, prefix] of [
      ["npc", "npc"],
      ["location", "loc"],
      ["faction", "fac"],
    ]) {
      const key =
        "chronicle:wiki:" +
        JSON.stringify([uid, campaign, gm, kind]) +
        ":" +
        (field === "pins" ? "favorites" : "recent");
      for (const id of strings(parse(read, key))) ids.add(prefix + "-" + id);
    }
    for (const path of strings(night?.[field])) {
      if (!path.startsWith("/c/" + campaign + "/")) continue;
      const route = path.split("/").at(-1);
      ids.add("nav-" + (route === "documents" ? "docs" : route));
    }
    return [...ids].filter(
      (id) => field !== "pins" || !strings(saved?.removed).includes(id),
    );
  }
  return { pins: section("pins"), recent: section("recent").slice(0, 30) };
}
export const remember = (ids: string[], id: string) =>
  [id, ...ids.filter((value) => value !== id)].slice(0, 30);
export function visibleShelf<T extends { id: string }>(
  ids: string[],
  choices: T[],
) {
  const byId = new Map(choices.map((item) => [item.id, item]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}
export function saveShelf(key: string, shelf: Shelf, toggle?: string) {
  const removed = new Set(strings(parse(readLocal, key)?.removed));
  if (toggle) {
    if (shelf.pins.includes(toggle)) removed.delete(toggle);
    else removed.add(toggle);
  }
  localStorage.setItem(
    key,
    JSON.stringify({ ...shelf, removed: [...removed] }),
  );
}

const sources = ["char", "npc", "fac", "loc", "doc", "sess", "tree", "comp"];

export function searchSources(tab: "Tudo" | "Favoritos" | "Recentes" | "Atalhos", shelf: Shelf, searching: boolean) {
  if (tab === "Tudo") return searching ? sources.join(",") : "";
  if (tab === "Atalhos") return "";
  const ids = tab === "Favoritos" ? shelf.pins : shelf.recent;
  return sources.filter(source => ids.some(id => id.startsWith(source + "-"))).join(",");
}
