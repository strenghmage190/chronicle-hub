export const prefix = "Investigação · ";
export type Visibility = "todas" | "ocultas" | "reveladas";

function normalize(text: string) {
  return text.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

export function filterClues<T extends { title: string; era: string; isVisible: boolean }>(
  clues: T[], scene: string, visibility: Visibility, query: string,
) {
  const term = normalize(query);
  return clues.filter(c =>
    (!scene || c.era === prefix + scene) &&
    (visibility === "todas" || c.isVisible === (visibility === "reveladas")) &&
    normalize(c.title).includes(term)
  );
}
