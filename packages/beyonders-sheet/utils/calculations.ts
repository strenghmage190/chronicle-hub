import { LANGUAGES_BY_ID } from "../data/languages-data";
import { AgentData, LearnedLanguage, PathwayData } from "../types";
import { paRequirementsBySequence } from "../constants";

const getSkillPoints = (agent: AgentData, skillName: string): number => {
  const h = agent.habilidades;
  if (!h) return 0;
  const all = [...(h.gerais || []), ...(h.sociais || []), ...(h.investigativas || [])];
  const found = all.find((s) => s.name === skillName);
  return found ? found.points : 0;
};

const normalizeToken = (value?: string): string =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const getLearnedLanguages = (agent: any): LearnedLanguage[] => {
  const maybe = agent?.character?.learnedLanguages;
  if (!Array.isArray(maybe)) return [];
  return maybe.filter((item) => item && typeof item.languageId === "string");
};

export const getActiveLanguageDefinitions = (agent: any) => {
  const learned = getLearnedLanguages(agent);

  return learned
    .map((entry) => ({ entry, definition: LANGUAGES_BY_ID[entry.languageId] }))
    .filter((row) => Boolean(row.definition));
};

export const getLanguagePeCostReduction = (agent: any): number => {
  const active = getActiveLanguageDefinitions(agent);

  let reduction = 0;
  for (const { definition } of active) {
    if (definition.category === "beyonder") {
      reduction += 1;
      break;
    }
  }

  for (const { definition } of active) {
    for (const effect of definition.effects) {
      if (effect.type === "pe_discount") reduction += effect.value;
    }
  }

  return Math.max(0, reduction);
};

export const getLanguageSacrificeReduction = (agent: any): number => {
  const active = getActiveLanguageDefinitions(agent);

  let reduction = 0;
  for (const { definition } of active) {
    if (definition.category === "beyonder") {
      reduction += 1;
      break;
    }
  }

  for (const { definition } of active) {
    for (const effect of definition.effects) {
      if (effect.type === "sacrifice_discount") reduction += effect.value;
    }
  }

  return Math.max(0, reduction);
};

export const getLanguageSkillBonus = (agent: any, skillName: string): number => {
  const target = normalizeToken(skillName);
  if (!target) return 0;

  const active = getActiveLanguageDefinitions(agent);
  let bonus = 0;

  for (const { definition } of active) {
    for (const effect of definition.effects) {
      if (effect.type !== "skill_bonus") continue;
      if (normalizeToken(effect.target) === target) {
        bonus += effect.value;
      }
    }
  }

  return bonus;
};

const getEquippedArmorBonus = (agent: AgentData): number => {
  const p = agent.protections || [];
  // Soma o bônus de todas as armaduras equipadas
  return p.filter(x => x.isEquipped).reduce((total, armor) => total + (armor.armorBonus || 0), 0);
};

export const getDefense = (agent: AgentData): number => {
  const rac = agent.attributes?.raciocinio || 0;
  const esquiva = getSkillPoints(agent, "Esquiva");
  return rac + esquiva;
};

export const getAbsorptionPool = (agent: AgentData): number => {
  const vigor = agent.attributes?.vigor || 0;
  return vigor + getEquippedArmorBonus(agent);
};

// Iniciativa: definida pelo valor de Raciocínio (sem rolagem).
// Em caso de empate, usa Percepção como desempate.
export const getInitiativeValue = (agent: AgentData): number => {
  return agent.attributes?.raciocinio || 0;
};

export const getInitiativeTiebreaker = (agent: AgentData): number => {
  return agent.attributes?.percepcao || 0;
};

// LEGADO: mantido para compatibilidade com código antigo que usa pool
export const getInitiativePool = (agent: AgentData): number => {
  return getInitiativeValue(agent);
};

export const getPaRequirement = (sequence: number): number => {
  return paRequirementsBySequence[sequence] ?? 999;
};

// LEGADO: mantido para compatibilidade
export const getSanityLossOnAdvance = (currentSequence: number): number => {
  if (currentSequence === 9) return 0;
  if (currentSequence === 3 || currentSequence === 2) return 2;
  return 1;
};

// Calcula a perda de Humanidade ao avançar de Sequência
export const getHumanityLossOnAdvance = (currentSequence: number): number => {
  if (currentSequence === 9) return 0; // Não há perda na primeira poção
  if (currentSequence === 3 || currentSequence === 2) return 2; // Sequências mais perigosas
  return 1; // Perda padrão
};

// Calcula o ganho de Divindade correspondente (espelhado)
export const getDivinityGainOnAdvance = (currentSequence: number): number => {
  return getHumanityLossOnAdvance(currentSequence);
};

