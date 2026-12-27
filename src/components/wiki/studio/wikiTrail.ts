export type Trail = { ids: string[]; index: number };
export function readTrail(input: unknown): Trail {
  const t = input as Trail;
  return Array.isArray(t?.ids) &&
    t.ids.every((k) => typeof k === "string") &&
    Number.isInteger(t.index) &&
    t.index >= 0 &&
    t.index < t.ids.length
    ? t
    : { index: -1, ids: [] };
}
export function visit(trail: Trail, key: string): Trail {
  if (trail.ids[trail.index] === key) return trail;
  const ids = [...trail.ids.slice(0, trail.index + 1), key].slice(-40);
  return { ids, index: ids.length - 1 };
}
export function shiftTool<T>(list: T[], i: number, dir: number) {
  const next = list.slice();
  if (i + dir >= 0 && i + dir < next.length)
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
  return next;
}
export const toolNames = ["Escrita", "Prévia", "Compacto", "Tela cheia"];
export const defaultKeys = {
  palette: "k",
  draft: "s",
  duplicate: "d",
  save: "enter",
};
export type EditorKeys = typeof defaultKeys;
export const presets = {
  Leitura: { full: true, compact: false, preview: true, tab: "general" },
  Edição: { full: false, compact: false, preview: false, tab: "general" },
  Sessão: { full: true, compact: true, preview: false, tab: "desk" },
} as const;
