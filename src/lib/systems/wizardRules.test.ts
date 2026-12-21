import { describe, expect, it } from "vitest";
import type { Advantage } from "@/lib/v5/types";
import { createDefaultAttributes, createDefaultSkills } from "@/lib/v5/rules";
import {
  getOrdemAttrRules,
  getOrdemRitualAllowance,
  getOrdemSkillRules,
  normalizeSpecKey,
  resolveV5PredatorSpecialty,
  swapV20Priority,
  validateAssimilacaoCreation,
  validateGenericCreation,
  validateOrdemCreation,
  validateV20Creation,
  validateV5Creation,
} from "./wizardRules";
import type { GenericSystemData } from "./generic";
import { V20_ABILITIES, type V20AttributeKey } from "./v20";
import type {
  AssimilacaoInstinctKey,
  AssimilacaoKnowledgeKey,
  AssimilacaoPracticeKey,
} from "./assimilacao";
import { calcOrdemPdMax, calcOrdemStats, calcParanormalCost, changeOrdemNex, createDefaultOrdemData, getOrdemExposureSteps, getOrdemStartingTrainingBonus, type OrdemAttributeKey } from "./ordem";

function makeValidV5Input() {
  const attrs = {
    ...createDefaultAttributes(),
    strength: 4,
    dexterity: 3,
    stamina: 3,
    charisma: 3,
    manipulation: 2,
    composure: 2,
    intelligence: 2,
    wits: 2,
    resolve: 1,
  };
  const skills = {
    ...createDefaultSkills(),
    athletics: 3,
    brawl: 3,
    persuasion: 3,
    stealth: 2,
    subterfuge: 2,
    insight: 2,
    intimidation: 2,
    awareness: 2,
    academics: 1,
    occult: 1,
    investigation: 1,
    firearms: 1,
    drive: 1,
    etiquette: 1,
    streetwise: 1,
  };
  return {
    clan: "Brujah",
    clanDisciplines: ["Rapidez", "Potência", "Presença"],
    generation: 13,
    bloodPotency: 1,
    attributes: attrs,
    skillSpread: "balanced" as const,
    skills,
    specialties: [
      { id: "s1", skill: "academics" as const, label: "História" },
      { id: "s2", skill: "brawl" as const, label: "Boxe" },
    ],
    predatorDiscipline: "Potência" as string | null,
    disciplines: [
      {
        id: "d1",
        name: "Potência",
        level: 2,
        powers: [
          { id: "p1", name: "Corpo Letal", level: 1, cost: "", dicePool: "", description: "" },
          { id: "p2", name: "Potência", level: 2, cost: "", dicePool: "", description: "" },
          { id: "p3", name: "Brutalidade", level: 3, cost: "", dicePool: "", description: "" },
        ],
      },
      {
        id: "d2",
        name: "Rapidez",
        level: 1,
        powers: [
          { id: "p4", name: "Graça Felina", level: 1, cost: "", dicePool: "", description: "" },
        ],
      },
    ],
    advantages: [
      { id: "a1", type: "background" as const, name: "Recursos", dots: 3, description: "" },
      { id: "a2", type: "background" as const, name: "Aliados", dots: 4, description: "" },
      { id: "a3", type: "flaw" as const, name: "Inimigo", dots: 2, description: "" },
    ] as Advantage[],
    touchstones: [{ id: "t1", name: "Irmã", conviction: "Proteger a família" }],
  };
}

it("cobra apenas os níveis de status acima do primeiro no orçamento político", () => {
  const input = makeValidV5Input();
  expect(validateV5Creation({ ...input, politicalStatus: 1 }).advDots).toBe(7);
  input.advantages = input.advantages.filter(a => a.name !== "Aliados");
  const sealed = validateV5Creation({ ...input, politicalStatus: 5, pactSealed: true });
  expect(sealed.advDots).toBe(7);
  expect(sealed.stepErrors.vantagens).toBeUndefined();
  expect(validateV5Creation({ ...input, politicalStatus: 5, pactSealed: false }).stepErrors.vantagens)
    .toContain("Firme o pacto com a seita escolhida.");
});

