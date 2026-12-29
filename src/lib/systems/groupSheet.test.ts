import { describe, expect, it } from "vitest";
import {
  applyNumericDelta,
  ASSIMILACAO_BUILDING_CATALOG, startRefugeBuilding, advanceRefugeProject, remainingGroupHealth,
  applyProjectStep,
  applyRefugioStatDelta,
  calculateCoterieSpentPoints,
  calculateRefugioDependents,
  calculateRefugioSpentPoints,
  createDefaultGroupSheet,
  editRefugeBuilding,
  generateRefugeHexCoords,
  getChasseHuntingDifficulty,
  normalizeGroupSheet,
  normalizeOrdemBaseData,
  normalizeBeyondersGroupData,
  normalizeEtmosGroupData,
  placeRefugeBuilding,
  refugeRingRadius,
  resolveRefugeHexAssignments,
  toggleBoonStatus,
  type GroupBoon,
  type GroupProjectItem,
} from "./groupSheet";

describe("groupSheet helpers", () => {
  it("keeps each refuge's territorial position independent of its blueprint", () => {
    const sheet = createDefaultGroupSheet("campaign", "assimilacao", "outpost");
    sheet.assimilacao.mapPosition = { q: -8, r: 4 };
    const loaded = normalizeGroupSheet(sheet, "campaign", "assimilacao", "outpost");
    expect(loaded.assimilacao.mapPosition).toEqual({ q: -8, r: 4 });
    expect(normalizeGroupSheet(null, "campaign", "assimilacao").assimilacao.mapPosition).toBeUndefined();
  });

  it("creates system-specific defaults", () => {
    const vampire = createDefaultGroupSheet("c1", "vtm_v5");
    expect(vampire.name).toBe("Coterie sem Nome");
    expect(vampire.allowPlayerEdit).toBe(true);
    expect(vampire.vampire.backgrounds.length).toBeGreaterThanOrEqual(5);

    const assim = createDefaultGroupSheet("c2", "assimilacao");
    expect(assim.name).toBe("Refúgio sem Nome");
    expect(assim.assimilacao.stats.population).toEqual({ current: 2, max: 4 });
    expect(assim.assimilacao.creationPointsTotal).toBe(12);

    const ordem = createDefaultGroupSheet("c3", "ordem_paranormal");
    expect(ordem.team.rankOrTier).toBe("Recruta");
    expect(ordem.team.resources.length).toBe(3);
  });

  it("normalizes partial data and clamps out-of-range values", () => {
    const normalized = normalizeGroupSheet(
      {
        name: "Torre Rubra",
        allowPlayerEdit: false,
        vampire: {
          coterieType: "Cérberos",
          coteriePointsTotal: 4,
          havenDots: 1,
          domain: { chasse: 9, lien: -2, portillon: 3 },
          backgrounds: [{ id: "1", name: "Aliados", dots: 7 }],
          meritsAndFlaws: [],
          boons: [],
        },
      },
      "c1",
      "vtm_v5"
    );

    expect(normalized.name).toBe("Torre Rubra");
    expect(normalized.allowPlayerEdit).toBe(false);
    expect(normalized.vampire.domain).toEqual({ chasse: 5, lien: 0, portillon: 3 });
    expect(normalized.vampire.backgrounds[0]?.dots).toBe(5);
  });

  it("clamps numeric deltas within bounds", () => {
    expect(applyNumericDelta(4, 3, 0, 5)).toBe(5);
    expect(applyNumericDelta(1, -4, 0, 5)).toBe(0);
    expect(applyNumericDelta(2, 1, 0, 5)).toBe(3);
  });

  it("updates project progress and marks completed when reaching max", () => {
    const projects: GroupProjectItem[] = [
      { id: "p1", title: "Muro Norte", current: 4, max: 5, completed: false },
      { id: "p2", title: "Cisterna", current: 1, max: 3, completed: false },
    ];

    const advanced = applyProjectStep(projects, "p1", 1);
    expect(advanced[0]).toMatchObject({ current: 5, max: 5, completed: true });
    expect(advanced[1]).toMatchObject({ current: 1, max: 3, completed: false });

    const reverted = applyProjectStep(advanced, "p1", -2);
    expect(reverted[0]).toMatchObject({ current: 3, max: 5, completed: false });
  });

  it("toggles boon status between active and settled", () => {
    const boons: GroupBoon[] = [
      {
        id: "b1",
        debtor: "Marcus",
        creditor: "Xerife",
        type: "minor",
        reason: "Silêncio na Elysium",
        status: "active",
      },
    ];

    const settled = toggleBoonStatus(boons, "b1");
    expect(settled[0]?.status).toBe("settled");

    const reopened = toggleBoonStatus(settled, "b1");
    expect(reopened[0]?.status).toBe("active");
  });

  it("handles Assimilacao Refugio stats, dependents and spent points", () => {
    const sheet = createDefaultGroupSheet("c2", "assimilacao");
    expect(calculateRefugioDependents(12)).toBe(2);
    expect(calculateRefugioDependents(5)).toBe(0);

    const raised = applyRefugioStatDelta(sheet.assimilacao.stats, "population", "current", 5);
    expect(raised.population).toEqual({ current: 4, max: 4 });

    const loweredMax = applyRefugioStatDelta(raised, "population", "max", -2);
    expect(loweredMax.population).toEqual({ current: 2, max: 2 });

    const spent = calculateRefugioSpentPoints({
      ...sheet.assimilacao,
      buildings: [
        {
          id: "b1",
          name: "Fonte de Água",
          category: "recursos",
          cost: 2,
          level: 1,
          effect: "Água",
          built: true,
        },
      ],
    });
    // default stats sum = 2+2+1+1+3+1 = 10, + building cost 2 = 12
    expect(spent).toBe(12);
  });

  it("calculates V5 Coterie Chasse difficulty and spent points", () => {
    expect(getChasseHuntingDifficulty(0)).toBeNull();
    expect(getChasseHuntingDifficulty(1)).toBe(6);
    expect(getChasseHuntingDifficulty(3)).toBe(4);
    expect(getChasseHuntingDifficulty(5)).toBe(2);

    const vampire = createDefaultGroupSheet("c1", "vtm_v5");
    const spent = calculateCoterieSpentPoints({
      ...vampire.vampire,
      havenDots: 2,
      domain: { chasse: 2, lien: 1, portillon: 1 },
      meritsAndFlaws: [
        { id: "m1", name: "Biblioteca", kind: "merit", dots: 2 },
        { id: "f1", name: "Assombrado", kind: "flaw", dots: 1 },
      ],
    });
    // domain (4) + haven (2) + merit (2) - flaw (1) = 7
    expect(spent).toBe(7);
  });
});