// Calculates derived pools using primary PathwayData fields.
export const computeDerivedFromPrimary = (
  agent: AgentData,
  pathway: PathwayData
) => {
  const { attributes, character, protections } = agent;
  // sequence undefined (new character) → treat as 9 (starting level, no levels advanced)
  const sequence = character.sequence ?? 9;
  const vigor = attributes?.vigor || 0;
  const espiritualidade = attributes?.espiritualidade || 0;
  const raciocinio = attributes?.raciocinio || 0;
  const autocontrole = attributes?.autocontrole || 0;

  const levelsAdvanced = Math.max(0, 9 - sequence);

  // Vigor contribui tanto ao PV base (×3) quanto ao PV ganho por avanço de sequência.
  // Cada nível avançado concede: pvPorAvanço (do caminho) + vigor (atributo completo).
  const maxVitality =
    (pathway.pvBase || 0) +
    vigor * 3 +
    levelsAdvanced * ((pathway.pvPorAvanço || 0) + vigor) +
    (character.tempHpBonus || 0);

  const maxSpirituality =
    (pathway.peBase || 0) +
    espiritualidade * 5 +
    levelsAdvanced * (pathway.pePorAvanço || 0);

  // Sistema novo: não precisa de cálculo, valores são fixos
  // humanity e divinity são gerenciados diretamente (sempre somam 10)
  // willPoints max = humanity + número de âncoras ativas
  // whisperPoints max = divinity (renova por cena)

  // Campos legados (para compatibilidade com código antigo)
  const maxWillpower =
    raciocinio + autocontrole + (pathway.vontadeBonus || 0);
  const maxSanity = pathway.sanidade ?? character.maxSanity ?? 7;

  const equippedProtection = protections?.find((p) => p.isEquipped);
  const absorption = vigor + (equippedProtection?.armorBonus || 0);

  return {
    maxVitality,
    maxSpirituality,
    maxWillpower, // LEGADO
    maxSanity, // LEGADO
    absorption,
  } as const;
};

// Rating de Sorte evolui nas Sequências 9, 7, 5, 3 e 1
export const getMaxLuckPointsBySequence = (sequence: number): number => {
  if (sequence <= 1) return 5;
  if (sequence <= 3) return 4;
  if (sequence <= 5) return 3;
  if (sequence <= 7) return 2;
  if (sequence <= 9) return 1;
  return 0;
};

const parseSeqRequirement = (seq: string | number): number | null => {
  if (typeof seq === "number") return seq;
  const m = /^(\d+)/.exec(seq);
  return m ? parseInt(m[1], 10) : null;
};

// Checks if the agent has unlocked the innate "Maestria Arcana" in any selected pathway
export const hasArcaneMastery = (
  agent: AgentData,
  allPathways: { [key: string]: PathwayData }
): boolean => {
  if (!agent || !agent.character) return false;
  const seq = (agent.character.sequence as number) ?? null;
  if (typeof seq !== 'number') return false;
  let selected: string[] = [];
  const c = agent.character;
  if (c.pathways?.primary) {
    selected = [c.pathways.primary, ...(c.pathways.secondary || [])].filter(Boolean);
  } else if (c.pathway) {
    selected = Array.isArray(c.pathway) ? c.pathway : [c.pathway];
  }
  for (const name of selected) {
    const pd = allPathways[name];
    const innates = pd?.poderesInatos || [];
    for (const p of innates as any[]) {
      if (typeof p.nome === "string" && p.nome.toLowerCase().includes("maestria arcana")) {
        const req = parseSeqRequirement((p as any).seq ?? 2) ?? 2;
        if (seq <= req) return true;
      }
    }
  }
  return false;
};

export const getEffectivePeCost = (
  baseCost: number,
  agent: AgentData,
  allPathways: { [key: string]: PathwayData }
): number => {
  let effectiveCost = baseCost;

  if (hasArcaneMastery(agent, allPathways)) {
    effectiveCost = Math.ceil(effectiveCost / 2);
  }

  effectiveCost -= getLanguagePeCostReduction(agent);
  return Math.max(0, effectiveCost);
};

export const getEffectiveSacrificeCost = (baseCost: number, agent: any): number => {
  const reduced = baseCost - getLanguageSacrificeReduction(agent);
  return Math.max(0, reduced);
};

export const Calculations = {
  getDefense,
  getAbsorptionPool,
  getInitiativePool,
  getInitiativeValue,
  getInitiativeTiebreaker,
  getPaRequirement,
  getSanityLossOnAdvance, // LEGADO
  getHumanityLossOnAdvance, // NOVO SISTEMA
  getDivinityGainOnAdvance, // NOVO SISTEMA
  computeDerivedFromPrimary,
  getMaxLuckPointsBySequence,
  hasArcaneMastery,
  getEffectivePeCost,
  getEffectiveSacrificeCost,
  getActiveLanguageDefinitions,
  getLanguagePeCostReduction,
  getLanguageSacrificeReduction,
  getLanguageSkillBonus,
};
