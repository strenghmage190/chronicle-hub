import { loreClans } from "../v5/domainPurchases";
import {
  V5_FREE_SPECIALTY_SKILLS,
  validateV5AttributeSpread,
  validateV5SkillSpread,
  type V5SkillSpreadId,
} from "@/lib/compendium/vtm-v5";
import { validateV20Priorities } from "@/lib/compendium/vtm-v20";
import {
  ASSIMILACAO_INSTINCTS,
  ASSIMILACAO_KNOWLEDGES,
  ASSIMILACAO_PRACTICES,
  type AssimilacaoInstinctKey,
  type AssimilacaoKnowledgeKey,
  type AssimilacaoPracticeKey,
  type AssimilacaoTraitItem,
} from "@/lib/systems/assimilacao";
import type { GenericSystemData } from "@/lib/systems/generic";
import {
  ORDEM_ATTRIBUTES,
  type OrdemAttributeKey,
  type OrdemClass,
  type OrdemRitual,
  type OrdemSkillName,
} from "@/lib/systems/ordem";
import {
  V20_ABILITIES,
  V20_ATTRIBUTES,
  type V20AttributeKey,
  type V20NamedTrait,
} from "@/lib/systems/v20";
import { SKILLS } from "@/lib/v5/constants";
import type {
  Advantage,
  AttributesMap,
  Discipline,
  SkillKey,
  SkillsMap,
  Specialty,
  Touchstone,
} from "@/lib/v5/types";

export interface WizardValidationResult {
  errors: string[];
  stepErrors: Record<string, string[]>;
  isValid: boolean;
}

function addStepError(
  stepErrors: Record<string, string[]>,
  errors: string[],
  stepId: string,
  message: string
) {
  errors.push(message);
  if (!stepErrors[stepId]) stepErrors[stepId] = [];
  stepErrors[stepId].push(message);
}

// ============================================================================
// VAMPIRO: A MÁSCARA V5
// ============================================================================

export interface ValidateV5CreationInput {
  clan: string;
  clanDisciplines: string[];
  generation: number;
  bloodPotency: number;
  attributes: AttributesMap;
  skillSpread: V5SkillSpreadId;
  skills: SkillsMap;
  specialties: Specialty[];
  predatorDiscipline?: string | null;
  disciplines: Discipline[];
  advantages: Advantage[];
  touchstones: Touchstone[];
  ancilla?: boolean;
  politicalStatus?: number;
  pactSealed?: boolean;
  thinBloodTraits?: { merit:string[]; flaw:string[] };
}

export interface V5ValidationResult extends WizardValidationResult {
  isThinBlood: boolean;
  advDots: number;
  flawDots: number;
  requiredFreeSpecialties: SkillKey[];
  minTotalSpecialties: number;
}

