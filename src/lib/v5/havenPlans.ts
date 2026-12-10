import { havenId, havenOptions } from "./domainPurchases";
import type { Advantage } from "./types";

export const havenBases = ["Sem pontos", "Esconderijo", "Refúgio amplo", "Fortaleza"];
type Point = readonly [number, number];

interface HavenPlan {
  id: string;
  name: string;
  base: number;
  storage: Point;
  library: Point;
  security: Point;
  passage: Point;
  guards: Point;
  ward: Point;
  furnishing: Point;
  cell?: Point;
  lab?: Point;
  clinic?: Point;
}

export const havenPlans: HavenPlan[] = [
  { id: "oficina", name: "Oficina de bairro", base: 1, storage: [405,100], library: [457,238], security: [308,92], passage: [330,293], guards: [119,227], ward: [495,171], furnishing: [228,225] },
  { id: "apartamento", name: "Apartamento térreo", base: 1, storage: [457,90], library: [177,184], security: [105,209], passage: [490,218], guards: [263,176], ward: [261,94], furnishing: [460,265] },
  { id: "sobrado", name: "Sobrado antigo", base: 2, storage: [213,102], library: [124,214], security: [446,125], passage: [519,217], guards: [333,209], ward: [214,213], furnishing: [398,280], cell: [135,273], lab: [225,266], clinic: [486,222] },
  { id: "galpao", name: "Galpão industrial", base: 2, storage: [316,116], library: [401,232], security: [504,148], passage: [423,302], guards: [112,241], ward: [161,291], furnishing: [252,270], cell: [403,123], lab: [230,133], clinic: [322,242] },
  { id: "mansao", name: "Mansão murada", base: 3, storage: [216,112], library: [120,232], security: [489,110], passage: [397,271], guards: [324,135], ward: [411,119], furnishing: [287,111], cell: [178,269], lab: [206,226], clinic: [473,274] },
  { id: "bunker", name: "Bunker subterrâneo", base: 3, storage: [232,106], library: [283,268], security: [162,163], passage: [504,213], guards: [166,212], ward: [329,111], furnishing: [379,258], cell: [164,272], lab: [476,141], clinic: [321,224] },
];

export function resolveHavenPlan(base: number, id: string) {
  const choices = havenPlans.filter(plan => plan.base === base);
  return choices.find(plan => plan.id === id) ?? choices[0];
}

export function havenTotals(rows: Advantage[]) {
  let cost = 0;
  let flaws = 0;
  for (const row of rows) {
    if (row.name !== "Refúgio" && !row.id.startsWith("haven:")) continue;
    if (row.type === "flaw") flaws += row.dots;
    else cost += row.dots;
  }
  return { cost, flaws };
}

const anchors: Record<string, keyof Omit<HavenPlan, "id" | "name" | "base">> = {
  "Arsenal oculto": "storage", "Biblioteca": "library", "Sistema de segurança": "security",
  "Passagem secreta": "passage", "Guardas": "guards", "Proteção mística": "ward",
  "Luxo": "furnishing", "Cela": "cell", "Laboratório": "lab", "Posto médico": "clinic",
};
const marginNotes: Record<string, Point> = {
  "Localização": [47, 87], "Assombrado": [575, 150], "Comprometido": [575, 221], "Sinistro": [575, 292],
};

export function havenPieces(plan: HavenPlan) {
  return havenOptions.flatMap(option => {
    const point = marginNotes[option.name] ?? plan[anchors[option.name]];
    return point && plan.base >= option.minHaven ? [{ ...option, point, id: havenId(option.name) }] : [];
  });
}
