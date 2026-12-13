import {
  applySymbiosisCommit,
  computeWalletAfterPicks,
  drawSymbiosisCards,
  hasAffordableOption,
  resolveManifestation,
} from "./assimilacaoManifestation";
import { describe, expect, it } from "vitest";
import {
  ASSIMILACAO_MUTATIONS_CATALOG,
  ASSIMILACAO_TRAITS_CATALOG,
} from "@/lib/compendium/assimilacao";
import {
  ASSIMILACAO_FACE_TABLES,
  rollAssimilacaoPool,
} from "@/lib/dice/engine";
import {
  ASSIMILACAO_APPEARANCE_NOTE_MAX_LENGTH,
  applyAssimilacaoMutationPressure,
  applyAssimilacaoResourceDelta,
  applyDeterminationLoss,
  applyDrawnMutation,
  clampTugOfWar,
  createDefaultAssimilacaoData,
  drawAssimilacaoCard,
  formatMutationDescription,
  getHealthPerLevel,
  getNaturalRecoveryAmount,
  getTotalHealthMax,
  getTotalPendingDraws,
  normalizeAssimilacaoData,
  normalizeAssimilacaoFavoriteRolls,
  resolveAssimilationTestOutcome,
} from "@/lib/systems/assimilacao";
import { CAMPAIGN_SYSTEMS } from "@/lib/systems/catalog";