export function validateV5Creation(input: ValidateV5CreationInput): V5ValidationResult {
  const errors: string[] = [];
  const stepErrors: Record<string, string[]> = {};
  const isThinBlood = input.clan === "Sangue-Ralo";

  // Identidade
  if (isThinBlood) {
    if (![14, 15, 16].includes(input.generation)) {
      addStepError(
        stepErrors,
        errors,
        "identidade",
        "Sangue-Ralo deve ter Geração 14ª, 15ª ou 16ª."
      );
    }
    if (input.bloodPotency !== 0) {
      addStepError(
        stepErrors,
        errors,
        "identidade",
        "Sangue-Ralo inicia com Potência do Sangue 0."
      );
    }
  } else {
    if (input.generation > 13) {
      addStepError(
        stepErrors,
        errors,
        "identidade",
        `Clãs padrão iniciam na 13ª Geração ou inferior (atual: ${input.generation}ª).`
      );
    }
    if (input.bloodPotency < 1) {
      addStepError(
        stepErrors,
        errors,
        "identidade",
        "Neófitos (12ª–13ª Geração) ou Ancillae iniciam com Potência do Sangue >= 1."
      );
    }
  }

  // Atributos
  const attrVal = validateV5AttributeSpread(input.attributes);
  if (!attrVal.isComplete) {
    const parts = ([4, 3, 2, 1] as const)
      .filter((d) => attrVal.remaining[d] !== 0)
      .map((d) =>
        attrVal.remaining[d] > 0
          ? `${d}● (faltam ${attrVal.remaining[d]})`
          : `${d}● (excedeu ${Math.abs(attrVal.remaining[d])})`
      );
    addStepError(
      stepErrors,
      errors,
      "atributos",
      `Atributos V5 devem seguir exatamente 1×4●, 3×3●, 4×2●, 1×1●${parts.length ? ` — ${parts.join(", ")}` : ""}.`
    );
  }

  // Perícias & Especialidades
  const skillVal = validateV5SkillSpread(input.skills, input.skillSpread);
  if (!skillVal.isComplete) {
    const parts = ([4, 3, 2, 1] as const)
      .filter((d) => skillVal.remaining[d] !== 0)
      .map((d) =>
        skillVal.remaining[d] > 0
          ? `${d}● (faltam ${skillVal.remaining[d]})`
          : `${d}● (excedeu ${Math.abs(skillVal.remaining[d])})`
      );
    addStepError(
      stepErrors,
      errors,
      "pericias",
      `Perícias V5 não correspondem ao padrão selecionado${parts.length ? ` — ${parts.join(", ")}` : ""}.`
    );
  }

  for (const spec of input.specialties) {
    if ((input.skills[spec.skill] ?? 0) < 1) {
      const label = SKILLS.find((s) => s.key === spec.skill)?.label ?? spec.skill;
      addStepError(
        stepErrors,
        errors,
        "pericias",
        `Especialidade "${spec.label}" exige ao menos 1● em ${label}.`
      );
    }
  }

  const requiredFreeSpecialties = V5_FREE_SPECIALTY_SKILLS.filter(
    (sk) => (input.skills[sk] ?? 0) >= 1
  );
  for (const freeSk of requiredFreeSpecialties) {
    const hasOne = input.specialties.some((s) => s.skill === freeSk && s.label.trim().length > 0);
    if (!hasOne) {
      const label = SKILLS.find((s) => s.key === freeSk)?.label ?? freeSk;
      addStepError(
        stepErrors,
        errors,
        "pericias",
        `${label} possui pontos e concede 1 especialidade gratuita obrigatória.`
      );
    }
  }

  const validSpecsCount = input.specialties.filter((s) => s.label.trim().length > 0).length;
  const minTotalSpecialties = 1 + requiredFreeSpecialties.length;
  if (validSpecsCount < minTotalSpecialties) {
    addStepError(
      stepErrors,
      errors,
      "pericias",
      `Especialidades: informe ao menos ${minTotalSpecialties} (1 livre + ${requiredFreeSpecialties.length} de perícias gratuitas).`
    );
  }

  // Disciplinas
  if (!isThinBlood) {
    const activeBaseDiscs = input.disciplines.filter((d) => d.level > 0);
    const baseLevels = activeBaseDiscs.map((d) => d.level).sort((a, b) => b - a);
    const isExact2And1 =
      baseLevels.length === 2 && baseLevels[0] === 2 && baseLevels[1] === 1;
    if (!isExact2And1) {
      addStepError(
        stepErrors,
        errors,
        "cla",
        "Disciplinas base do Clã devem ser exatamente 2● em uma e 1● em outra (antes do +1 do Predador)."
      );
    }

    const isFreeClan =
      input.clan === "Caitiff" || input.clanDisciplines.includes("Livre");
    if (!isFreeClan) {
      const allowedLower = input.clanDisciplines.map((d) => d.toLowerCase());
      for (const d of activeBaseDiscs) {
        if (!allowedLower.includes(d.name.toLowerCase())) {
          addStepError(
            stepErrors,
            errors,
            "cla",
            `Disciplina "${d.name}" não é de afinidade do clã ${input.clan} (apenas via Tipo de Predador).`
          );
        }
      }
    }

    // Calcular nível efetivo (base + 1 do predador) para validar poderes
    const effectiveMap = new Map<string, { name: string; level: number; powers: Discipline["powers"] }>();
    for (const d of input.disciplines) {
      effectiveMap.set(d.name.toLowerCase(), {
        name: d.name,
        level: d.level,
        powers: d.powers,
      });
    }
    if (input.predatorDiscipline) {
      const key = input.predatorDiscipline.toLowerCase();
      const existing = effectiveMap.get(key);
      if (existing) {
        effectiveMap.set(key, {
          ...existing,
          level: Math.min(5, existing.level + 1),
        });
      } else {
        effectiveMap.set(key, {
          name: input.predatorDiscipline,
          level: 1,
          powers: [],
        });
      }
    }

    for (const entry of effectiveMap.values()) {
      if (entry.level <= 0) continue;
      const hasPredatorSlot = entry.name.toLowerCase() === input.predatorDiscipline?.toLowerCase() &&
        (activeBaseDiscs.find(d => d.name === entry.name)?.level ?? 0) < 5;
      if (entry.powers.length !== entry.level) {
        addStepError(
          stepErrors,
          errors,
          hasPredatorSlot && entry.powers.length >= entry.level - 1 ? "predador" : "cla",
          `${entry.name} (${entry.level}●) deve ter exatamente ${entry.level} poder(es) selecionado(s) (atual: ${entry.powers.length}).`
        );
      }
      for (const [index, pow] of entry.powers.entries()) {
        if (pow.level > entry.level) {
          addStepError(
            stepErrors,
            errors,
            hasPredatorSlot && index === entry.level - 1 ? "predador" : "cla",
            `Poder "${pow.name}" (Nív. ${pow.level}) excede o nível de ${entry.name} (${entry.level}●).`
          );
        }
      }
    }
  }

  // Vantagens & Defeitos + Pilares
  const sheets = new Set(input.advantages.filter(a => a.type === "loresheet").map(a => a.name));
  if (sheets.size > 1) addStepError(stepErrors, errors, "vantagens", "Escolha benefícios de uma única loresheet.");
  for (const name of sheets) {
    if (loreClans[name] && loreClans[name] !== input.clan) {
      addStepError(stepErrors, errors, "vantagens", name + " requer o clã " + loreClans[name] + ".");
    }
  }
  if (input.pactSealed === false) {
    addStepError(stepErrors, errors, "vantagens", "Firme o pacto com a seita escolhida.");
  }
  let advDots = (input.politicalStatus ?? 1) - 1;
  let flawDots = 0;
  for (const adv of input.advantages) {
    if (adv.type === "flaw") flawDots += adv.dots;
    else advDots += adv.dots;
  }

  if (isThinBlood) {
    const merits = new Set(input.thinBloodTraits?.merit).size;
    const flaws = new Set(input.thinBloodTraits?.flaw).size;
    if (merits < 1 || merits > 3 || merits !== flaws) {
      addStepError(stepErrors, errors, "vantagens", "Escolha de um a três méritos de Sangue-Ralo e igual número de defeitos de Sangue-Ralo.");
    }
  }
  if (advDots !== (input.ancilla ? 9 : 7)) {
    addStepError(
      stepErrors,
      errors,
      "vantagens",
      `Vantagens/Antecedentes devem somar exatamente ${input.ancilla ? 9 : 7}● (atual: ${advDots}●).`
    );
  }
  if (flawDots !== (input.ancilla ? 4 : 2)) {
    addStepError(
      stepErrors,
      errors,
      "vantagens",
      `Defeitos devem somar exatamente ${input.ancilla ? 4 : 2}● na criação (atual: ${flawDots}●).`
    );
  }

  const validTouchstones = input.touchstones.filter((t) => t.name.trim().length > 0);
  if (!input.touchstones[0]?.name.trim() || input.touchstones.some(t=>(t.name.trim() || t.conviction.trim()) && (!t.name.trim() || !t.conviction.trim()))) {
    addStepError(stepErrors,errors,"humanidade","Preencha o primeiro pilar e associe cada mortal a uma convicção.");
  }
  if (validTouchstones.length < 1 || validTouchstones.length > 3) {
    addStepError(
      stepErrors,
      errors,
      "humanidade",
      `Informe entre 1 e 3 Pilares & Convicções (atual: ${validTouchstones.length}).`
    );
  }

  return {
    errors,
    stepErrors,
    isValid: errors.length === 0,
    isThinBlood,
    advDots,
    flawDots,
    requiredFreeSpecialties,
    minTotalSpecialties,
  };
}

