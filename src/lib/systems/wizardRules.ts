import { meetsAssimilacaoTraitRequirement } from "./assimilacaoRequirements";
export { meetsAssimilacaoTraitRequirement };
import { loreClans, purchaseTotals } from "../v5/domainPurchases";
import {
  V5_FREE_SPECIALTY_SKILLS,
  V5_THIN_BLOOD_ALCHEMIST,
  V5_DISCIPLINE_AFFINITY,
  getV5PowersByDiscipline,
  getV5PowerRequirementIssues,
  validateV5AttributeSpread,
  validateV5SkillSpread,
  type V5SkillSpreadId,
} from "@/lib/compendium/vtm-v5";
import { ASSIMILACAO_TRAITS_CATALOG } from "@/lib/compendium/assimilacao";
import { validateV20Priorities } from "@/lib/compendium/vtm-v20";
import {
  ASSIMILACAO_EQUIPMENT_PACKAGES,
  ASSIMILACAO_GENERATIONS,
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
  calcOrdemMaxLoad,
  calcOrdemUsedLoad,
  getOrdemCategoryLimits,
  getOrdemExposureSteps,
  ORDEM_ATTRIBUTES,
  ORDEM_RITUAL_CIRCLE_NEX,
  type OrdemAttributeKey,
  type OrdemClass,
  type OrdemInventoryItem,
  type OrdemRitual,
  type OrdemSkillName,
} from "@/lib/systems/ordem";
import {
  V20_ABILITIES,
  V20_ATTRIBUTES,
  type V20AttributeKey,
  type V20NamedTrait,
} from "@/lib/systems/v20";
import { calcDerivedHealthMax, calcDerivedWillpowerMax } from "@/lib/v5/rules";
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

export function suggestSpread<K extends string>(traits: readonly { key: K }[], targets: Record<1 | 2 | 3 | 4, number>, values: Record<K, number>) {
  const ratings = ([4, 3, 2, 1] as const).flatMap(level => Array<number>(targets[level]).fill(level));
  const sorted = [...traits].sort((a, b) => values[b.key] - values[a.key]);
  return Object.fromEntries(sorted.map((trait, index) => [trait.key, ratings[index] ?? 0])) as Record<K, number>;
}

export function v5AllocationPreview({ stamina, composure, resolve }: Pick<AttributesMap, "stamina" | "composure" | "resolve">) {
  return {
    health: calcDerivedHealthMax(stamina),
    // The sheet minimum applies only after creation.
    willpower: composure || resolve ? calcDerivedWillpowerMax(composure, resolve) : 0,
  };
}

export function normalizeSpecKey(skill: SkillKey, label: string) {
  return skill + ":" + label.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase().replace(/\s+/g, " ");
}

type SpecialtyChoice = Pick<Specialty, "skill" | "label">;

export function resolveV5PredatorSpecialty(skills: SkillsMap, choice?: SpecialtyChoice) {
  if (!choice) return undefined;
  if (skills[choice.skill] === 0 || skills[choice.skill] === undefined) {
    return { kind: "dot" as const, skill: choice.skill };
  }
  return { kind: "specialty" as const, skill: choice.skill, label: choice.label };
}

export function matchesV5PredatorSpecialty(personal: SpecialtyChoice, predator: SpecialtyChoice) {
  const normalized = (label: string) => normalizeSpecKey(personal.skill, label);
  if (personal.skill !== predator.skill) return false;
  const shortLabel = predator.label.trim().match(/\((.+)\)$/)?.[1] ?? predator.label;
  return [predator.label, shortLabel].some(label => normalized(personal.label) === normalized(label));
}

export interface ValidateV5CreationInput {
  clan: string;
  clanDisciplines: string[];
  generation: number;
  bloodPotency: number;
  attributes: AttributesMap;
  skillSpread: V5SkillSpreadId;
  skills: SkillsMap;
  specialties: Specialty[];
  predatorSpecialty?: SpecialtyChoice;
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