describe("Assimilação RPG system & dice", () => {
  it("carrega até cinco favoritas válidas, em ordem e sem duplicatas", () => {
    const first = { instinct: "potencia", aptitude: "armas" };
    const second = { instinct: "percepcao", aptitude: "sobrevivencia" };
    const loaded = normalizeAssimilacaoFavoriteRolls([
      first, null, first, { instinct: "potencia", aptitude: "inválida" }, second,
      { instinct: "reacao", aptitude: "armas" },
      { instinct: "influencia", aptitude: "expressao" },
      { instinct: "resolucao", aptitude: "atletismo" },
      { instinct: "sagacidade", aptitude: "biologia" },
    ]);
    expect(loaded).toHaveLength(5);
    expect(loaded.slice(0, 2)).toEqual([first, second]);
    expect(normalizeAssimilacaoData({}).favoriteRolls).toEqual([]);
    expect(normalizeAssimilacaoData({ favoriteRolls: loaded }).favoriteRolls).toEqual(loaded);
  });

  it.each([
    // Potência 2 e Resolução 1 dão quatro pontos por nível e três por recuperação.
    [0, 0, 0], [1, 1, 0], [4, 3, 0], [7, 3, 0],
    [8, 0, 3], [12, 0, 3], [15, 0, 3],
    [16, 0, 0], [20, 0, 0], [24, 0, 0],
  ])("applies the recovery period for %i damage", (healthDamage, rest, week) => {
    const base = createDefaultAssimilacaoData();
    const data = { ...base, healthDamage, instincts: { ...base.instincts, potencia: 2, resolucao: 1 } };
    expect(getNaturalRecoveryAmount(data, "rest")).toBe(rest);
    expect(getNaturalRecoveryAmount(data, "week")).toBe(week);
  });

  it("registers assimilacao in CAMPAIGN_SYSTEMS", () => {
    expect(CAMPAIGN_SYSTEMS.some((s) => s.id === "assimilacao")).toBe(true);
  });

  it("matches exact custom die face distributions from the book", () => {
    const sumFaces = (faces: typeof ASSIMILACAO_FACE_TABLES.d6) =>
      faces.reduce(
        (acc, f) => ({
          sucesso: acc.sucesso + f.sucesso,
          adaptacao: acc.adaptacao + f.adaptacao,
          pressao: acc.pressao + f.pressao,
        }),
        { sucesso: 0, adaptacao: 0, pressao: 0 }
      );

    expect(ASSIMILACAO_FACE_TABLES.d6).toHaveLength(6);
    expect(sumFaces(ASSIMILACAO_FACE_TABLES.d6)).toEqual({
      sucesso: 1,
      adaptacao: 1,
      pressao: 3,
    });

    expect(ASSIMILACAO_FACE_TABLES.d10).toHaveLength(10);
    expect(sumFaces(ASSIMILACAO_FACE_TABLES.d10)).toEqual({
      sucesso: 7,
      adaptacao: 3,
      pressao: 5,
    });

    expect(ASSIMILACAO_FACE_TABLES.d12).toHaveLength(12);
    expect(sumFaces(ASSIMILACAO_FACE_TABLES.d12)).toEqual({
      sucesso: 8,
      adaptacao: 5,
      pressao: 8,
    });
  });

  it("rolls Assimilação dice pool deterministically with custom rng", () => {
    const res = rollAssimilacaoPool({
      d6Count: 1,
      d10Count: 1,
      d12Count: 1,
      keepCount: 2,
      rng: () => 0.99,
    });
    expect(res.dice).toHaveLength(3);
    expect(res.keepCount).toBe(2);
    expect(res.totalSucesso).toBeGreaterThanOrEqual(1);
  });

  it("enforces Cabo de Guerra sum = 10 and 6 health levels", () => {
    expect(clampTugOfWar(9)).toEqual({ determinationLevel: 9, assimilationLevel: 1 });
    expect(clampTugOfWar(4)).toEqual({ determinationLevel: 4, assimilationLevel: 6 });
    expect(clampTugOfWar(-2)).toEqual({ determinationLevel: 0, assimilationLevel: 10 });
    expect(clampTugOfWar(15)).toEqual({ determinationLevel: 10, assimilationLevel: 0 });

    expect(getHealthPerLevel(2, 1)).toBe(4);
    expect(getTotalHealthMax(2, 1)).toBe(24);

    const def = createDefaultAssimilacaoData();
    const norm = normalizeAssimilacaoData({ determinationLevel: 7, healthDamage: 999 });
    expect(norm.determinationLevel + norm.assimilationLevel).toBe(10);
    expect(norm.healthDamage).toBe(
      getTotalHealthMax(def.instincts.potencia, def.instincts.resolucao)
    );
  });

  it("contains all 52 Assimilação cards and Características catalog", () => {
    expect(ASSIMILACAO_MUTATIONS_CATALOG).toHaveLength(52);
    expect(ASSIMILACAO_TRAITS_CATALOG.length).toBeGreaterThan(30);
  });

  it("handles Determination loss normally and triggers Assimilation Test in Estado Suscetível", () => {
    const base = createDefaultAssimilacaoData();
    const normal = applyDeterminationLoss(base, 2);
    expect(normal.triggeredAssimilationTest).toBe(false);
    expect(normal.nextData.determinationPoints).toBe(7);
    expect(normal.nextData.assimilationLevel).toBe(1);

    const susceptible = { ...base, determinationPoints: 0, determinationLevel: 9, assimilationLevel: 1 };
    const triggered = applyDeterminationLoss(susceptible, 1);
    expect(triggered.triggeredAssimilationTest).toBe(true);
    expect(triggered.assimilationStepsGained).toBe(1);
    expect(triggered.nextData.determinationLevel).toBe(8);
    expect(triggered.nextData.assimilationLevel).toBe(2);
    expect(triggered.nextData.assimilationPoints).toBe(2);

    const atFloor = { ...base, determinationPoints: 0, determinationLevel: 0, assimilationLevel: 10 };
    const clamped = applyDeterminationLoss(atFloor, 1);
    expect(clamped.triggeredAssimilationTest).toBe(false);
    expect(clamped.nextData.determinationLevel).toBe(0);
    expect(clamped.nextData.assimilationLevel).toBe(10);
  });

  it("converts Assimilation Test symbols into pending draws and detects Perda Definitiva at >= 10 pressures", () => {
    const base = createDefaultAssimilacaoData();
    const outcome = resolveAssimilationTestOutcome(base, {
      sucesso: 2,
      adaptacao: 1,
      pressao: 3,
    });
    expect(outcome.addedDraws).toEqual({ evolutiva: 2, adaptativa: 1, inoportuna: 3 });
    expect(outcome.nextData.pendingAssimilationDraws).toEqual({
      evolutiva: 2,
      adaptativa: 1,
      inoportuna: 3,
      singular: 0,
    });
    expect(getTotalPendingDraws(outcome.nextData.pendingAssimilationDraws)).toBe(6);
    expect(outcome.lostToAssimilation).toBe(false);

    const nearLimit = {
      ...base,
      mutations: [
        {
          id: "m1",
          name: "Mutação 1",
          category: "inoportuna" as const,
          cardCode: "A♠",
          rank: 1,
          pressures: 8,
          description: "Teste",
        },
      ],
    };
    const fatal = resolveAssimilationTestOutcome(nearLimit, {
      sucesso: 0,
      adaptacao: 0,
      pressao: 2,
    });
    expect(fatal.projectedPressures).toBe(10);
    expect(fatal.lostToAssimilation).toBe(true);
    expect(fatal.nextData.lostToAssimilation).toBe(true);
  });

  it("draws unowned mutation cards deterministically and upgrades rank when suit is exhausted", () => {
    const base = {
      ...createDefaultAssimilacaoData(),
      pendingAssimilationDraws: { evolutiva: 2, adaptativa: 0, inoportuna: 1, singular: 0 },
    };

    const firstPick = drawAssimilacaoCard("evolutiva", ASSIMILACAO_MUTATIONS_CATALOG, base.mutations, () => 0);
    expect(firstPick).not.toBeNull();
    expect(firstPick!.isUpgrade).toBe(false);

    const appliedFirst = applyDrawnMutation(base, firstPick!.card, true, "t1");
    expect(appliedFirst.upgraded).toBe(false);
    expect(appliedFirst.mutation.description).not.toContain("<AssimilationRuleText");
    expect(appliedFirst.nextData.pendingAssimilationDraws.evolutiva).toBe(1);

    const evolutivas = ASSIMILACAO_MUTATIONS_CATALOG.filter((c) => c.category === "evolutiva");
    let fullSheet = base;
    for (const card of evolutivas) {
      fullSheet = applyDrawnMutation(fullSheet, card, false, card.id).nextData;
    }

    const upgradePick = drawAssimilacaoCard("evolutiva", ASSIMILACAO_MUTATIONS_CATALOG, fullSheet.mutations, () => 0);
    expect(upgradePick).not.toBeNull();
    expect(upgradePick!.isUpgrade).toBe(true);

    const upgraded = applyDrawnMutation(fullSheet, upgradePick!.card, true, "up");
    expect(upgraded.upgraded).toBe(true);
    expect(upgraded.mutation.rank).toBe(2);

    const inoportunaPick = drawAssimilacaoCard("inoportuna", ASSIMILACAO_MUTATIONS_CATALOG, base.mutations, () => 0);
    const appliedInop = applyDrawnMutation(base, inoportunaPick!.card, true, "inop");
    expect(appliedInop.mutation.pressures).toBe(1);
    expect(appliedInop.nextData.pendingAssimilationDraws.inoportuna).toBe(0);

    expect(formatMutationDescription("Desc", "Efeito")).toBe("Desc — Nível 1: Efeito");
    expect(formatMutationDescription("Desc", "")).toBe("Desc");
  });

  it("normalizes legacy Assimilação sheets without pendingAssimilationDraws or lostToAssimilation", () => {
    const legacy = normalizeAssimilacaoData({
      mutations: [
        { id: "m1", name: "Inop", category: "inoportuna", cardCode: "2♠", rank: 1, pressures: 10, description: "x" },
      ],
    });
    expect(legacy.pendingAssimilationDraws).toEqual({
      evolutiva: 0,
      adaptativa: 0,
      inoportuna: 0,
      singular: 0,
    });
    expect(legacy.lostToAssimilation).toBe(true);
  });

  it("applies Assimilação resource deltas and mutation pressures within bounds", () => {
    let data = createDefaultAssimilacaoData();
    data = applyAssimilacaoResourceDelta(data, "healthDamage", 5);
    expect(data.healthDamage).toBe(5);
    data = applyAssimilacaoResourceDelta(data, "determinationLevel", -3);
    expect(data.determinationLevel).toBe(6);
    expect(data.assimilationLevel).toBe(4);
    expect(data.determinationPoints).toBe(6);

    data = {
      ...data,
      mutations: [
        {
          id: "mut-1",
          name: "Garras",
          category: "inoportuna",
          cardCode: "2S",
          rank: 1,
          pressures: 2,
          description: "Teste",
        },
      ],
    };
    data = applyAssimilacaoMutationPressure(data, "mut-1", 3);
    expect(data.mutations[0].pressures).toBe(5);
    data = applyAssimilacaoMutationPressure(data, "mut-1", -20);
    expect(data.mutations[0].pressures).toBe(0);
  });
});