// ============================================================================
// VAMPIRO: A MÁSCARA V20
// ============================================================================

export function swapV20Priority<T extends Record<string, 0 | 1 | 2>>(
  current: T,
  key: keyof T,
  nextVal: 0 | 1 | 2
): T {
  const prevVal = current[key];
  if (prevVal === nextVal) return current;
  const copy = { ...current };
  for (const k of Object.keys(copy) as Array<keyof T>) {
    if (k !== key && copy[k] === nextVal) {
      copy[k] = prevVal;
    }
  }
  copy[key] = nextVal as T[keyof T];
  return copy;
}

function isPermutation012(values: number[]): boolean {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length === 3 && sorted[0] === 0 && sorted[1] === 1 && sorted[2] === 2;
}

export interface ValidateV20CreationInput {
  clan: string;
  clanDisciplines: string[];
  attrPrio: { physical: 0 | 1 | 2; social: 0 | 1 | 2; mental: 0 | 1 | 2 };
  attributes: Record<V20AttributeKey, number>;
  abPrio: { talents: 0 | 1 | 2; skills: 0 | 1 | 2; knowledges: 0 | 1 | 2 };
  abilities: Record<string, number>;
  disciplines: Discipline[];
  virtues: { conscience: number; selfControl: number; courage: number };
  backgrounds: V20NamedTrait[];
  merits: V20NamedTrait[];
  flaws: V20NamedTrait[];
}

