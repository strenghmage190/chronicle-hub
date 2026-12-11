import { hexDistance, hexKey, hexNeighbors } from "@/lib/map/hexGrid";
import { refugeRoadAccess, type RefugeSectors } from "@/lib/map/refugeMap";
import type { CampaignMapHex, MapHexResourceStatus } from "@/lib/v5/types";
import {
  advanceRefugeProject, applyRefugioStatDelta, calculateRefugioDependents, clampGroupMetric, refugeRingRadius,
  type AssimilacaoBuilding, type GroupSheetData, type RefugioReserveBreakdown,
} from "./groupSheet";
import { emptyCargo } from "./expedition";
import type { RefugeRole, RefugeWorker } from "./refugeWorkers";

export type RefugeCycleOverrides = {
  skipWork?: boolean;
  reserves?: Partial<RefugioReserveBreakdown>;
};
type ExternalResource = "animals" | "wood";
export type RefugeGathering = Map<string, Partial<Record<ExternalResource, MapHexResourceStatus>>>;

const ACTIVITIES = [
  { key: "well", role: "keeper", label: "Abastecimento de água", name: /fonte de agua|cisterna|poco/ },
  { key: "garden", role: "farmer", label: "Cultivo de plantas", name: /horta|estufa/ },
  { key: "hunt", role: "hunter", label: "Caça", name: /posto de caca|armadilha/ },
  { key: "wood", role: "gatherer", label: "Madeira", name: /serraria|lenheiro/ },
  { key: "mine", role: "gatherer", label: "Minerais", name: /garimpo|posto de sucata/ },
  { key: "compost", role: "gatherer", label: "Compostagem", name: /compostagem|laboratorio/ },
  { key: "infirmary", role: "medic", label: "Atendimento", name: /enfermaria/ },
  { key: "workshop", role: "artisan", label: "Apoio às obras", name: /oficina/ },
  { key: "watch", role: "guard", label: "Vigília", name: /torre de vigia|muralha|palicada/ },
  { key: "housing", role: "idle", label: "Capacidade de abrigo", name: /dormitorio|barraca|alojamento/ },
] as const satisfies readonly { key: string; role: RefugeRole; label: string; name: RegExp }[];

export function refugeActivity(building: AssimilacaoBuilding) {
  const name = building.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return ACTIVITIES.find((activity) => activity.name.test(name));
}

export function refugeBuildingKey(building: AssimilacaoBuilding) {
  if (building.hexQ == null || building.hexR == null) return null;
  const key = hexKey(building.hexQ, building.hexR);
  return key === "0_0" ? null : key;
}

export function canGatherInHex(hex: CampaignMapHex, resource: ExternalResource) {
  return (hex.q !== 0 || hex.r !== 0) && hex.certainty === "confirmed" && !hex.looted &&
    (hex.danger === "safe" || hex.danger === "caution") &&
    (hex.resources[resource] === "available" || hex.resources[resource] === "scarce");
}

export function refugeAdjacency(
  building: AssimilacaoBuilding, sectors: RefugeSectors, buildings: AssimilacaoBuilding[], access: ReadonlySet<string>, radius?: number,
) {
  const key = refugeBuildingKey(building);
  const type = refugeActivity(building)?.key;
  if (!key) return [];
  const neighbors = hexNeighbors(building.hexQ!, building.hexR!);
  const sector = sectors[key];
  const nearWater = neighbors.some((neighbor) =>
    sectors[neighbor.key]?.refugeTerrain === "water" || sectors[neighbor.key]?.hasRiver ||
    buildings.some((other) => other.built && refugeActivity(other)?.key === "well" && refugeBuildingKey(other) === neighbor.key)
  );
  const tags: string[] = [];
  if (type === "garden" && (sector?.refugeTerrain === "fertile" || nearWater || sector?.hasRiver || sector?.refugeTerrain === "water")) {
    tags.push("Irrigada");
  }
  if (type === "watch" && ((radius !== undefined && hexDistance({ q: 0, r: 0 }, { q: building.hexQ!, r: building.hexR! }) === radius) || sector?.hasRoad || sector?.fortification && sector.fortification !== "none" ||
    neighbors.some((neighbor) => sectors[neighbor.key]?.hasRoad || sectors[neighbor.key]?.fortification && sectors[neighbor.key].fortification !== "none"))) {
    tags.push("Cobertura de entrada");
  }
  if ((type === "workshop" || /depósito|celeiro/i.test(building.name)) && access.has(key)) tags.push("Acesso fácil");
  return tags;
}