  const distinctSpecialties = new Set<string>();
  const specialtyCounts = new Map<SkillKey, number>();
  for (const spec of input.specialties) {
    const key = normalizeSpecKey(spec.skill, spec.label);
    if (distinctSpecialties.has(key)) {
      addStepError(stepErrors, errors, "pericias", `A especialidade "${spec.label}" está repetida.`);
    }
    if (spec.label.trim() && !distinctSpecialties.has(key)) {
      specialtyCounts.set(spec.skill, (specialtyCounts.get(spec.skill) ?? 0) + 1);
    }
    distinctSpecialties.add(key);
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

  const predatorBenefit = resolveV5PredatorSpecialty(input.skills, isThinBlood ? undefined : input.predatorSpecialty);
  if (predatorBenefit?.kind === "specialty") {
    if (input.specialties.some(spec => matchesV5PredatorSpecialty(spec, predatorBenefit))) {
      addStepError(stepErrors, errors, "pericias", "Você já possui essa especialização (garantida pelo Predador).");
    } else {
      specialtyCounts.set(predatorBenefit.skill, (specialtyCounts.get(predatorBenefit.skill) ?? 0) + 1);
    }
  }
  for (const [skill, count] of specialtyCounts) {
    const dots = input.skills[skill] ?? 0;
    if (skill !== "craft" && dots > 0 && count > dots) {
      const label = SKILLS.find(s => s.key === skill)?.label ?? skill;
      addStepError(stepErrors, errors, "pericias", `${label} permite até ${dots} ${dots === 1 ? "especialidade" : "especialidades"}, incluindo a do Predador.`);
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
  if (validSpecsCount !== minTotalSpecialties) {
    addStepError(
      stepErrors,
      errors,
      "pericias",
      `Especialidades: informe exatamente ${minTotalSpecialties} (1 livre + ${requiredFreeSpecialties.length} de perícias gratuitas).`
    );
  }

  // Disciplinas
  const hasMerit = (name: string) => input.advantages.some((advantage) =>
    advantage.type === "merit" && advantage.dots === 1 && advantage.name.split(" (*")[0] === name
  );
  const alchemyMerit = hasMerit(V5_THIN_BLOOD_ALCHEMIST) || input.thinBloodTraits?.merit.includes("Alquimista de Sangue-Ralo");
  const affinityMerit = hasMerit(V5_DISCIPLINE_AFFINITY) || input.thinBloodTraits?.merit.includes("Afinidade com Disciplina");
  if (isThinBlood) {
    const active = input.disciplines.filter((discipline) => discipline.level > 0);
    const alchemy = active.filter((discipline) => discipline.name === "Alquimia Sangue-Ralo");
    const affinity = active.filter((discipline) => discipline.name !== "Alquimia Sangue-Ralo");
    for (const [disciplines, meritSelected, meritName] of [
      [alchemy, alchemyMerit, V5_THIN_BLOOD_ALCHEMIST],
      [affinity, affinityMerit, V5_DISCIPLINE_AFFINITY],
    ] as const) {
      if (meritSelected && disciplines.length === 0) {
        addStepError(stepErrors, errors, "cla", `Escolha a Disciplina de ${meritName} e um poder de nível 1.`);
      }
      if (!meritSelected && disciplines.length > 0) {
        addStepError(stepErrors, errors, "vantagens", `A Disciplina inicial exige a Qualidade ${meritName}.`);
      }
      if (disciplines.length > 1 || disciplines.some((discipline) =>
        discipline.level !== 1 || discipline.powers.length !== 1 || discipline.powers[0]?.level !== 1
      )) {
        addStepError(stepErrors, errors, "cla", `${meritName} concede 1 Disciplina com 1 ponto e 1 poder ou fórmula de nível 1.`);
      }
    }
    for (const discipline of active) {
      const catalog = getV5PowersByDiscipline(discipline.name);
      for (const power of discipline.powers) {
        const known = catalog.find((entry) => entry.name === power.name);
        if (!known) continue;
        for (const issue of getV5PowerRequirementIssues(known, active)) {
          addStepError(stepErrors, errors, "cla", `${power.name}: ${issue}.`);
        }
      }
    }
  } else {
    if (alchemyMerit || affinityMerit) {
      addStepError(stepErrors, errors, "vantagens", "Alquimista Sangue-Ralo e Afinidade por Disciplina são Qualidades de Sangue-Ralo.");
    }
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

    const effectiveDisciplines = [...effectiveMap.values()];
    for (const entry of effectiveDisciplines) {
      if (entry.level <= 0) continue;
      const hasPredatorSlot = entry.name.toLowerCase() === input.predatorDiscipline?.toLowerCase() &&
        (activeBaseDiscs.find(d => d.name === entry.name)?.level ?? 0) < 5;
      if (entry.name === "Alquimia Sangue-Ralo") {
        addStepError(stepErrors, errors, "cla", "Alquimia Sangue-Ralo é exclusiva de Sangues-Ralos.");
      }
      if (entry.powers.length !== entry.level) {
        addStepError(
          stepErrors,
          errors,
          hasPredatorSlot && entry.powers.length >= entry.level - 1 ? "predador" : "cla",
          `${entry.name} (${entry.level}●) deve ter exatamente ${entry.level} poder(es) selecionado(s) (atual: ${entry.powers.length}).`
        );
      }
      const sortedPowers = [...entry.powers].sort((first, second) => first.level - second.level);
      const catalog = getV5PowersByDiscipline(entry.name);
      for (const [index, power] of sortedPowers.entries()) {
        if (power.level > index + 1) {
          addStepError(
            stepErrors,
            errors,
            hasPredatorSlot && power === entry.powers[entry.level - 1] ? "predador" : "cla",
            `O ${index + 1}º poder de ${entry.name} deve ter nível ${index + 1} ou inferior. ${power.name} é de nível ${power.level}.`
          );
        }
        const known = catalog.find((candidate) =>
          candidate.name === power.name || candidate.aliases?.includes(power.name)
        );
        if (!known) continue;
        for (const issue of getV5PowerRequirementIssues(known, effectiveDisciplines)) {
          addStepError(stepErrors, errors, hasPredatorSlot && power === entry.powers[entry.level - 1] ? "predador" : "cla", `${power.name}: ${issue}.`);
        }
      }
    }
  }

  // Vantagens & Defeitos + Pilares
  const sheets = new Set(input.advantages.filter(a => a.type === "loresheet").map(a => a.name));
  if (sheets.size > 1) addStepError(stepErrors, errors, "teia", "Escolha benefícios de uma única loresheet.");
  for (const name of sheets) {
    if (loreClans[name] && loreClans[name] !== input.clan) {
      addStepError(stepErrors, errors, "teia", name + " requer o clã " + loreClans[name] + ".");
    }
  }
  if (input.pactSealed === false) {
    addStepError(stepErrors, errors, "vantagens", "Firme o pacto com a seita escolhida.");
  }
  const { advDots, flawDots } = purchaseTotals(input.advantages, input.politicalStatus);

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
      "teia",
      `Vantagens/Antecedentes devem somar exatamente ${input.ancilla ? 9 : 7}● (atual: ${advDots}●).`
    );
  }
  if (flawDots !== (input.ancilla ? 4 : 2)) {
    addStepError(
      stepErrors,
      errors,
      "teia",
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
  bonusAttributes?: Partial<Record<V20AttributeKey, number>>;
  bonusAbilities?: Partial<Record<string, number>>;
  bonusHumanity?: number;
  bonusWillpower?: number;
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
  freebieTraitCost: number;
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
  let freebieTraitCost = 0;
  for (const { key, label } of V20_ATTRIBUTES) {
    const base = input.attributes[key] ?? 1;
    const bonus = input.bonusAttributes?.[key] ?? 0;
    const locked = isNosferatu && key === "appearance";
    if ((!locked && (!Number.isInteger(base) || base < 1 || base > 5)) ||
        (!Number.isInteger(bonus) || bonus < 0 || base + bonus > 5 || (locked && bonus !== 0))) {
      addStepError(stepErrors, errors, "atributos", `${label} deve respeitar os limites da criação V20.`);
    } else {
      freebieTraitCost += bonus * 5;
    }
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
  for (const { key, label } of V20_ABILITIES) {
    const base = input.abilities[key] ?? 0;
    const bonus = input.bonusAbilities?.[key] ?? 0;
    if (!Number.isInteger(base) || base < 0 || base > 3) {
      addStepError(stepErrors, errors, "habilidades", `Habilidade "${label}" deve ficar entre 0 e 3● antes dos Pontos de Bônus.`);
    }
    if (!Number.isInteger(bonus) || bonus < 0 || base + bonus > 5) {
      addStepError(stepErrors, errors, "habilidades", `Habilidade "${label}" pode chegar a 5● com Pontos de Bônus.`);
    } else {
      freebieTraitCost += bonus * 2;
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
      "cla",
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
          "cla",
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
      "cla",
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
  for (const { label, bonus, base, cost } of [
    { label: "Humanidade", bonus: input.bonusHumanity ?? 0, base: input.virtues.conscience + input.virtues.selfControl, cost: 2 },
    { label: "Força de Vontade", bonus: input.bonusWillpower ?? 0, base: input.virtues.courage, cost: 1 },
  ]) {
    if (!Number.isInteger(bonus) || bonus < 0 || base + bonus > 10) {
      addStepError(stepErrors, errors, "vantagens", `O bônus de ${label} deve respeitar o máximo de 10 pontos.`);
    } else {
      freebieTraitCost += bonus * cost;
    }
  }
  const maxMeritsAllowed = 15 + Math.min(7, flawsTotal);
  if (meritsTotal + freebieTraitCost > maxMeritsAllowed) {
    addStepError(
      stepErrors,
      errors,
      "vantagens",
      `A compra de pontos e Qualidades soma ${meritsTotal + freebieTraitCost} Pontos de Bônus. Disponíveis: ${maxMeritsAllowed}.`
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
    freebieTraitCost,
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
    maxAttr: Math.min(5, 3 + bonus),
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
  const max = 2 + getOrdemExposureSteps(nex);
  return { min: max, max };
}

export interface ValidateOrdemCreationInput {
  nex: number;
  survivorStage?: number;
  classe: OrdemClass;
  trilha: string;
  patente?: string;
  attributes: Record<OrdemAttributeKey, number>;
  originSkills: OrdemSkillName[];
  selectedSkills: OrdemSkillName[];
  selectedRituals: OrdemRitual[];
  selectedEquipment?: OrdemInventoryItem[];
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
  const survivorStage = Math.max(1, Math.min(5, Math.trunc(input.survivorStage ?? 1)));
  if (input.classe === "Sobrevivente") {
    if (survivorStage < 2 && input.trilha.trim().length > 0) {
      addStepError(
        stepErrors,
        errors,
        "classe",
        "Trilha de Sobrevivente só é desbloqueada a partir do Estágio 2."
      );
    }
  } else if (input.nex < 10 && input.trilha.trim().length > 0) {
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
  const increasesSpentAboveStartingCap = ORDEM_ATTRIBUTES.reduce(
    (sum, attribute) => sum + Math.max(0, (input.attributes[attribute.key] ?? 1) - 3),
    0
  );
  const availableIncreases = input.classe === "Sobrevivente" || input.nex === 0 ? 0 : attrBudget - 4;
  if (increasesSpentAboveStartingCap > availableIncreases) {
    addStepError(
      stepErrors,
      errors,
      "atributos",
      `O NEX ${input.nex}% libera ${availableIncreases} aumento(s). Os pontos acima de 3 exigem ${increasesSpentAboveStartingCap}.`
    );
  }
  for (const a of ORDEM_ATTRIBUTES) {
    const val = input.attributes[a.key] ?? 1;
    if (!Number.isInteger(val) || val < 0 || val > maxAttr) {
      addStepError(
        stepErrors,
        errors,
        "atributos",
        `${a.label} (${val}) deve ficar entre 0 e ${maxAttr} para NEX ${input.nex}%.`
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

  const nonOriginTrainedCount = [...skillSet].filter(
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
      `A classe Ocultista concede ${ritualAllowance.min} rituais até NEX ${input.nex}% (selecionados: ${input.selectedRituals.length}).`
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

  if (ritualAllowance.max > 0) {
    for (let index = 1; index < ORDEM_RITUAL_CIRCLE_NEX.length; index++) {
      const circle = index + 1;
      const unlockNex = ORDEM_RITUAL_CIRCLE_NEX[index];
      const available = input.nex < unlockNex ? 0 : getOrdemExposureSteps(input.nex) - getOrdemExposureSteps(unlockNex) + 1;
      const selected = input.selectedRituals.filter((ritual) => ritual.circle >= circle).length;
      if (selected > available) {
        addStepError(stepErrors, errors, "treinamento", `Em NEX ${input.nex}% é possível aprender até ${available} ritual(is) de ${circle}º círculo ou superior pela classe.`);
      }
    }
  }

  if (input.selectedEquipment && input.selectedEquipment.length > 0) {
    const maxLoad = calcOrdemMaxLoad(input.attributes.for);
    const usedLoad = calcOrdemUsedLoad(input.selectedEquipment);
    if (usedLoad > maxLoad) {
      addStepError(
        stepErrors,
        errors,
        "treinamento",
        `Carga (${usedLoad}) excede a capacidade máxima (${maxLoad} espaços).`
      );
    }
    if (input.patente) {
      const limits = getOrdemCategoryLimits(input.patente);
      const counts = { I: 0, II: 0, III: 0, IV: 0 };
      for (const item of input.selectedEquipment) {
        if (item.prestigeCategory !== "0") {
          counts[item.prestigeCategory] += Math.max(1, item.quantity || 1);
        }
      }
      for (const cat of ["I", "II", "III", "IV"] as const) {
        if (counts[cat] > limits[cat]) {
          addStepError(
            stepErrors,
            errors,
            "treinamento",
            `Patente ${input.patente} permite até ${limits[cat]} item(ns) de Categoria ${cat} (selecionados: ${counts[cat]}).`
          );
        }
      }
    }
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

export type AssimilacaoAptitudeKey = AssimilacaoKnowledgeKey | AssimilacaoPracticeKey;

export function getAssimilacaoAptitudeXp(base: number, extraDots: number): number {
  // Sum sequential purchase costs: 2 × (base + 1), 2 × (base + 2), ...
  return extraDots * (2 * base + extraDots + 1);
}

export interface ValidateAssimilacaoCreationInput {
  name: string;
  generation: string;
  event: string;
  occupation: string;
  personalPurpose1: string;
  personalPurpose2: string;
  packageId: string;
  kitValid: boolean;
  instincts: Record<AssimilacaoInstinctKey, number>;
  knowledges: Record<AssimilacaoKnowledgeKey, number>;
  practices: Record<AssimilacaoPracticeKey, number>;
  selectedTraits: AssimilacaoTraitItem[];
  aptitudeUpgrades?: Partial<Record<AssimilacaoAptitudeKey, number>>;
  determinationLevel: number;
  startingDeterminationLevel?: number;
  hasAdvancedStage: boolean;
}

export interface AssimilacaoValidationResult extends WizardValidationResult {
  instinctSpent: number;
  aptitudeSpent: number;
  traitsCostTotal: number;
  aptitudeXp: number;
  xpRemaining: number;
  expectedDetermination: number;
}

export function validateAssimilacaoCreation(
  input: ValidateAssimilacaoCreationInput
): AssimilacaoValidationResult {
  const errors: string[] = [];
  const stepErrors: Record<string, string[]> = {};

  // Livro Base, pp. 75–79. A mesa pode definir os coletivos antes da primeira sessão.
  if (!input.name.trim()) addStepError(stepErrors, errors, "concepcao", "Informe o nome do Infectado.");
  if (!ASSIMILACAO_GENERATIONS.some(g => g === input.generation)) {
    addStepError(stepErrors, errors, "concepcao", "Escolha uma geração.");
  }
  if (!input.event.trim() || !input.occupation.trim()) {
    addStepError(stepErrors, errors, "origens", "Defina o evento marcante e a ocupação.");
  }
  const purposes = [input.personalPurpose1, input.personalPurpose2].map(text => text.trim().toLocaleLowerCase("pt-BR"));
  if (!purposes[0] || !purposes[1] || purposes[0] === purposes[1]) {
    addStepError(stepErrors, errors, "propositos", "Defina dois propósitos pessoais diferentes.");
  }
  if (!ASSIMILACAO_EQUIPMENT_PACKAGES.some(pack => pack.id === input.packageId)) {
    addStepError(stepErrors, errors, "equipamentos", "Escolha um pacote inicial.");
  } else if (!input.kitValid) {
    addStepError(stepErrors, errors, "equipamentos", "Ajuste o espaço no corpo e na mochila.");
  }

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
    if (!Number.isInteger(val) || val < 1 || val > ASSIMILACAO_INSTINCT_MAX_CREATION) {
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
  const aptitudes = [
    ...ASSIMILACAO_KNOWLEDGES.map((aptitude) => ({ ...aptitude, base: input.knowledges[aptitude.key] })),
    ...ASSIMILACAO_PRACTICES.map((aptitude) => ({ ...aptitude, base: input.practices[aptitude.key] })),
  ];
  let aptitudeXp = 0;
  for (const { key, label, base = 0 } of aptitudes) {
    if (!Number.isInteger(base) || base < 0 || base > ASSIMILACAO_APTITUDE_MAX_CREATION) {
      addStepError(stepErrors, errors, "aptidoes", `${label} deve receber de 0 a 2 pontos iniciais.`);
    }
    const extraDots = input.aptitudeUpgrades?.[key] ?? 0;
    if (!Number.isInteger(extraDots) || extraDots < 0 || extraDots + base > 5) {
      addStepError(stepErrors, errors, "aptidoes", `A melhoria de ${label} deve respeitar o máximo de 5 pontos.`);
    } else {
      aptitudeXp += getAssimilacaoAptitudeXp(base, extraDots);
    }
  }

  const ratings = new Map<string, number>([
    ["Assimilação", 10 - input.determinationLevel],
    ...ASSIMILACAO_INSTINCTS.map(({ key, label }) => [label, input.instincts[key]] as const),
    ...aptitudes.map(({ key, label, base = 0 }) => [label, base + (input.aptitudeUpgrades?.[key] ?? 0)] as const),
  ]);
  const seen = new Set<string>();
  let traitsCostTotal = 0;
  for (const trait of input.selectedTraits) {
    const { requirement, cost } = ASSIMILACAO_TRAITS_CATALOG.find(({ id }) => id === trait.id) ?? trait;
    if (seen.has(trait.id) || !Number.isInteger(cost) || cost < 0) {
      addStepError(stepErrors, errors, "caracteristicas", `Remova e selecione novamente ${trait.name}.`);
    } else {
      traitsCostTotal += cost;
    }
    seen.add(trait.id);
    if (!meetsAssimilacaoTraitRequirement(requirement, ratings)) {
      addStepError(stepErrors, errors, "caracteristicas", `${trait.name} exige ${requirement}.`);
    }
  }

  const xpRemaining = ASSIMILACAO_STARTING_XP - traitsCostTotal - aptitudeXp;
  if (aptitudeXp > ASSIMILACAO_STARTING_XP) {
    addStepError(stepErrors, errors, "aptidoes", `As melhorias de Aptidões custam ${aptitudeXp} XP. Você começa com 7 XP.`);
  } else if (xpRemaining < 0) {
    addStepError(stepErrors, errors, "caracteristicas", `Características e melhorias de Aptidões custam ${traitsCostTotal + aptitudeXp} XP. Você começa com 7 XP.`);
  }

  // Cabo de Guerra
  const startingDetermination = Math.max(1, Math.min(9, input.startingDeterminationLevel ?? 9));
  const expectedDetermination = startingDetermination - Number(input.hasAdvancedStage);
  if (!Number.isInteger(input.determinationLevel) || input.determinationLevel !== expectedDetermination) {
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
    aptitudeXp,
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