function makeValidV20Input() {
  const attributes: Record<V20AttributeKey, number> = {
    strength: 3,
    dexterity: 4,
    stamina: 3, // +7
    charisma: 3,
    manipulation: 3,
    appearance: 2, // +5
    perception: 2,
    intelligence: 2,
    wits: 2, // +3
  };
  const abilities: Record<string, number> = {};
  for (const ab of V20_ABILITIES) abilities[ab.key] = 0;
  // Talents (13)
  abilities.alertness = 3;
  abilities.athletics = 3;
  abilities.brawl = 3;
  abilities.intimidation = 2;
  abilities.empathy = 2;
  // Skills (9)
  abilities.stealth = 3;
  abilities.firearms = 3;
  abilities.melee = 3;
  // Knowledges (5)
  abilities.academics = 3;
  abilities.occult = 2;

  return {
    clan: "Brujah",
    clanDisciplines: ["Rapidez", "Potência", "Presença"],
    attrPrio: { physical: 0 as const, social: 1 as const, mental: 2 as const },
    attributes,
    abPrio: { talents: 0 as const, skills: 1 as const, knowledges: 2 as const },
    abilities,
    disciplines: [
      { id: "d1", name: "Rapidez", level: 2, powers: [] },
      { id: "d2", name: "Potência", level: 1, powers: [] },
    ],
    virtues: { conscience: 3, selfControl: 4, courage: 3 },
    backgrounds: [
      { id: "b1", name: "Contatos", rating: 3, notes: "" },
      { id: "b2", name: "Recursos", rating: 2, notes: "" },
    ],
    merits: [{ id: "m1", name: "Senso Comum", rating: 1, notes: "" }],
    flaws: [],
  };
}