export interface V20ValidationResult extends WizardValidationResult {
  disciplinesTotal: number;
  virtuesSpent: number;
  backgroundsTotal: number;
  meritsTotal: number;
  flawsTotal: number;
  maxMeritsAllowed: number;
}

export function validateV20Creation(input: ValidateV20CreationInput): V20ValidationResult {
  const errors: string[] = [];
  const stepErrors: Record<string, string[]> = {};
  const isNosferatu = input.clan === "Nosferatu";

  // Atributos
  if (!isPermutation012([input.attrPrio.physical, input.attrPrio.social, input.attrPrio.mental])) {
    addStepError(
      stepErrors,
      errors,
      "atributos",
      "As prioridades de Atributos (Primário/Secundário/Terciário) não podem se repetir."
    );
  }
  if (isNosferatu && input.attributes.appearance !== 0) {
    addStepError(stepErrors, errors, "atributos", "Nosferatu possuem Aparência 0.");
  }
  const sumAttrCat = (cat: "physical" | "social" | "mental") =>
    V20_ATTRIBUTES.filter((a) => a.category === cat).reduce((acc, a) => {
      if (isNosferatu && a.key === "appearance") return acc;
      return acc + Math.max(0, (input.attributes[a.key] ?? 1) - 1);
    }, 0);
  const attrVal = validateV20Priorities(
    { a: sumAttrCat("physical"), b: sumAttrCat("social"), c: sumAttrCat("mental") },
    { a: input.attrPrio.physical, b: input.attrPrio.social, c: input.attrPrio.mental },
    [7, 5, 3]
  );
  if (!attrVal.isComplete) {
    addStepError(
      stepErrors,
      errors,
      "atributos",
      `Atributos V20 (7/5/3): restantes Fís ${attrVal.remaining.a}, Soc ${attrVal.remaining.b}, Men ${attrVal.remaining.c}.`
    );
  }

  // Habilidades
  if (!isPermutation012([input.abPrio.talents, input.abPrio.skills, input.abPrio.knowledges])) {
    addStepError(
      stepErrors,
      errors,
      "habilidades",
      "As prioridades de Habilidades (13/9/5) não podem se repetir."
    );
  }
  for (const ab of V20_ABILITIES) {
    if ((input.abilities[ab.key] ?? 0) > 3) {
      addStepError(
        stepErrors,
        errors,
        "habilidades",
        `Habilidade "${ab.label}" não pode exceder 3● na criação (antes de Pontos de Bônus).`
      );
    }
  }
  const sumAbCat = (cat: "talents" | "skills" | "knowledges") =>
    V20_ABILITIES.filter((ab) => ab.category === cat).reduce(
      (acc, ab) => acc + (input.abilities[ab.key] ?? 0),
      0
    );
  const abVal = validateV20Priorities(
    { a: sumAbCat("talents"), b: sumAbCat("skills"), c: sumAbCat("knowledges") },
    { a: input.abPrio.talents, b: input.abPrio.skills, c: input.abPrio.knowledges },
    [13, 9, 5]
  );
  if (!abVal.isComplete) {
    addStepError(
      stepErrors,
      errors,
      "habilidades",
      `Habilidades V20 (13/9/5): restantes Tal ${abVal.remaining.a}, Per ${abVal.remaining.b}, Con ${abVal.remaining.c}.`
    );
  }

  // Disciplinas & Virtudes
  const activeDiscs = input.disciplines.filter((d) => d.level > 0);
  const disciplinesTotal = activeDiscs.reduce((sum, d) => sum + d.level, 0);
  if (disciplinesTotal !== 3) {
    addStepError(
      stepErrors,
      errors,
      "disciplinas",
      `Disciplinas V20 devem somar exatamente 3● (atual: ${disciplinesTotal}●).`
    );
  }
  const isFreeClan = input.clan === "Caitiff" || input.clanDisciplines.includes("Livre");
  if (!isFreeClan) {
    const allowedLower = input.clanDisciplines.map((d) => d.toLowerCase());
    for (const d of activeDiscs) {
      if (!allowedLower.includes(d.name.toLowerCase())) {
        addStepError(
          stepErrors,
          errors,
          "disciplinas",
          `Disciplina "${d.name}" não pertence ao clã ${input.clan}.`
        );
      }
    }
  }

  const virtuesSpent =
    Math.max(0, input.virtues.conscience - 1) +
    Math.max(0, input.virtues.selfControl - 1) +
    Math.max(0, input.virtues.courage - 1);
  if (virtuesSpent !== 7) {
    addStepError(
      stepErrors,
      errors,
      "disciplinas",
      `Virtudes V20 devem distribuir exatamente 7 pontos além da base 1 (atual: ${virtuesSpent}/7).`
    );
  }

  // Antecedentes, Qualidades & Defeitos
  const backgroundsTotal = input.backgrounds.reduce((sum, b) => sum + b.rating, 0);
  if (backgroundsTotal !== 5) {
    addStepError(
      stepErrors,
      errors,
      "vantagens",
      `Antecedentes V20 devem somar exatamente 5● (atual: ${backgroundsTotal}●).`
    );
  }
  const flawsTotal = input.flaws.reduce((sum, f) => sum + f.rating, 0);
  if (flawsTotal > 7) {
    addStepError(
      stepErrors,
      errors,
      "vantagens",
      `Defeitos V20 podem somar no máximo 7 pontos (atual: ${flawsTotal}).`
    );
  }
  const meritsTotal = input.merits.reduce((sum, m) => sum + m.rating, 0);
  const maxMeritsAllowed = 15 + Math.min(7, flawsTotal);
  if (meritsTotal > maxMeritsAllowed) {
    addStepError(
      stepErrors,
      errors,
      "vantagens",
      `Qualidades (${meritsTotal} pts) excedem o orçamento de Pontos de Bônus (${maxMeritsAllowed} pts = 15 + ${Math.min(7, flawsTotal)} de Defeitos).`
    );
  }

  return {
    errors,
    stepErrors,
    isValid: errors.length === 0,
    disciplinesTotal,
    virtuesSpent,
    backgroundsTotal,
    meritsTotal,
    flawsTotal,
    maxMeritsAllowed,
  };
}