describe("manifestação por habilidade", () => {
  it("preserva a região, a aparência e o estágio legado ao evoluir em ambos os fluxos", () => {
    const card = ASSIMILACAO_MUTATIONS_CATALOG.find((entry) => entry.cardCode === "A♥")!;
    const sheet = {
      ...createDefaultAssimilacaoData(),
      mutationBudget: { A: 3, B: 0, C: 0 },
      mutations: [{
        ...card,
        rank: 2,
        pressures: 0,
        anatomicalZone: "legs" as const,
        appearanceNote: "Veios escuros atrás do joelho",
      }],
    };
    expect(resolveManifestation(sheet, { type: "acquire", code: card.cardCode, level: 1 })).toBe(sheet);

    const pick = { code: card.cardCode, level: 3 };
    const manifestation = resolveManifestation(sheet, { type: "acquire", ...pick });
    const symbiosis = applySymbiosisCommit(sheet, sheet.mutationBudget, [pick]);
    for (const result of [manifestation, symbiosis]) {
      expect(normalizeAssimilacaoData(result).mutations[0]).toMatchObject({
        anatomicalZone: "legs",
        appearanceNote: "Veios escuros atrás do joelho",
        acquiredLevels: [1, 2, 3],
        rank: 3,
      });
    }
  });

  it("abre fichas antigas no Corpo A e normaliza notas curtas por mutação", () => {
    expect(normalizeAssimilacaoData({}).anatomyBody).toBe("a");
    expect(normalizeAssimilacaoData({ anatomyBody: "beta" }).anatomyBody).toBe("a");
    const result = normalizeAssimilacaoData({
      anatomyBody: "b",
      mutations: [
        { name: "Garras", description: "", appearanceNote: "a".repeat(200) },
        { name: "Olhos", description: "", appearanceNote: 42 },
      ],
    });
    expect(result.anatomyBody).toBe("b");
    expect(result.mutations[0].appearanceNote).toHaveLength(ASSIMILACAO_APPEARANCE_NOTE_MAX_LENGTH);
    expect(result.mutations[1]).not.toHaveProperty("appearanceNote");
  });

  it("preserva a mão ao recarregar e aceita uma habilidade independente apenas uma vez", () => {
    const sheet = createDefaultAssimilacaoData();
    const pending = resolveAssimilationTestOutcome(sheet, {sucesso: 3, adaptacao: 1, pressao: 0}).nextData;
    const hand = normalizeAssimilacaoData(resolveManifestation(pending, {type:"draw"}, () => 0));
    expect(hand.mutations).toEqual([]);
    expect(hand.mutationHand).toHaveLength(4);
    expect(hand.mutationBudget).toEqual({A:3,B:1,C:0});
    const acquired = resolveManifestation(hand, {type:"acquire",code:"A♥",level:3});
    expect(acquired.mutations[0].acquiredLevels).toEqual([3]);
    expect(acquired.mutationBudget).toEqual({A:0,B:1,C:0});
    expect(resolveManifestation(acquired, {type:"acquire",code:"A♥",level:3})).toBe(acquired);
    const passed = resolveManifestation(acquired, {type:"pass",code:"A♦"});
    expect(passed.passedMutationCards).toContain("A♦");
    expect(resolveManifestation(passed, {type:"restore",code:"A♦"}).passedMutationCards).toEqual([]);
  });

  it("exige o nível mínimo e os símbolos exatos, inclusive nas Singulares", () => {
    const sheet = {...createDefaultAssimilacaoData(), assimilationLevel:2, mutationHand:["A♥","A♣"], mutationBudget:{A:4,B:0,C:0}};
    expect(resolveManifestation(sheet, {type:"acquire",code:"A♥",level:4})).toBe(sheet);
    expect(resolveManifestation(sheet, {type:"acquire",code:"A♣",level:1})).toBe(sheet);
    const ready = {...sheet, mutationBudget:{A:1,B:1,C:0}};
    const acquired = resolveManifestation(ready, {type:"acquire",code:"A♣",level:1});
    expect(acquired.mutationBudget).toEqual({A:0,B:0,C:0});
    expect(acquired.mutationHand).toEqual([]);
  });

  it("mantém o catálogo completo e livre de resíduos de licenciamento", () => {
    expect(ASSIMILACAO_MUTATIONS_CATALOG.flatMap(card => card.levels)).toHaveLength(273);
    for (const card of ASSIMILACAO_MUTATIONS_CATALOG) {
      expect(card.levels).toHaveLength(card.category === "singular" ? 3 : 6);
      expect(JSON.stringify(card)).not.toMatch(/@|(?:liberado|licenciado) para|PÁGINA\s*\d|---|dO\(a\)/);
    }
  });
});

