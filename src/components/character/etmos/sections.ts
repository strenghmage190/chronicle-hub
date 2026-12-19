export const titles = {
  speaker: "Orador",
  concept: "Conceito",
  attributes: "Atributos",
  skills: "Formação",
  magic: "Grimório",
  year: "Desenvolvimento",
  notes: "Mochila e cadernos",
};
export type Block = keyof typeof titles;
export const keys = Object.keys(titles) as Block[];

export function boardLayout(saved: unknown) {
  const data = saved && typeof saved === "object" ? saved as Record<string, unknown> : {};
  const old = Array.isArray(data.order) ? data.order : [];
  const folded = Array.isArray(data.folded) ? data.folded : [];
  const previous = ["speaker", "magic", "skills", "attributes", "notes", "year"];
  const order = !old.length || old.join() === previous.join() ? [...keys] :
    Array.from(new Set<Block>([...old, ...keys])).filter(k => keys.includes(k));
  if (!old.includes("concept") && old.includes("speaker") && order.indexOf("concept") !== order.indexOf("speaker") + 1) {
    order.splice(order.indexOf("concept"), 1);
    order.splice(order.indexOf("speaker") + 1, 0, "concept");
  }
  return {
    order,
    folded: keys.filter(k => folded.includes(k)),
    tabs: data.tabs === true,
    light: data.light === true,
  };
}

export const editSections = ["speaker", "concept", "roots", "attributes", "skills", "magic", "notes"] as const;
export type EditSection = typeof editSections[number];
export const quickSections = ["speaker", "concept", "review"] as const;
export const sectionLabels = { ...titles, roots: "Raízes e Totem", review: "Revisão" };

export const muralPanels: { id: Block; label: string; pages: Block[] }[] = [
  { id: "speaker", label: "Personagem", pages: ["speaker", "concept"] },
  { id: "magic", label: "Recursos", pages: ["magic", "notes"] },
  { id: "attributes", label: "Aprendizado", pages: ["attributes", "skills", "year"] },
];

export function panelOrder(order: Block[]) {
  if (order.join() === keys.join()) return muralPanels;
  return [...muralPanels].sort((a, b) =>
    order.findIndex(k => a.pages.includes(k)) - order.findIndex(k => b.pages.includes(k)));
}