describe("wizardRules", () => {
  describe("V5", () => {
    it("atribui a pendência do poder bônus ao predador depois de preencher os poderes do clã", () => {
      const input = makeValidV5Input();
      input.disciplines[0].powers.pop();
      const { stepErrors } = validateV5Creation(input);
      expect(stepErrors.cla).toBeUndefined();
      expect(stepErrors.predador).toHaveLength(1);
    });

    it("accepts a valid V5 character", () => {
      const res = validateV5Creation(makeValidV5Input());
      expect(res.isValid).toBe(true);
      expect(res.errors).toEqual([]);
    });

    it("rejects V5 missing free specialty, wrong discipline count, and missing flaws", () => {
      const base = makeValidV5Input();
      base.specialties = [{ id: "s2", skill: "brawl", label: "Boxe" }]; // missing academics free spec
      base.disciplines[0].level = 3; // total 4 instead of 2+1
      base.advantages = [{ id: "a1", type: "background", name: "Recursos", dots: 5, description: "" }];
      const res = validateV5Creation(base);
      expect(res.isValid).toBe(false);
      expect(res.stepErrors.pericias?.length).toBeGreaterThan(0);
      expect(res.stepErrors.cla?.length).toBeGreaterThan(0);
      expect(res.stepErrors.teia?.length).toBeGreaterThan(0);
    });

    it("requires a level-one power and checks the Discipline level behind an amalgam", () => {
      const base = makeValidV5Input();
      const power = (name: string, level: number) => ({ id: name, name, level, cost: "", description: "", dicePool: "" });
      const input = {
        ...base,
        clan: "Malkavian",
        clanDisciplines: ["Auspícios", "Dominação", "Ofuscação"],
        predatorDiscipline: "Dominação",
        disciplines: [
          { id: "d1", name: "Dominação", level: 2, powers: [power("Hipnotismo", 2), power("Demência", 2), power("A Mente Esquecida", 3)] },
          { id: "d2", name: "Ofuscação", level: 1, powers: [power("Silêncio da Morte", 1)] },
        ],
      };
      expect(validateV5Creation(input).stepErrors.cla).toEqual([
        expect.stringContaining("1º poder"),
        expect.stringContaining("exige Ofuscação 2●"),
      ]);
      input.predatorDiscipline = "Ofuscação";
      input.disciplines[0].powers = [power("Compelir", 1), power("Demência", 2)];
      input.disciplines[1].powers.push(power("Passagem Invisível", 2));
      expect(validateV5Creation(input).stepErrors.cla).toBeUndefined();
    });

    it("requires exactly the free starting specialties without duplicates", () => {
      const base = makeValidV5Input();
      const extra = { id: "extra", skill: "brawl" as const, label: "Contra-ataque" };
      expect(validateV5Creation({ ...base, specialties: [...base.specialties, extra] }).stepErrors.pericias).toBeDefined();
      const duplicate = { ...base.specialties[0], id: "duplicate", label: " HISTÓRIA " };
      expect(validateV5Creation({ ...base, specialties: [base.specialties[0], duplicate] }).stepErrors.pericias).toEqual([
        expect.stringContaining("repetida"),
      ]);
    });

    it("compara perícia e texto sem acentos nem espaços redundantes", () => {
      expect(normalizeSpecKey("brawl", "  LÚTA  de  Rua ")).toBe(normalizeSpecKey("brawl", "luta de rua"));
      expect(normalizeSpecKey("brawl", "Boxe")).not.toBe(normalizeSpecKey("athletics", "Boxe"));
      const input = makeValidV5Input();
      for (const label of ["Bóxe", "Briga (BOXE)"]) {
        expect(validateV5Creation({...input, predatorSpecialty: { skill:"brawl", label }}).stepErrors.pericias)
          .toEqual([expect.stringContaining("Predador")]);
      }
    });

    it("counts the Predator specialty toward the skill rating cap", () => {
      const base = makeValidV5Input();
      const predatorSpecialty = { skill: "academics" as const, label: "Acadêmicos (Linguística)" };
      expect(validateV5Creation({ ...base, predatorSpecialty }).stepErrors.pericias)
        .toEqual([expect.stringContaining("permite até 1 especialidade")]);
      expect(validateV5Creation({
        ...base, predatorSpecialty: { ...predatorSpecialty, label: "Acadêmicos (história)" },
      }).stepErrors.pericias).toEqual([expect.stringContaining("Predador")]);

      const skills = { ...base.skills, academics: 0, craft: 1 };
      const specialties = [{ ...base.specialties[0], skill: "craft" as const }, base.specialties[1]];
      expect(validateV5Creation({
        ...base, skills, specialties,
        predatorSpecialty: { skill: "craft", label: "Escultura" },
      }).stepErrors.pericias).toBeUndefined();
    });

    it("converts the Predator specialty into a dot only at skill rating zero", () => {
      const base = makeValidV5Input();
      const choice = { skill: "survival" as const, label: "Caça" };
      expect(resolveV5PredatorSpecialty(base.skills, choice)).toEqual({ kind: "dot", skill: "survival" });
      expect(resolveV5PredatorSpecialty({ ...base.skills, survival: 1 }, choice))
        .toEqual({ kind: "specialty", ...choice });
      expect(base.skills.survival).toBe(0);
    });

    it("requires the thin-blood Alchemist merit for a starting formula", () => {
      const base = makeValidV5Input();
      base.clan = "Sangue-Ralo";
      base.generation = 14;
      base.bloodPotency = 0;
      base.predatorDiscipline = null;
      base.disciplines = [{
        id: "alchemy", name: "Alquimia Sangue-Ralo", level: 1,
        powers: [{ id: "haze", name: "Bruma", level: 1, cost: "", dicePool: "", description: "" }],
      }];
      expect(validateV5Creation(base).stepErrors.vantagens).toContain(
        "A Disciplina inicial exige a Qualidade Alquimista Sangue-Ralo."
      );
      const withAlchemy = { ...base, thinBloodTraits: { merit: ["Alquimista de Sangue-Ralo"], flaw: ["Estigma"] } };
      expect(validateV5Creation(withAlchemy).isValid).toBe(true);
      base.disciplines[0].powers[0].level = 2;
      expect(validateV5Creation(withAlchemy).stepErrors.cla).toHaveLength(1);
    });

    it("enforces Sangue-Ralo rules (gen 14-16, BP 0, 1-3 merits balanced by flaws)", () => {
      const base = makeValidV5Input();
      base.clan = "Sangue-Ralo";
      base.generation = 14;
      base.bloodPotency = 0;
      base.predatorDiscipline = null;
      base.disciplines = [];
      const thinBloodTraits = { merit:["Bebedor Diurno"], flaw:["Estigma"] };
      expect(validateV5Creation(base).isValid).toBe(false);
      expect(validateV5Creation({...base, thinBloodTraits}).isValid).toBe(true);
      expect(validateV5Creation({...base, thinBloodTraits, advantages:[]}).isValid).toBe(false);

      base.generation = 13;
      expect(validateV5Creation({...base, thinBloodTraits}).isValid).toBe(false);
    });
  });

  describe("V20", () => {
    it("shares the V20 freebie budget across attributes, abilities and merits", () => {
      const base = makeValidV20Input();
      const bonus = { bonusAttributes: { stamina: 1 }, bonusAbilities: { alertness: 2 } };
      const result = validateV20Creation({ ...base, ...bonus });
      expect(result.freebieTraitCost).toBe(9);
      expect(result.isValid).toBe(true);
      const overBudget = validateV20Creation({
        ...base,
        ...bonus,
        merits: [{ id: "m", name: "Qualidade", rating: 7 }],
      });
      expect(overBudget.stepErrors.vantagens).toBeDefined();
      expect(validateV20Creation({ ...base, bonusAbilities: { alertness: 3 } }).stepErrors.habilidades).toBeDefined();
    });

    it("buys Humanity for two points and Willpower for one, up to ten dots", () => {
      const base = makeValidV20Input();
      expect(validateV20Creation({ ...base, bonusHumanity: 1, bonusWillpower: 2 }))
        .toMatchObject({ isValid: true, freebieTraitCost: 4 });
      expect(validateV20Creation({ ...base, bonusWillpower: 10 }).stepErrors.vantagens).toBeDefined();
    });

    it("accepts a valid V20 character", () => {
      const res = validateV20Creation(makeValidV20Input());
      expect(res.isValid).toBe(true);
    });

    it("swaps priorities cleanly without duplicates", () => {
      const next = swapV20Priority({ physical: 0, social: 1, mental: 2 }, "mental", 0);
      expect(next).toEqual({ physical: 2, social: 1, mental: 0 });
    });

    it("enforces Nosferatu appearance 0 and ability creation cap of 3", () => {
      const base = makeValidV20Input();
      base.clan = "Nosferatu";
      base.clanDisciplines = ["Animalismo", "Ofuscação", "Potência"];
      base.disciplines = [
        { id: "d1", name: "Ofuscação", level: 2, powers: [] },
        { id: "d2", name: "Potência", level: 1, powers: [] },
      ];
      base.attributes.appearance = 2; // invalid for Nosferatu
      base.abilities.alertness = 4; // exceeds creation cap 3
      const res = validateV20Creation(base);
      expect(res.isValid).toBe(false);
      expect(res.stepErrors.atributos?.some((e) => e.includes("Nosferatu"))).toBe(true);
      expect(res.stepErrors.habilidades?.some((e) => e.includes("3●"))).toBe(true);
    });
  });

  describe("Ordem Paranormal", () => {
    it("computes NEX-based attribute budget and ritual allowance", () => {
      expect(getOrdemAttrRules("Sobrevivente", 0)).toEqual({ budget: 3, maxAttr: 3 });
      expect(getOrdemAttrRules("Especialista", 5)).toEqual({ budget: 4, maxAttr: 3 });
      expect(getOrdemAttrRules("Combatente", 20)).toEqual({ budget: 5, maxAttr: 4 });
      expect(getOrdemAttrRules("Ocultista", 50)).toEqual({ budget: 6, maxAttr: 5 });
      expect(getOrdemRitualAllowance("Ocultista", 5)).toEqual({ min: 3, max: 3 });
      expect(getOrdemRitualAllowance("Combatente", 15)).toEqual({ min: 0, max: 0 });
      expect(getOrdemSkillRules("Ocultista", 2).totalNonOriginTarget).toBe(7);
      expect(getOrdemSkillRules("Combatente", 1).totalNonOriginTarget).toBe(4);
    });

    it("rejects spending a single exposure increase on two attributes above 3", () => {
      const result = validateOrdemCreation({
        nex: 20,
        classe: "Especialista",
        trilha: "Médico de Campo",
        attributes: { agi: 4, for: 4, int: 1, pre: 1, vig: 0 },
        originSkills: [],
        selectedSkills: [],
        selectedRituals: [],
      });
      expect(result.stepErrors.atributos).toEqual([expect.stringContaining("exigem 2")]);
    });

    it("uses 20 exposure levels at NEX 99 and increases only selected skill ranks", () => {
      expect(getOrdemExposureSteps(95)).toBe(19);
      expect(getOrdemExposureSteps(99)).toBe(20);
      expect(calcOrdemStats("Combatente", 99, 1, 1)).toEqual({ pvMax: 116, sanMax: 69, peMax: 60, peLimit: 20 });
      expect(getOrdemRitualAllowance("Ocultista", 99).max).toBe(22);
      const sheet = { ...createDefaultOrdemData(), nex: 95, pvMax: 100, sanMax: 90, peMax: 80 };
      expect(changeOrdemNex(sheet, 99)).toMatchObject({ nex: 99, pvMax: 104, sanMax: 94, peMax: 85 });
      expect(getOrdemStartingTrainingBonus(5, true, true)).toBe(5);
      expect(getOrdemStartingTrainingBonus(35, true, true)).toBe(10);
      expect(getOrdemStartingTrainingBonus(70, false, true)).toBe(10);
      expect(getOrdemStartingTrainingBonus(70, true, true)).toBe(15);
    });

    it("validates Ocultista and rejects trilha below NEX 10%", () => {
      const attrs: Record<OrdemAttributeKey, number> = { agi: 2, for: 1, int: 2, pre: 3, vig: 1 };
      const res = validateOrdemCreation({
        nex: 5,
        classe: "Ocultista",
        trilha: "",
        attributes: attrs,
        originSkills: ["Ciências", "Investigação"],
        selectedSkills: [
          "Ciências",
          "Investigação",
          "Ocultismo",
          "Vontade",
          "Percepção",
          "Intuição",
          "Diplomacia",
          "Enganação",
          "Iniciativa",
        ],
        selectedRituals: [
          { id: "1", name: "R1", element: "Sangue", circle: 1, costPe: 1, execution: "", range: "", description: "" },
          { id: "2", name: "R2", element: "Morte", circle: 1, costPe: 1, execution: "", range: "", description: "" },
          { id: "3", name: "R3", element: "Energia", circle: 1, costPe: 1, execution: "", range: "", description: "" },
        ],
      });
      expect(res.isValid).toBe(true);

      const withEarlyTrilha = validateOrdemCreation({
        nex: 5,
        classe: "Ocultista",
        trilha: "Graduado",
        attributes: attrs,
        originSkills: ["Ciências", "Investigação"],
        selectedSkills: ["Ciências", "Investigação", "Ocultismo", "Vontade", "Percepção", "Intuição", "Diplomacia"],
        selectedRituals: [],
      });
      expect(withEarlyTrilha.isValid).toBe(false);
      expect(withEarlyTrilha.stepErrors.classe?.length).toBeGreaterThan(0);
      expect(withEarlyTrilha.stepErrors.treinamento?.length).toBeGreaterThan(0);
    });

    it("calculates PD, Sobrevivente stages 1..5, and Custo do Paranormal DT", () => {
      expect(calcOrdemStats("Sobrevivente", 0, 2, 1, 1)).toEqual({
        pvMax: 10,
        sanMax: 8,
        peMax: 3,
        peLimit: 1,
      });
      expect(calcOrdemStats("Sobrevivente", 0, 2, 1, 3)).toEqual({
        pvMax: 18,
        sanMax: 12,
        peMax: 9,
        peLimit: 3,
      });
      expect(calcOrdemPdMax("Sobrevivente", 0, 2, 3)).toBe(14);
      expect(calcOrdemPdMax("Ocultista", 5, 2)).toBe(12);
      expect(calcParanormalCost(3)).toEqual({ dt: 23, sanLossOnFail: 3, permanentLossMargin: 5 });

      const survStage2 = validateOrdemCreation({
        nex: 0,
        survivorStage: 2,
        classe: "Sobrevivente",
        trilha: "Esperto",
        attributes: { agi: 2, for: 1, int: 2, pre: 2, vig: 1 },
        originSkills: ["Adestramento", "Percepção"],
        selectedSkills: ["Adestramento", "Percepção", "Investigação", "Furtividade", "Reflexos"],
        selectedRituals: [],
      });
      expect(survStage2.isValid).toBe(true);
    });
  });

  describe("Assimilação", () => {
    const baseInstincts: Record<AssimilacaoInstinctKey, number> = {
      influencia: 1,
      percepcao: 2,
      potencia: 2,
      reacao: 2,
      resolucao: 1,
      sagacidade: 1,
    };
    const baseKnowledges: Record<AssimilacaoKnowledgeKey, number> = {
      biologia: 2,
      erudicao: 1,
      engenharia: 0,
      geografia: 1,
      medicina: 0,
      seguranca: 0,
    };
    const basePractices: Record<AssimilacaoPracticeKey, number> = {
      armas: 1,
      atletismo: 1,
      expressao: 0,
      furtividade: 1,
      manufaturas: 0,
      sobrevivencia: 0,
    };

    const story = {
      name: "Clara", generation: "Colapso", event: "Enchente", occupation: "Bióloga",
      personalPurpose1: "Voltar", personalPurpose2: "Encontrar Ana",
      packageId: "desbravador", kitValid: true,
    };
    const valid = {
      ...story, instincts: baseInstincts, knowledges: baseKnowledges, practices: basePractices,
      selectedTraits: [], determinationLevel: 9, hasAdvancedStage: false,
    };

    it("exige origens, dois propósitos pessoais e o pacote mesmo ao retomar um rascunho", () => {
      const result = validateAssimilacaoCreation({
        ...valid, name: " ", event: "", occupation: " ", personalPurpose2: " voltar ", packageId: "",
      });
      expect(Object.keys(result.stepErrors)).toEqual(["concepcao", "origens", "propositos", "equipamentos"]);
      expect(validateAssimilacaoCreation({ ...valid, personalPurpose2: "" }).isValid).toBe(false);
      expect(validateAssimilacaoCreation({ ...valid, kitValid: false }).isValid).toBe(false);
      expect(validateAssimilacaoCreation(valid)).toMatchObject({ isValid: true, xpRemaining: 7 });
    });

    it("revalida requisitos da mesa e custos oficiais sem confiar no custo do rascunho", () => {
      const custom = { id: "local", name: "Guia", cost: 1, requirement: "Geografia 2+", description: "" };
      expect(validateAssimilacaoCreation({ ...valid, selectedTraits: [custom] }).isValid).toBe(false);
      const official = { ...custom, id: "agricultor", cost: 0 };
      expect(validateAssimilacaoCreation({ ...valid, selectedTraits: [official] }).xpRemaining).toBe(6);
      expect(validateAssimilacaoCreation({ ...valid, selectedTraits: [official, official] }).isValid).toBe(false);
    });

    it("accepts valid Assimilação character and Estágio Avançado 8/2", () => {
      expect(
        validateAssimilacaoCreation({
          ...story, instincts: baseInstincts,
          knowledges: baseKnowledges,
          practices: basePractices,
          selectedTraits: [
            { id: "t1", name: "Estágio Avançado", cost: 3, requirement: "", description: "" },
          ],
          determinationLevel: 8,
          hasAdvancedStage: true,
        }).isValid
      ).toBe(true);
    });

    it("purchases Aptitude improvements sequentially using the starting XP", () => {
      const base = {
        ...story, instincts: baseInstincts,
        knowledges: baseKnowledges,
        practices: basePractices,
        selectedTraits: [],
        determinationLevel: 9,
        hasAdvancedStage: false,
      };
      const withImprovement = validateAssimilacaoCreation({ ...base, aptitudeUpgrades: { biologia: 1 } });
      expect(withImprovement).toMatchObject({ isValid: true, aptitudeSpent: 7, aptitudeXp: 6, xpRemaining: 1 });
      expect(validateAssimilacaoCreation({ ...base, aptitudeUpgrades: { biologia: 1, medicina: 1 } }).stepErrors.aptidoes).toBeDefined();
      expect(validateAssimilacaoCreation({ ...base, aptitudeUpgrades: { manufaturas: 2 } })).toMatchObject({
        isValid: true, aptitudeXp: 6, xpRemaining: 1,
      });
    });

    it("checks official trait prerequisites against the final Aptitude ratings", () => {
      const input = {
        ...story, instincts: baseInstincts,
        knowledges: { ...baseKnowledges, geografia: 0, medicina: 1 },
        practices: basePractices,
        selectedTraits: [{ id: "agricultor", name: "Agricultor", cost: 1, requirement: "Geografia 1+", description: "" }],
        determinationLevel: 9,
        hasAdvancedStage: false,
      };
      expect(validateAssimilacaoCreation(input).stepErrors.caracteristicas).toContain("Agricultor exige Geografia 1+.");
      expect(validateAssimilacaoCreation({ ...input, aptitudeUpgrades: { geografia: 1 } }).isValid).toBe(true);
    });

    it("rejects XP overflow and aptitude > 2", () => {
      const res = validateAssimilacaoCreation({
        ...story, instincts: baseInstincts,
        knowledges: { ...baseKnowledges, biologia: 3, erudicao: 0 },
        practices: basePractices,
        selectedTraits: [
          { id: "t1", name: "A", cost: 4, requirement: "", description: "" },
          { id: "t2", name: "B", cost: 4, requirement: "", description: "" },
        ],
        determinationLevel: 9,
        hasAdvancedStage: false,
      });
      expect(res.isValid).toBe(false);
      expect(res.stepErrors.aptidoes?.length).toBeGreaterThan(0);
      expect(res.stepErrors.caracteristicas?.length).toBeGreaterThan(0);
    });
  });

  describe("Genérico", () => {
    it("validates resource bars and labels", () => {
      const valid: GenericSystemData = {
        archetype: "Herói",
        levelLabel: "Nível 1",
        resources: [{ id: "hp", label: "Vida", current: 10, max: 10, color: "red" }],
        attributes: [{ id: "for", label: "Força", value: "2" }],
        skills: [],
        abilities: [],
      };
      expect(validateGenericCreation({ data: valid }).isValid).toBe(true);

      const invalid: GenericSystemData = {
        ...valid,
        resources: [{ id: "hp", label: "Vida", current: 15, max: 10, color: "red" }],
      };
      expect(validateGenericCreation({ data: invalid }).isValid).toBe(false);
    });
  });
});
