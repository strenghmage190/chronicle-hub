import { describe, expect, it } from "vitest";
import { EMPTY_REFUGE_SECTOR, refugeConnections, refugeRoadAccess } from "@/lib/map/refugeMap";
import type { CampaignMapHex } from "@/lib/v5/types";
import { emptyCargo } from "./expedition";
import { createDefaultGroupSheet, type AssimilacaoBuilding } from "./groupSheet";
import { simulateRefugeCycle, refugeAdjacency } from "./refugeCycle";
import type { RefugeWorker } from "./refugeWorkers";

function building(id: string, name: string, hexQ: number, hexR: number, built = true): AssimilacaoBuilding {
  return { id, name, hexQ, hexR, built, level: 1, category: "recursos", cost: 0, effect: "" };
}

function worker(id: string, role: RefugeWorker["role"], buildingId: string, patch: Partial<RefugeWorker> = {}): RefugeWorker {
  return { id, name: id, role, buildingId, npcId: null, sourceHexKey: null, status: "healthy",
    expeditionId: null, skillBonus: 0, ...patch };
}

describe("planta do Refúgio", () => {
  it("liga estradas ao pátio e rios somente aos vizinhos contíguos", () => {
    const road = { ...EMPTY_REFUGE_SECTOR, hasRoad: true };
    const river = { ...EMPTY_REFUGE_SECTOR, hasRiver: true };
    const tiles = { "1_0": road, "2_0": road, "-2_0": { ...road, hasRiver: true }, "-2_1": river };
    expect([...refugeRoadAccess(tiles)]).toEqual(["0_0", "1_0", "2_0"]);
    expect(refugeConnections(tiles, -2, 0, "hasRiver").map((tile) => tile.key)).toEqual(["-2_1"]);
    expect(refugeAdjacency(building("dep", "Depósito", 2, 0), tiles, [], refugeRoadAccess(tiles))).toEqual(["Acesso fácil"]);
  });
});

describe("virada de dia do Refúgio", () => {
  it("irrigação e trabalho mudam o saldo e obras só produzem no ciclo seguinte", () => {
    const sheet = createDefaultGroupSheet("mesa", "assimilacao");
    sheet.assimilacao.reserveBreakdown = emptyCargo();
    sheet.assimilacao.buildings = [
      building("well", "Poço", 1, 0),
      building("garden", "Horta", 1, -1),
      building("work", "Oficina", 2, -1, false),
    ];
    sheet.assimilacao.projects = [{ id: "work", title: "Oficina", current: 2, max: 3 }];
    sheet.assimilacao.workers = [worker("ana", "farmer", "garden"), worker("bia", "builder", "work")];
    const forecast = simulateRefugeCycle(sheet, { "1_0": { ...EMPTY_REFUGE_SECTOR, hasRiver: true } }, []);
    expect(forecast.production).toMatchObject({ water: 3, plants: 3 });
    expect(forecast.reserves).toMatchObject({ water: 1, plants: 1 });
    expect(forecast.next.buildings.find((item) => item.id === "work")?.built).toBe(true);
    expect(forecast.next.projects).toEqual([]);
    expect(sheet.assimilacao.projects[0].current).toBe(2);
  });

  it("simula escassez, override, atendimento local e bloqueio de trabalhador em expedição", () => {
    const sheet = createDefaultGroupSheet("mesa", "assimilacao");
    sheet.assimilacao.reserveBreakdown = emptyCargo();
    sheet.assimilacao.buildings = [building("garden", "Horta", 1, 0), building("med", "Enfermaria", 1, -1)];
    sheet.assimilacao.workers = [
      worker("gael", "farmer", "garden", { expeditionId: "campo" }),
      worker("lia", "medic", "med"),
      worker("ton", "idle", "med", { status: "injured" }),
      worker("mia", "idle", "garden", { status: "sick" }),
    ];
    const result = simulateRefugeCycle(sheet, {}, [], { reserves: { water: 2 } });
    expect(result).toMatchObject({ waterMissing: 0, foodMissing: 2, production: { plants: 0 } });
    expect(result.next.stats.morale.current).toBe(sheet.assimilacao.stats.morale.current - 1);
    expect(result.next.workers.map(({ status }) => status)).toEqual(["healthy", "tired", "healthy", "sick"]);
    const paused = simulateRefugeCycle(sheet, {}, [], { skipWork: true, reserves: { water: 2, plants: 2 } });
    expect(paused.next.workers[2].status).toBe("injured");
    expect(paused.foodMissing).toBe(0);
  });

  it("aplica uma vigília por ciclo e respeita o teto de Defesa", () => {
    const sheet = createDefaultGroupSheet("mesa", "assimilacao");
    sheet.assimilacao.stats.defense = { current: 0, max: 1 };
    sheet.assimilacao.buildings = [building("tower", "Torre de Vigia", 1, 0)];
    sheet.assimilacao.workers = [worker("vigia", "guard", "tower")];
    const result = simulateRefugeCycle(sheet, {}, []);
    expect(result.next.stats.defense.current).toBe(1);
    expect(simulateRefugeCycle({ ...sheet, assimilacao: result.next }, {}, []).next.stats.defense.current).toBe(1);
  });

  it("consome recurso do setor externo e recusa um destino perigoso ou esgotado", () => {
    const sheet = createDefaultGroupSheet("mesa", "assimilacao");
    sheet.assimilacao.buildings = [building("hunt", "Posto de Caça", 1, 0)];
    sheet.assimilacao.workers = [worker("rui", "hunter", "hunt", { sourceHexKey: "2_-1" })];
    const sector: CampaignMapHex = { id: "2_-1", campaignId: "mesa", mapId: "player_map", q: 2, r: -1,
      name: "Pinhal", biome: "forest", certainty: "confirmed", danger: "caution", looted: false, resources: { animals: "available" }, notes: "", createdBy: null };
    expect(simulateRefugeCycle(sheet, {}, [sector]).depleted.get("2_-1")).toEqual({ animals: "scarce" });
    const second = simulateRefugeCycle(sheet, {}, [{ ...sector, resources: { animals: "scarce" } }]);
    expect(second.production.animals).toBe(1);
    expect(second.depleted.get("2_-1")).toEqual({ animals: "depleted" });
    expect(simulateRefugeCycle(sheet, {}, [{ ...sector, danger: "dangerous" }]).production.animals).toBe(0);
  });
});