function workerCanWork(worker: RefugeWorker) {
  return !worker.expeditionId && (worker.status === "healthy" || worker.status === "tired");
}

export function simulateRefugeCycle(
  sheet: GroupSheetData,
  allSectors: RefugeSectors,
  macroHexes: CampaignMapHex[],
  overrides: RefugeCycleOverrides = {},
) {
  const data = sheet.assimilacao;
  const workers = data.workers ?? [];
  const radius = refugeRingRadius(data.stats.population.current, data.buildings);
  const sectors = Object.fromEntries(Object.entries(allSectors).filter(([key]) => {
    const [q, r] = key.split("_").map(Number);
    return hexDistance({ q: 0, r: 0 }, { q, r }) <= radius;
  }));
  const production = emptyCargo();
  const consumed = emptyCargo();
  const adjustments = emptyCargo();
  const stock = { ...data.reserveBreakdown };
  const depleted: RefugeGathering = new Map();
  const reports: string[] = [];
  const projects: { name: string; current: number; max: number }[] = [];
  const healed = new Set<string>();
  const roadAccess = refugeRoadAccess(sectors);
  const targets = new Map(macroHexes.map((hex) => [hexKey(hex.q, hex.r), hex]));
  let progressed = data;
  let composters = 0;
  const medicalSlots = new Set<string>();
  let workshopSupport = 0;
  let watch = false;

  function produce(key: keyof RefugioReserveBreakdown, amount: number) {
    production[key] += amount;
    stock[key] += amount;
  }

  if (!overrides.skipWork) {
    for (const building of data.buildings) {
      const key = refugeBuildingKey(building);
      const activity = refugeActivity(building);
      if (!building.built || !key || !activity) continue;
      const staff = workers.filter((worker) => worker.buildingId === building.id && worker.role === activity.role && workerCanWork(worker));
      if (activity.key !== "well" && !staff.length) continue;
      const sector = sectors[key];
      const neighbors = hexNeighbors(building.hexQ!, building.hexR!);
      const forest = sector?.refugeTerrain === "woods" || neighbors.some(({ key: neighbor }) => sectors[neighbor]?.refugeTerrain === "woods");
      const mineralTile = sector?.refugeTerrain === "stone" || sector?.refugeTerrain === "ruin";
      const bonus = staff.some((worker) => worker.skillBonus > 0) ? 1 : 0;
      const tags = refugeAdjacency(building, sectors, data.buildings, roadAccess, radius);
      switch (activity.key) {
        case "well":
          produce("water", 2 + Number(staff.length > 0) + Number(sector?.refugeTerrain === "water" || sector?.hasRiver === true) + bonus);
          break;
        case "garden":
          produce("plants", 2 * building.level + Number(tags.includes("Irrigada")) + bonus);
          break;
        case "hunt":
        case "wood": {
          const resource = activity.key === "hunt" ? "animals" : "wood";
          const worker = staff.find((member) => member.sourceHexKey) ?? staff[0];
          let amount = 2 + Number(forest) + bonus + Number(resource === "animals" && building.level >= 2);
          if (worker.sourceHexKey) {
            const target = targets.get(worker.sourceHexKey);
            const change = depleted.get(worker.sourceHexKey) ?? {};
            if (!target || !canGatherInHex(target, resource) || change[resource] === "depleted") {
              reports.push(`${building.name} ficou sem fonte externa disponível.`);
              break;
            }
            const remaining = change[resource] ?? target.resources[resource];
            if (remaining === "scarce") amount = Math.max(1, amount - 1);
            change[resource] = remaining === "available" ? "scarce" : "depleted";
            depleted.set(worker.sourceHexKey, change);
            reports.push(`${target.name || worker.sourceHexKey}: ${resource === "animals" ? "caça" : "madeira"} ${change[resource] === "scarce" ? "escassa" : "esgotada"}.`);
          }
          produce(resource, amount);
          break;
        }
        case "mine": produce("minerals", 1 + Number(mineralTile) + bonus); break;
        case "compost": composters += 1; break;
        case "infirmary": medicalSlots.add(building.id); break;
        case "workshop": workshopSupport += roadAccess.has(key) ? 2 : 1; break;
        case "watch": watch = true; break;
        default: break;
      }
    }
    for (const project of data.projects) {
      const building = data.buildings.find((item) => item.id === project.id);
      if (!building || !refugeBuildingKey(building)) continue;
      const builders = workers.filter((worker) => worker.buildingId === project.id && worker.role === "builder" && workerCanWork(worker));
      if (!builders.length) continue;
      const support = Math.min(workshopSupport, Math.max(0, project.max - project.current - builders.length));
      workshopSupport -= support;
      const steps = builders.reduce((total, worker) => total + 1 + worker.skillBonus, support);
      progressed = advanceRefugeProject(progressed, project.id, steps);
      const current = Math.min(project.max, project.current + steps);
      projects.push({ name: project.title, current, max: project.max });
      reports.push(current === project.max ? `${project.title} concluída.` : `${project.title} avançou para ${current}/${project.max}.`);
    }
    for (const worker of workers) {
      if (worker.buildingId && !worker.expeditionId && (worker.status === "injured" || worker.status === "sick") &&
        medicalSlots.delete(worker.buildingId)) {
        healed.add(worker.id);
        reports.push(`${worker.name} recebeu tratamento na Enfermaria.`);
      }
    }
  }

  for (const key of Object.keys(stock) as (keyof RefugioReserveBreakdown)[]) {
    const next = Math.max(0, stock[key] + clampGroupMetric(overrides.reserves?.[key] ?? 0, -999, 999));
    adjustments[key] = next - stock[key];
    stock[key] = next;
  }

  const population = data.stats.population.current;
  const demand = population + calculateRefugioDependents(population);
  const waterMissing = Math.max(0, demand - stock.water);
  const foodMissing = Math.max(0, demand - stock.plants - stock.animals);
  consumed.water = demand - waterMissing;
  consumed.plants = Math.min(stock.plants, Math.max(Math.ceil(demand / 2), demand - stock.animals));
  consumed.animals = Math.min(stock.animals, demand - consumed.plants);
  for (const resource of ["water", "plants", "animals"] as const) stock[resource] -= consumed[resource];

  for (let index = 0; index < composters; index++) {
    const food = stock.plants > 0 ? "plants" : stock.animals > 0 ? "animals" : null;
    if (food === null) break;
    consumed[food]++;
    stock[food]--;
    produce("biomass", 1);
  }

  const shortage = waterMissing + foodMissing > 0;
  const perimeter = watch ? applyRefugioStatDelta(progressed.stats, "defense", "current", 1) : progressed.stats;
  const stats = shortage ? applyRefugioStatDelta(perimeter, "morale", "current", -1) : perimeter;
  const affected = shortage ? workers.find((worker) => workerCanWork(worker) && !healed.has(worker.id)) : undefined;
  const nextWorkers = workers.map((worker): RefugeWorker => {
    if (healed.has(worker.id)) return { ...worker, status: "healthy" };
    if (worker.id === affected?.id) return { ...worker, status: worker.status === "tired" ? "sick" : "tired" };
    return worker;
  });
  if (waterMissing) reports.push(`Sede · faltaram ${waterMissing} de água.`);
  if (foodMissing) reports.push(`Fome · faltaram ${foodMissing} de comida.`);
  if (stats.morale.current < data.stats.morale.current) reports.push("Moral −1 por escassez.");
  if (affected) reports.push(`${affected.name} ficou ${affected.status === "tired" ? "doente" : "com cansaço"}.`);
  if (watch) reports.push(`Vigília ativa · Defesa ${stats.defense.current}/${stats.defense.max}.`);

  const housing = data.buildings.reduce((capacity, building) =>
    capacity + (building.built && refugeBuildingKey(building) && refugeActivity(building)?.key === "housing" ? 2 * building.level : 0), 2);
  if (population > housing) reports.push(`Abrigo insuficiente · ${population} de população para ${housing} de capacidade.`);
  const reserves = Object.fromEntries(Object.entries(stock).map(([key, value]) => [key, Math.min(999, value)])) as RefugioReserveBreakdown;

  return {
    production, consumed, adjustments, reserves, demand, housing, watch, waterMissing, foodMissing, projects,
    reportLines: reports, depleted,
    next: { ...progressed, stats, morale: stats.morale.current, reserveBreakdown: reserves, workers: nextWorkers },
  };
}