// ============================================================================
// ORDEM PARANORMAL RPG
// ============================================================================

export const ORDEM_VALID_NEX = [
  0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 99,
] as const;

export function getOrdemAttrRules(
  classe: OrdemClass,
  nex: number
): { budget: number; maxAttr: number } {
  if (classe === "Sobrevivente" || nex === 0) {
    return { budget: 3, maxAttr: 3 };
  }
  const bonus = [20, 50, 80, 95].filter((t) => nex >= t).length;
  return {
    budget: 4 + bonus,
    maxAttr: nex >= 20 ? 5 : 3,
  };
}

export function getOrdemSkillRules(
  classe: OrdemClass,
  intAttr: number
): {
  mandatoryFixed: OrdemSkillName[];
  mandatoryGroups: [OrdemSkillName, OrdemSkillName][];
  totalNonOriginTarget: number;
} {
  const intBonus = Math.max(0, intAttr);
  if (classe === "Ocultista") {
    return {
      mandatoryFixed: ["Ocultismo", "Vontade"],
      mandatoryGroups: [],
      totalNonOriginTarget: 5 + intBonus,
    };
  }
  if (classe === "Combatente") {
    return {
      mandatoryFixed: [],
      mandatoryGroups: [
        ["Luta", "Pontaria"],
        ["Fortitude", "Reflexos"],
      ],
      totalNonOriginTarget: 3 + intBonus,
    };
  }
  if (classe === "Especialista") {
    return {
      mandatoryFixed: [],
      mandatoryGroups: [],
      totalNonOriginTarget: 7 + intBonus,
    };
  }
  return {
    mandatoryFixed: [],
    mandatoryGroups: [],
    totalNonOriginTarget: 1 + intBonus,
  };
}

export function getOrdemRitualAllowance(
  classe: OrdemClass,
  nex: number
): { min: number; max: number } {
  if (classe !== "Ocultista" || nex < 5) {
    return { min: 0, max: 0 };
  }
  const max = 3 + Math.max(0, Math.floor(nex / 5) - 1);
  return { min: Math.min(3, max), max };
}