describe("economia e obras do Refúgio", () => {
  const wall = ASSIMILACAO_BUILDING_CATALOG.find(b => b.category === "defesa")!;
  const initial = () => createDefaultGroupSheet("mesa", "assimilacao").assimilacao;

  it("reserva os pontos imediatamente, promove a obra e aplica o teto uma única vez", () => {
    const data = initial();
    const started = startRefugeBuilding(data, wall, "muro", "points");
    expect(started.projects[0]).toMatchObject({current: 0, max: 3});
    expect(started.buildings[0].built).toBe(false);
    expect(calculateRefugioSpentPoints(started)).toBe(12);
    expect(() => startRefugeBuilding(started, wall, "segundo", "points")).toThrow("Faltam 2 pts");
    const next = advanceRefugeProject(started, "muro", 2);
    expect(next.stats.defense).toEqual(data.stats.defense);
    const done = advanceRefugeProject(next, "muro", 1);
    expect(done.projects).toHaveLength(0);
    expect(done.buildings[0].built).toBe(true);
    expect(done.stats.defense.max).toBe(data.stats.defense.max + 1);
    expect(calculateRefugioSpentPoints(done)).toBe(12);
    expect(() => advanceRefugeProject(done, "muro", 1)).toThrow();
  });

  it("cobra os materiais exatos e mantém os pontos livres ao concluir", () => {
    const data = initial();
    expect(() => startRefugeBuilding(data, wall, "muro", "supplies")).toThrow(/Madeira/);
    data.reserveBreakdown.wood = 3;
    data.reserveBreakdown.minerals = 1;
    const started = startRefugeBuilding(data, wall, "muro", "supplies");
    const done = advanceRefugeProject(started, "muro", 3);
    expect(done.reserveBreakdown).toMatchObject({wood: 1, minerals: 0});
    expect(calculateRefugioSpentPoints(done)).toBe(calculateRefugioSpentPoints(data));
  });

  it("recupera uma estrutura antiga em obra para a lista de projetos", () => {
    const sheet = createDefaultGroupSheet("mesa","assimilacao");
    sheet.assimilacao.buildings.push({...wall, id: "legado", built: false});
    const normalized = normalizeGroupSheet(sheet, "mesa","assimilacao");
    expect(normalized.assimilacao.projects[0].id).toBe("legado");
    expect(advanceRefugeProject(normalized.assimilacao, "legado", 3).buildings).toHaveLength(1);
  });

  it("encerra um projeto legado sem reaplicar o benefício de uma construção instalada", () => {
    const data = createDefaultGroupSheet("mesa", "assimilacao").assimilacao;
    data.buildings.push({ ...wall, id: "muro", built: true, appliedBonus: 1 });
    data.projects.push({ id: "muro", title: wall.name, current: 2, max: 3 });

    const done = advanceRefugeProject(data, "muro", 1);
    expect(done.projects).toEqual([]);
    expect(done.stats).toEqual(data.stats);
    expect(done.buildings).toEqual(data.buildings);
  });

  it("mostra saúde restante no refúgio para personagens ilesos, feridos e incapacitados", () => {
    expect([0, 7, 24, 30].map(damage => remainingGroupHealth(24, damage))).toEqual([24, 17, 0, 0]);
  });

  it("gera anel hexagonal escalável e posiciona construções sem sobrepor (0, 0)", () => {
    expect(refugeRingRadius(2, [])).toBe(2);
    expect(refugeRingRadius(9, [])).toBe(3);
    expect(refugeRingRadius(15, [])).toBe(4);

    expect(generateRefugeHexCoords(2)).toHaveLength(19);

    const data = initial();
    data.buildings.push({ ...wall, id: "b1", built: true });
    data.buildings.push({ ...wall, id: "b2", name: "Horta", category: "recursos", built: false });

    const placed = placeRefugeBuilding(data, "b1", 1, -1);
    expect(placed.buildings.find((b) => b.id === "b1")).toMatchObject({ hexQ: 1, hexR: -1 });
    expect(() => placeRefugeBuilding(placed, "b1", 0, 0)).toThrow(/Núcleo/);

    const map = resolveRefugeHexAssignments(placed.buildings, generateRefugeHexCoords(2));
    expect(map.get("0_0")).toBeUndefined();
    expect(map.get("1_-1")?.id).toBe("b1");
    expect([...map.values()].map((b) => b.id)).not.toContain("b2");
    expect(() => placeRefugeBuilding(placed, "b2", 1, -1)).toThrow(/Já existe/);
    expect(() => placeRefugeBuilding(placed, "b2", 2, 2)).toThrow(/fora da planta/);
    expect(refugeRingRadius(2, [{ ...placed.buildings[0], hexQ: 3, hexR: 0 }])).toBe(3);

    const moved = placeRefugeBuilding(placed, "b1", -2, 1);
    expect(resolveRefugeHexAssignments(moved.buildings, generateRefugeHexCoords(2)).has("1_-1")).toBe(false);
  });

  it("persiste expansão de borda, limita refugeRadius e limpa obra/moradores ao demolir", () => {
    const data = initial();
    data.buildings.push({ ...wall, id: "b1", built: false, hexQ: 1, hexR: 0 });
    data.projects.push({ id: "b1", title: "Muralha", current: 1, max: 3 });
    data.workers = [
      { id: "w1", npcId: null, name: "Ana", role: "builder", buildingId: "b1", sourceHexKey: null, status: "healthy", expeditionId: null, skillBonus: 0 },
    ];

    expect(refugeRingRadius(2, [], 5)).toBe(5);

    const onEdge = placeRefugeBuilding(data, "b1", 2, 0);
    expect(onEdge.refugeRadius).toBe(3);

    const demolished = editRefugeBuilding(onEdge, "b1", "remove");
    expect(demolished.buildings).toHaveLength(0);
    expect(demolished.projects).toHaveLength(0);
    expect(demolished.workers?.[0]).toMatchObject({ buildingId: null, role: "idle", sourceHexKey: null });

    const normalized = normalizeGroupSheet({ assimilacao: { ...initial(), refugeRadius: 99 } }, "c1", "assimilacao", "main");
    expect(normalized.assimilacao.refugeRadius).toBe(8);
  });

  it("normaliza Base da Ordo Realitas preservando team legado sem campos extras", () => {
    const legacy = createDefaultGroupSheet("c-ordem", "ordem_paranormal");
    legacy.team.rankOrTier = "Agente Especial";
    legacy.team.contactsAndLeads = "Veríssimo · Sala 4";
    const base = normalizeOrdemBaseData(legacy);
    expect(base.rankOrTier).toBe("Agente Especial");
    expect(base.contactsAndLeads).toBe("Veríssimo · Sala 4");
    expect(base.creditTier).toBe("Baixo (Cat. I)");
    expect(base.operations).toEqual([]);
    expect(base.facilities).toEqual([]);
    expect(base.resources).toHaveLength(3);
  });

  it("normaliza Organização / Clube de Tarô preservando team legado sem mutar", () => {
    const legacy = createDefaultGroupSheet("c-bey", "beyonders");
    legacy.team.rankOrTier = "Sociedade da Névoa";
    legacy.team.contactsAndLeads = "Sra. Daly · Backlund";
    const snapshot = structuredClone(legacy);

    const org = normalizeBeyondersGroupData(legacy);
    expect(legacy).toEqual(snapshot);
    expect(org.rankOrTier).toBe("Sociedade da Névoa");
    expect(org.contactsAndLeads).toBe("Sra. Daly · Backlund");
    expect(org.headquarters).toBe("");
    expect(org.tarotSeats).toEqual([]);
    expect(org.sealedArtifacts).toEqual([]);
    expect(org.meetingLogs).toEqual([]);
  });

  it("normaliza Santuário de Etmos preservando team legado sem mutar", () => {
    const legacy = createDefaultGroupSheet("c-etmos", "etmos");
    legacy.team.rankOrTier = "Casa da Encruzilhada";
    legacy.team.contactsAndLeads = "Dona Ivone · Beco 7";
    const snapshot = structuredClone(legacy);

    const sanctuary = normalizeEtmosGroupData(legacy);
    expect(legacy).toEqual(snapshot);
    expect(sanctuary.sanctuaryRank).toBe("Casa da Encruzilhada");
    expect(sanctuary.sanctuaryWorld).toBe("Fronteira");
    expect(sanctuary.contactsAndLeads).toBe("Dona Ivone · Beco 7");
    expect(sanctuary.portals).toEqual([]);
    expect(sanctuary.localCharms).toEqual([]);
  });
});
