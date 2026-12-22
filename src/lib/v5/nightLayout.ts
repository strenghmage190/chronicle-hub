export const titles = ["Máscara", "Fome & Dons", "Paradas", "Teia", "Refúgio", "Diário"];
export type Layout = { order: number[]; folded: number[]; tabs?: boolean };
export function readLayout(raw: string | null): Layout {
  const defaults = titles.map((_, i) => i);
  try {
    const obj = JSON.parse(raw || "{}");
    const ids = (list: unknown) =>
      Array.isArray(list) ? list.filter((i): i is number => defaults.includes(i)) : [];
    return {
      order: [...new Set([...ids(obj.order), ...defaults])],
      folded: [...new Set(ids(obj.folded))],
      tabs: typeof obj.tabs === "boolean" ? obj.tabs : undefined,
    };
  } catch {
    return { order: defaults, folded: [] };
  }
}
export function moveBlock(order: number[], i: number, direction: number) {
  const result = order.slice(),
    j = i + direction;
  if (result[i] !== undefined && result[j] !== undefined) [result[i], result[j]] = [result[j], result[i]];
  return result;
}
