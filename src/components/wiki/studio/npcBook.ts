import type { Note } from "@/lib/firebase/wikiSession";
import type { CampaignSystem } from "@/lib/systems/types";
import { rollDraft } from "@/lib/wiki/npcDraft";
export function chronology(rows: Note[]) {
  return [...rows]
    .reverse()
    .sort((a, b) => b.session - a.session || b.date.localeCompare(a.date));
}
export function relationParents(rows: Note[], id: string) {
  const excluded = new Set([id]);
  const edges = rows.filter((n) => n.category === "relation");
  for (let size = 0; size !== excluded.size;) {
    size = excluded.size;
    for (const row of edges)
      if (row.parent && excluded.has(row.parent)) excluded.add(row.id);
  }
  return edges.filter((row) => !excluded.has(row.id));
}

const profiles: Record<CampaignSystem, [string[], string[]]> = {
  vtm_v5: [
    ["Olívia", "Vicente", "Mara"],
    ["Contato do Elísio", "Mensageiro da corte", "Informante anarquista"],
  ],
  vtm_v20: [
    ["Baltasar", "Isadora", "Leonor"],
    ["Harpia", "Guardião do Elísio", "Arauto"],
  ],
  ordem_paranormal: [
    ["Marina", "Vicente", "Cássio"],
    ["Agente de campo", "Perito", "Ocultista"],
  ],
  assimilacao: [
    ["Sol", "Ferrugem", "Bento"],
    ["Batedor", "Sobrevivente", "Vigia"],
  ],
  beyonders: [
    ["Edwin", "Agnes", "Cecily"],
    ["Arquivista", "Investigador", "Alquimista"],
  ],
  etmos: [
    ["Jaci", "Chico", "Zefa"],
    ["Mensageiro", "Guia", "Artesão"],
  ],
  generic: [
    ["Nina", "Gael", "Dara"],
    ["Viajante", "Curandeiro", "Comerciante"],
  ],
};
export function generateNpc(system: CampaignSystem) {
  const [names, roles] = profiles[system];
  const { name, roleTitle, appearance, personality, motivations } = rollDraft(
    system,
    roles,
  );
  return {
    name:
      names[Math.floor(Math.random() * names.length)] +
      " " +
      name.split(" ").at(-1),
    roleTitle,
    appearance,
    personality,
    motivations,
  };
}