export interface ValidateOrdemCreationInput {
  nex: number;
  classe: OrdemClass;
  trilha: string;
  attributes: Record<OrdemAttributeKey, number>;
  originSkills: OrdemSkillName[];
  selectedSkills: OrdemSkillName[];
  selectedRituals: OrdemRitual[];
}

export interface OrdemValidationResult extends WizardValidationResult {
  attrBudget: number;
  attrSpent: number;
  attrRemaining: number;
  maxAttr: number;
  zeroedCount: number;
  skillTarget: number;
  nonOriginTrainedCount: number;
  ritualAllowance: { min: number; max: number };
}

export function validateOrdemCreation(
  input: ValidateOrdemCreationInput
): OrdemValidationResult {
  const errors: string[] = [];
  const stepErrors: Record<string, string[]> = {};

  const isValidNex = (ORDEM_VALID_NEX as readonly number[]).includes(input.nex);
  if (!isValidNex) {
    addStepError(
      stepErrors,
      errors,
      "dossie",
      `NEX inválido (${input.nex}%). Use múltiplos de 5% (0% a 95% ou 99%).`
    );
  }
  if (input.classe === "Sobrevivente" && input.nex !== 0) {
    addStepError(stepErrors, errors, "dossie", "Sobrevivente deve iniciar com NEX 0%.");
  }
  if (input.classe !== "Sobrevivente" && input.nex < 5) {
    addStepError(
      stepErrors,
      errors,
      "dossie",
      `Classe ${input.classe} exige NEX mínimo de 5% (ou selecione Sobrevivente para NEX 0%).`
    );
  }

  // Classe & Trilha
  if (input.nex < 10 && input.trilha.trim().length > 0) {
    addStepError(
      stepErrors,
      errors,
      "classe",
      "Trilha só é desbloqueada a partir de NEX 10%."
    );
  }

  // Atributos
  const { budget: attrBudget, maxAttr } = getOrdemAttrRules(input.classe, input.nex);
  const attrSpent = ORDEM_ATTRIBUTES.reduce(
    (sum, a) => sum + ((input.attributes[a.key] ?? 1) - 1),
    0
  );
  const attrRemaining = attrBudget - attrSpent;
  const zeroedCount = ORDEM_ATTRIBUTES.filter((a) => input.attributes[a.key] === 0).length;

  if (attrRemaining !== 0) {
    addStepError(
      stepErrors,
      errors,
      "atributos",
      attrRemaining > 0
        ? `Atributos: faltam ${attrRemaining} pt(s) para distribuir (orçamento: ${attrBudget}).`
        : `Atributos: excedeu ${Math.abs(attrRemaining)} pt(s) do orçamento (${attrBudget}).`
    );
  }
  if (zeroedCount > 1) {
    addStepError(
      stepErrors,
      errors,
      "atributos",
      "Regra padrão permite zerar no máximo 1 atributo para ganhar +1 ponto."
    );
  }
  for (const a of ORDEM_ATTRIBUTES) {
    const val = input.attributes[a.key] ?? 1;
    if (val < 0 || val > maxAttr) {
      addStepError(
        stepErrors,
        errors,
        "atributos",
        `${a.label} (${val}) excede o teto de ${maxAttr} para NEX ${input.nex}%.`
      );
    }
  }

  // Perícias & Rituais
  const skillRules = getOrdemSkillRules(input.classe, input.attributes.int);
  const skillSet = new Set(input.selectedSkills);
  for (const origSk of input.originSkills) {
    if (!skillSet.has(origSk)) {
      addStepError(
        stepErrors,
        errors,
        "treinamento",
        `Perícia da Origem "${origSk}" deve estar marcada.`
      );
    }
  }
  for (const reqSk of skillRules.mandatoryFixed) {
    if (!skillSet.has(reqSk)) {
      addStepError(
        stepErrors,
        errors,
        "treinamento",
        `${input.classe} exige treinamento em ${reqSk}.`
      );
    }
  }
  for (const group of skillRules.mandatoryGroups) {
    if (!group.some((sk) => skillSet.has(sk))) {
      addStepError(
        stepErrors,
        errors,
        "treinamento",
        `${input.classe} exige escolher ao menos uma entre: ${group.join(" ou ")}.`
      );
    }
  }

  const nonOriginTrainedCount = input.selectedSkills.filter(
    (sk) => !input.originSkills.includes(sk)
  ).length;
  if (nonOriginTrainedCount !== skillRules.totalNonOriginTarget) {
    addStepError(
      stepErrors,
      errors,
      "treinamento",
      nonOriginTrainedCount < skillRules.totalNonOriginTarget
        ? `Perícias: faltam ${skillRules.totalNonOriginTarget - nonOriginTrainedCount} perícia(s) da Classe + INT.`
        : `Perícias: excedeu ${nonOriginTrainedCount - skillRules.totalNonOriginTarget} perícia(s) além de Classe + INT.`
    );
  }

  const ritualAllowance = getOrdemRitualAllowance(input.classe, input.nex);
  if (input.selectedRituals.length < ritualAllowance.min) {
    addStepError(
      stepErrors,
      errors,
      "treinamento",
      `Ocultista inicia com ao menos ${ritualAllowance.min} rituais de 1º círculo (atual: ${input.selectedRituals.length}).`
    );
  }
  if (input.selectedRituals.length > ritualAllowance.max) {
    addStepError(
      stepErrors,
      errors,
      "treinamento",
      ritualAllowance.max === 0
        ? `Classe ${input.classe} não inicia com rituais sem poder paranormal específico.`
        : `Rituais selecionados (${input.selectedRituals.length}) excedem o limite para NEX ${input.nex}% (${ritualAllowance.max}).`
    );
  }

  return {
    errors,
    stepErrors,
    isValid: errors.length === 0,
    attrBudget,
    attrSpent,
    attrRemaining,
    maxAttr,
    zeroedCount,
    skillTarget: skillRules.totalNonOriginTarget,
    nonOriginTrainedCount,
    ritualAllowance,
  };
}

