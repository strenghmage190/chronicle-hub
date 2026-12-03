import type { WorkshopChange } from "../../../packages/beyonders-sheet/contract";
import type { Amuleto, Artifact, Material } from "../../../packages/beyonders-sheet/types";

type Diagram = { id: string | number; name: string; level?: number };
type Sheet = {
  forgeLocal?: { materials?: Material[]; blueprints?: Diagram[] };
  artifacts?: Artifact[];
  character?: { amuletos?: Amuleto[]; inventory?: { artifacts?: Artifact[]; diagrams?: Diagram[] } };
};

/** Compute field-level updates from the transaction's current sheet. */
export function workshopUpdates(agent: Sheet, change: WorkshopChange): Record<string, unknown> {
  const materials = agent.forgeLocal?.materials ?? [];
  const amulets = agent.character?.amuletos ?? [];
  if (change.kind === "material") {
    if (materials.some(m => m.id === change.material.id)) return {};
    return { "agent.forgeLocal.materials": [...materials, change.material] };
  }
  if (change.kind === "amulet") {
    if (amulets.some(a => a.id === change.amulet.id)) return {};
    return { "agent.character.amuletos": [...amulets, change.amulet] };
  }
  if (change.kind === "removeAmulet") {
    return { "agent.character.amuletos": amulets.filter(a => a.id !== change.id) };
  }

  const inventory = agent.character?.inventory;
  const artifacts = inventory?.artifacts ?? agent.artifacts ?? [];
  if (artifacts.some(a => a.id === change.id)) return {};
  const diagram = [...(inventory?.diagrams ?? []), ...(agent.forgeLocal?.blueprints ?? [])].find(d => d.id === change.diagramId);
  if (!diagram) throw new Error("O diagrama não está mais na ficha.");
  const selected = new Set(change.materials);
  if (!selected.size || [...selected].some(id => !materials.some(m => m.id === id && (m.qty ?? 1) >= 1))) {
    throw new Error("Material indisponível. Confira o estoque da ficha.");
  }
  const artifact = {
    id: change.id, name: diagram.name, grau: diagram.level ?? 1, afinidade: "", ritualSelamento: "", imageUrl: "",
    poderContido: `Qualidade ${change.quality}% · Sucessos: ${change.successes} · Corrupção: ${change.corruption} · Atuação: ${change.acting}`,
    maldicao: change.quality <= 60 ? "Amaldiçoado" : "", selado: false,
  };
  return {
    "agent.forgeLocal.materials": materials.map(m => selected.has(m.id) ? { ...m, qty: (m.qty ?? 1) - 1 } : m),
    "agent.character.inventory.artifacts": [...artifacts, artifact],
  };
}
