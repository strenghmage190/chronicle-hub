import { normalizeGenericData } from "@/lib/systems/generic";
import { normalizeOrdemData, ORDEM_ATTRIBUTES, ORDEM_SKILLS } from "@/lib/systems/ordem";
import type { CampaignSystem } from "@/lib/systems/types";
import { normalizeV20Data, V20_ABILITIES, V20_ATTRIBUTES } from "@/lib/systems/v20";
import { ATTRIBUTES, SKILLS } from "@/lib/v5/constants";
import type { CharacterData } from "@/lib/v5/types";

export interface RollOption {
  key: string;
  label: string;
  value: number | null;
  display: string;
}

function option(key: string, label: string, raw: string | number): RollOption {
  const display = String(raw ?? "").trim();
  const value = /^[+-]?\d+$/.test(display) && Number.isSafeInteger(Number(display)) ? Number(display) : null;
  return { key, label, value, display };
}

export function sheetRollOptions(system: CampaignSystem, sheet: CharacterData) {
  if (system === "vtm_v5") {
    return {
      attrs: ATTRIBUTES.map(a => option(a.key, a.label, sheet.attributes?.[a.key] ?? 1)),
      skills: SKILLS.map(s => option(s.key, s.label, sheet.skills?.[s.key] ?? 0)),
    };
  }
  if (system === "vtm_v20") {
    const data = normalizeV20Data(sheet.systemData, sheet.generation);
    return {
      attrs: V20_ATTRIBUTES.map(a => option(a.key, a.label, data.attributes[a.key])),
      skills: V20_ABILITIES.map(s => option(s.key, s.label, data.abilities[s.key] ?? 0)),
    };
  }
  if (system === "ordem_paranormal") {
    const data = normalizeOrdemData(sheet.systemData);
    return {
      attrs: ORDEM_ATTRIBUTES.map(a => option(a.key, a.label, data.attributes[a.key])),
      skills: ORDEM_SKILLS.map(s => option(s, s, data.skills[s] ?? 0)),
    };
  }
  if (system === "generic") {
    const data = normalizeGenericData(sheet.systemData);
    return {
      attrs: data.attributes.map(a => option(a.id, a.label, a.value)),
      skills: data.skills.map(s => option(s.id, s.label, s.value)),
    };
  }
  return null;
}