describe("carteira de símbolos do Ritual da Simbiose", () => {
  it("gasta exatamente os símbolos ao selecionar e devolve ao desmarcar", () => {
    const initial = { A: 3, B: 1, C: 0 };
    const afterOne = computeWalletAfterPicks(initial, [{ code: "A♥", level: 1 }]);
    expect(afterOne.valid).toBe(true);
    expect(afterOne.budget).toEqual({ A: 2, B: 1, C: 0 });

    const afterTwo = computeWalletAfterPicks(initial, [
      { code: "A♥", level: 1 },
      { code: "A♥", level: 2 },
    ]);
    expect(afterTwo.valid).toBe(true);
    expect(afterTwo.budget).toEqual({ A: 0, B: 1, C: 0 });

    // Desmarcar o nível 1 devolve 1 Joaninha
    const afterUndo = computeWalletAfterPicks(initial, [{ code: "A♥", level: 2 }]);
    expect(afterUndo.valid).toBe(true);
    expect(afterUndo.budget).toEqual({ A: 1, B: 1, C: 0 });
  });

  it("bloqueia enquanto há opção comprável e libera automaticamente no anti-deadlock", () => {
    const cards = drawSymbiosisCards({ A: 1, B: 0, C: 0 }, 0, [], () => 0);
    expect(cards.length).toBe(1);
    const card = cards[0];

    // Com A: 1 disponível e Nv. 1 livre (custo A, mínimo 1), deve exigir gastar
    expect(hasAffordableOption(cards, { A: 1, B: 0, C: 0 }, 1, [], [])).toBe(true);

    // Se Nv. 1 já foi selecionado/adquirido e o resto custa >= AA ou exige Assimilação maior,
    // sobrar A: 1 sem opção compatível libera o anti-deadlock (false)
    const afterNv1 = hasAffordableOption(
      cards,
      { A: 1, B: 0, C: 0 },
      1,
      [],
      [{ code: card.cardCode, level: 1 }]
    );
    expect(afterNv1).toBe(false);
  });

  it("aplica todas as mutações selecionadas ao concluir a Simbiose", () => {
    const sheet = {
      ...createDefaultAssimilacaoData(),
      assimilationLevel: 3,
      purposes: [
        { id: "p1", text: "Sobreviver", type: "pessoal" as const, state: "ativo" as const },
      ],
    };
    const next = applySymbiosisCommit(
      sheet,
      { A: 2, B: 0, C: 0 },
      [{ code: "A♥", level: 2 }],
      { useClarity: true }
    );
    expect(next.mutations).toHaveLength(1);
    expect(next.mutations[0].cardCode).toBe("A♥");
    expect(next.mutations[0].acquiredLevels).toEqual([2]);
    expect(next.purposes[0].state).toBe("clareza");
    expect(next.pendingAssimilationDraws).toEqual({
      evolutiva: 0,
      adaptativa: 0,
      inoportuna: 0,
      singular: 0,
    });
  });
});

