import { betaList, vigiliaAttributes } from "./ordemVigilia";
import { ORDEM_ATTRIBUTES, ORDEM_SKILLS, ORDEM_SKILL_ATTRIBUTE, ORDEM_TRAINED_ONLY_SKILLS } from "@/lib/systems/ordem";
import type { Edition } from "./ordemRoll";

const baseList = ORDEM_SKILLS.map(name => ({ name: String(name), attr: ORDEM_SKILL_ATTRIBUTE[name] }));
const legacyList = baseList.flatMap(skill => skill.name === "Pilotagem"
  ? ["Aérea", "Aquática", "Terrestre"].map(type => ({ ...skill, name: "Pilotagem · " + type }))
  : [skill]);

export function skillCatalog(edition: Edition) {
  return {
    attrs: edition === "vigilia" ? vigiliaAttributes : ORDEM_ATTRIBUTES,
    list: edition === "vigilia" ? betaList : edition === "legado" ? legacyList : baseList,
  };
}

export const trainingLevels = ["Destreinado", "Treinado", "Veterano", "Expert"];

// Livro Básico 1.3, tabela de perícias (PDF 51). Eclético pode suprir o treino no teste.
export function needsTraining(name: string | undefined, training: number) {
  return !!name && !training && ORDEM_TRAINED_ONLY_SKILLS.has(name);
}

export function orderStudySkills<T extends { name: string }>(
  matches: T[], training: (name: string) => number, recent?: string[],
) {
  return [...matches].sort((a, b) => recent
    ? recent.indexOf(a.name) - recent.indexOf(b.name)
    : training(b.name) - training(a.name) || a.name.localeCompare(b.name, "pt-BR"));
}
