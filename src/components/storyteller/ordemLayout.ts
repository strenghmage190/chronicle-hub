export const sections = ["Equipe", "Pistas", "Manual"] as const;
export type DeskSection = typeof sections[number];

function validOrder(order: unknown): order is DeskSection[] {
  return Array.isArray(order) && order.length === sections.length && sections.every(section => order.includes(section));
}

export function panelWidth(value: number) {
  return Number.isFinite(value) ? Math.min(480, Math.max(300, Math.round(value))) : 340;
}

export function readLayout(raw: string | null) {
  let saved;
  try { saved = JSON.parse(raw ?? "{}"); } catch { saved = {}; }
  return {
    order: validOrder(saved?.order) ? saved.order : [...sections],
    panel: saved?.panel !== false,
    dark: saved?.dark === true,
    focus: saved?.focus === true,
    compact: saved?.compact === true,
    left: saved?.left === true,
    width: panelWidth(saved?.width),
  };
}