describe("Habilidades independentes · livro base, p. 124", () => {
  const sheet = {
    ...createDefaultAssimilacaoData(),
    assimilationLevel: 3,
    mutationHand: ["7♥", "3♣", "2♠"],
    mutationBudget: { A: 6, B: 1, C: 2 },
  };
  it("adquire Perfeccionista diretamente e mantém a escolha ao baixar a Assimilação", () => {
    const third = resolveManifestation(sheet, {type:"acquire",code:"7♥",level:3});
    expect(third.mutations[0].acquiredLevels).toEqual([3]);
    expect(third.mutationBudget.A).toBe(3);
    expect(resolveManifestation(third,{type:"acquire",code:"7♥",level:4})).toBe(third);
    const fourth = resolveManifestation(sheet,{type:"acquire",code:"7♥",level:4});
    const both = resolveManifestation(fourth,{type:"acquire",code:"7♥",level:2});
    const lower = normalizeAssimilacaoData({...both,determinationLevel:9,assimilationLevel:1});
    expect(lower.mutations[0].acquiredLevels).toEqual([2,4]);
    const corrected = resolveManifestation(lower,{type:"unmark",code:"7♥",level:2});
    expect(corrected.mutations[0].acquiredLevels).toEqual([4]);
    expect(corrected.mutationBudget).toEqual(lower.mutationBudget);
  });
  it("não apaga Pressões ao desmarcar, nem inventa a primeira habilidade ao reabrir", () => {
    const acquired = resolveManifestation(sheet,{type:"acquire",code:"2♠",level:2});
    const corrected = resolveManifestation(acquired,{type:"unmark",code:"2♠",level:2});
    expect(normalizeAssimilacaoData(corrected).mutations[0]).toMatchObject({acquiredLevels:[],pressures:2});
    expect(corrected.mutationBudget.C).toBe(0);
    expect(resolveManifestation(corrected,{type:"acquire",code:"2♠",level:2})).toBe(corrected);
    expect(resolveManifestation(sheet,{type:"acquire",code:"3♣",level:4})).toBe(sheet);
    expect(resolveManifestation(sheet,{type:"acquire",code:"3♣",level:3}).mutations[0].acquiredLevels).toEqual([3]);
  });
});