// ============================================================================
// ASSIMILAÇÃO RPG
// ============================================================================

export const ASSIMILACAO_INSTINCT_BUDGET = 3;
export const ASSIMILACAO_INSTINCT_MAX_CREATION = 3;
export const ASSIMILACAO_APTITUDE_BUDGET = 7;
export const ASSIMILACAO_APTITUDE_MAX_CREATION = 2;
export const ASSIMILACAO_STARTING_XP = 7;

export interface ValidateAssimilacaoCreationInput {
  instincts: Record<AssimilacaoInstinctKey, number>;
  knowledges: Record<AssimilacaoKnowledgeKey, number>;
  practices: Record<AssimilacaoPracticeKey, number>;
  selectedTraits: AssimilacaoTraitItem[];
  determinationLevel: number;
  hasAdvancedStage: boolean;
}

export interface AssimilacaoValidationResult extends WizardValidationResult {
  instinctSpent: number;
  aptitudeSpent: number;
  traitsCostTotal: number;
  xpRemaining: number;
  expectedDetermination: number;
}

export function validateAssimilacaoCreation(
  input: ValidateAssimilacaoCreationInput
): AssimilacaoValidationResult {
  const errors: string[] = [];
  const stepErrors: Record<string, string[]> = {};

  // Instintos
  const instinctSpent = ASSIMILACAO_INSTINCTS.reduce(
    (sum, i) => sum + ((input.instincts[i.key] ?? 1) - 1),
    0
  );
  if (instinctSpent !== ASSIMILACAO_INSTINCT_BUDGET) {
    addStepError(
      stepErrors,
      errors,
      "instintos",
      instinctSpent < ASSIMILACAO_INSTINCT_BUDGET
        ? `Instintos: faltam ${ASSIMILACAO_INSTINCT_BUDGET - instinctSpent} pt(s) (regra inicial: +3 sobre a base 1).`
        : `Instintos: excedeu ${instinctSpent - ASSIMILACAO_INSTINCT_BUDGET} pt(s) (regra inicial: +3 sobre a base 1).`
    );
  }
  for (const inst of ASSIMILACAO_INSTINCTS) {
    const val = input.instincts[inst.key] ?? 1;
    if (val < 1 || val > ASSIMILACAO_INSTINCT_MAX_CREATION) {
      addStepError(
        stepErrors,
        errors,
        "instintos",
        `${inst.label} (${val}■) deve ficar entre 1■ e ${ASSIMILACAO_INSTINCT_MAX_CREATION}■ na criação.`
      );
    }
  }

  // Conhecimentos & Práticas
  const knowledgeSpent = ASSIMILACAO_KNOWLEDGES.reduce(
    (sum, k) => sum + (input.knowledges[k.key] ?? 0),
    0
  );
  const practiceSpent = ASSIMILACAO_PRACTICES.reduce(
    (sum, p) => sum + (input.practices[p.key] ?? 0),
    0
  );
  const aptitudeSpent = knowledgeSpent + practiceSpent;
  if (aptitudeSpent !== ASSIMILACAO_APTITUDE_BUDGET) {
    addStepError(
      stepErrors,
      errors,
      "aptidoes",
      aptitudeSpent < ASSIMILACAO_APTITUDE_BUDGET
        ? `Conhecimentos & Práticas: faltam ${ASSIMILACAO_APTITUDE_BUDGET - aptitudeSpent} pt(s) dos ${ASSIMILACAO_APTITUDE_BUDGET} iniciais.`
        : `Conhecimentos & Práticas: excedeu ${aptitudeSpent - ASSIMILACAO_APTITUDE_BUDGET} pt(s) dos ${ASSIMILACAO_APTITUDE_BUDGET} iniciais.`
    );
  }
  for (const k of ASSIMILACAO_KNOWLEDGES) {
    const val = input.knowledges[k.key] ?? 0;
    if (val > ASSIMILACAO_APTITUDE_MAX_CREATION) {
      addStepError(
        stepErrors,
        errors,
        "aptidoes",
        `${k.label} (${val}◆) excede o máximo inicial de ${ASSIMILACAO_APTITUDE_MAX_CREATION}◆.`
      );
    }
  }
  for (const p of ASSIMILACAO_PRACTICES) {
    const val = input.practices[p.key] ?? 0;
    if (val > ASSIMILACAO_APTITUDE_MAX_CREATION) {
      addStepError(
        stepErrors,
        errors,
        "aptidoes",
        `${p.label} (${val}◆) excede o máximo inicial de ${ASSIMILACAO_APTITUDE_MAX_CREATION}◆.`
      );
    }
  }

  // Características (XP)
  const traitsCostTotal = input.selectedTraits.reduce((sum, t) => sum + Math.max(0, t.cost || 0), 0);
  const xpRemaining = ASSIMILACAO_STARTING_XP - traitsCostTotal;
  if (traitsCostTotal > ASSIMILACAO_STARTING_XP) {
    addStepError(
      stepErrors,
      errors,
      "propositos",
      `Características somam ${traitsCostTotal} XP, acima do orçamento inicial de ${ASSIMILACAO_STARTING_XP} XP.`
    );
  }

  // Cabo de Guerra
  const expectedDetermination = input.hasAdvancedStage ? 8 : 9;
  if (input.determinationLevel !== expectedDetermination) {
    addStepError(
      stepErrors,
      errors,
      "revisao",
      `Cabo de Guerra inicial deve ser Determinação ${expectedDetermination} / Assimilação ${10 - expectedDetermination}.`
    );
  }

  return {
    errors,
    stepErrors,
    isValid: errors.length === 0,
    instinctSpent,
    aptitudeSpent,
    traitsCostTotal,
    xpRemaining,
    expectedDetermination,
  };
}

