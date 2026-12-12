import { buildEtmosItems } from "./systems/etmos";
import { equipmentCatalog } from "./arsenalCatalog";
import { buildAssimilacaoOfficialItems } from "./systems/assimilacao";
import { buildOrdemOfficialItems } from "./systems/ordem";
import { buildV20OfficialItems } from "./systems/vtmV20";
import { buildV5OfficialItems } from "./systems/vtmV5";
import type { CompendiumItem } from "@/lib/compendium/schema";
import type { CampaignSystem } from "@/lib/systems/types";

const CACHE: Partial<Record<CampaignSystem, CompendiumItem[]>> = {};

/**
 * Returns official read-only Compendium items for the requested system.
 * Generated from static JSON/TS sources and never mixed with Homebrew storage.
 */
export function getOfficialCompendiumItems(system: CampaignSystem): CompendiumItem[] {
  const cached = CACHE[system];
  if (cached) return cached;

  let result: CompendiumItem[];
  if (system === "vtm_v5") {
    result = buildV5OfficialItems();
  } else if (system === "ordem_paranormal") {
    result = buildOrdemOfficialItems();
  } else if (system === "vtm_v20") {
    result = buildV20OfficialItems();
  } else if (system === "etmos") { result = buildEtmosItems();
  } else if (system === "assimilacao") {
    result = buildAssimilacaoOfficialItems();
  } else {
    result = [];
  }

  result = [...result, ...equipmentCatalog(system)];
  CACHE[system] = result;
  return result;
}
