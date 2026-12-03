import { computeSefirahAutoRollModifiers } from "../../../packages/beyonders-sheet/utils/sefirahEffects";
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

interface BeyondersSkill { name: string; pts?: number; points?: number; maxPts?: number }
interface SkillGroups { gerais?: BeyondersSkill[]; sociais?: BeyondersSkill[]; investigativas?: BeyondersSkill[]; ocultismo?: BeyondersSkill }
export interface BeyondersAgent {
  attributes?: Record<string, number>;
  habilidades?: SkillGroups;
  character?: {
    name?: string; pathway?: string | string[]; pathways?: { primary?: string | string[] }; sefirahId?: string; sefirahMasteryLevel?: number; sequence?: number; humanity?: number; divinity?: number; willpower?: number;
    willPoints?: number; whisperPoints?: number; spirituality?: number; habilidades?: SkillGroups;
    ocultismo?: BeyondersSkill; skillsGerais?: BeyondersSkill[]; skillsSociais?: BeyondersSkill[]; skillsInvestigativas?: BeyondersSkill[];
  };
}
export function beyondersSheetOptions(agent: BeyondersAgent) {
  const ch = agent.character ?? {};
  const h = agent.habilidades ?? ch.habilidades ?? {};
  const occult = h.ocultismo ?? ch.ocultismo;
  const primary = ch.pathways?.primary || ch.pathway;
  const sefirah = computeSefirahAutoRollModifiers(ch as Parameters<typeof computeSefirahAutoRollModifiers>[0], { rollMode:"narrative", usesBeyonderPower:true });
  const attributeLabels: Record<string, string> = {
    forca: "Força", destreza: "Destreza", vigor: "Vigor", carisma: "Carisma",
    manipulacao: "Manipulação", autocontrole: "Autocontrole", percepcao: "Percepção",
    inteligencia: "Inteligência", raciocinio: "Raciocínio", espiritualidade: "Espiritualidade",
  };
  const attrs = Object.entries(attributeLabels).map(([key, label]) =>
    option(key, label, agent.attributes?.[key] ?? 0));
  const traits = (list: BeyondersSkill[]) => list.map(s => option(s.name, s.name, s.pts ?? s.points ?? 0));
  return {
    attrs,
    skills: traits([...(h.gerais ?? ch.skillsGerais ?? []), ...(h.sociais ?? ch.skillsSociais ?? []),
      ...(occult ? [{...occult, name:"Ocultismo"}] : [])]),
    reserves: traits([...(h.investigativas ?? ch.skillsInvestigativas ?? []), ...(occult ? [{...occult, name:"Ocultismo"}] : [])]),
    sequence: ch.sequence ?? 9, pathway: Array.isArray(primary) ? String(primary[0] ?? "") : primary ?? "", sefirah,
    humanity: ch.humanity ?? 9, divinity: ch.divinity ?? 1, spirituality: ch.spirituality ?? 0,
    willpower: Math.min(ch.humanity ?? 9, ch.willpower ?? ch.willPoints ?? 0), whispers: ch.whisperPoints ?? ch.divinity ?? 0,
  };
}
export type BeyondersContext = ReturnType<typeof beyondersSheetOptions>;