// ============================================================================
// SISTEMA GENÉRICO
// ============================================================================

export function validateGenericCreation(input: {
  data: GenericSystemData;
}): WizardValidationResult {
  const errors: string[] = [];
  const stepErrors: Record<string, string[]> = {};

  if (input.data.resources.length === 0) {
    addStepError(
      stepErrors,
      errors,
      "barras",
      "Adicione ao menos 1 barra de recurso (ex.: Vida)."
    );
  }

  for (const r of input.data.resources) {
    if (!r.label.trim()) {
      addStepError(stepErrors, errors, "barras", "Todas as barras de recurso precisam de nome.");
      break;
    }
    if (r.max < 1) {
      addStepError(
        stepErrors,
        errors,
        "barras",
        `Barra "${r.label}" deve ter máximo >= 1.`
      );
    }
    if (r.current < 0 || r.current > r.max) {
      addStepError(
        stepErrors,
        errors,
        "barras",
        `Barra "${r.label}" deve ter valor atual entre 0 e ${r.max}.`
      );
    }
  }

  for (const a of input.data.attributes) {
    if (!a.label.trim()) {
      addStepError(stepErrors, errors, "barras", "Todos os atributos precisam de nome.");
      break;
    }
  }

  return {
    errors,
    stepErrors,
    isValid: errors.length === 0,
  };
}
