export function panelWidth(value: number) {
  return Number.isFinite(value) ? Math.min(480, Math.max(300, Math.round(value))) : 340;
}

export function readLayout(raw: string | null) {
  let saved;
  try { saved = JSON.parse(raw ?? "{}"); } catch { saved = {}; }
  return {
    panel: saved?.panel !== false,
    dark: saved?.dark === true,
    focus: saved?.focus === true,
    compact: saved?.compact === true,
    left: saved?.left === true,
    width: panelWidth(saved?.width),
  };
}
