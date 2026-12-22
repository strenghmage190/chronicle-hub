import type { Advantage } from "./types";

export const havenBases = ["Sem pontos", "Esconderijo", "Refúgio amplo", "Fortaleza"];
// Escala arquitetônica do desenho. O custo de Antecedente continua em base (0–3).
export const havenScales = ["Sem refúgio", "Porão", "Sobrado", "Galpão", "Cobertura", "Complexo"] as const;

interface HavenPlan {
  scale: 1 | 2 | 3 | 4 | 5;
  id: string;
  name: string;
  base: number;
}

export const havenPlans: HavenPlan[] = [
  { id: "oficina", scale: 1, name: "Oficina fechada", base: 1 },
  { id: "apartamento", scale: 1, name: "Porão subterrâneo", base: 1 },
  { id: "cripta", scale: 1, name: "Cripta antiga", base: 1 },
  { id: "sobrado", scale: 2, name: "Casarão urbano", base: 2 },
  { id: "galpao", scale: 3, name: "Clube noturno", base: 2 },
  { id: "cobertura", scale: 4, name: "Cobertura blindada", base: 2 },
  { id: "mansao", scale: 5, name: "Mansão murada", base: 3 },
  { id: "bunker", scale: 5, name: "Subsolo de banco", base: 3 },
  { id: "complexo", scale: 5, name: "Complexo gótico", base: 3 },
];

export function havenAtScale(scale: number, site: string) {
  const choices = havenPlans.filter(plan => plan.scale === scale);
  return choices.find(plan => plan.id === site) ?? choices[0];
}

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
