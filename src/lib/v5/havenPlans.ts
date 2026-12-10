import type { Advantage } from "./types";

export const havenBases = ["Sem pontos", "Esconderijo", "Refúgio amplo", "Fortaleza"];
interface HavenPlan {
  id: string;
  name: string;
  base: number;
}

export const havenPlans: HavenPlan[] = [
  { id: "oficina", name: "Oficina fechada", base: 1 },
  { id: "apartamento", name: "Porão subterrâneo", base: 1 },
  { id: "cripta", name: "Cripta antiga", base: 1 },
  { id: "sobrado", name: "Casarão urbano", base: 2 },
  { id: "galpao", name: "Clube noturno", base: 2 },
  { id: "cobertura", name: "Cobertura blindada", base: 2 },
  { id: "mansao", name: "Mansão murada", base: 3 },
  { id: "bunker", name: "Subsolo de banco", base: 3 },
  { id: "complexo", name: "Complexo gótico", base: 3 },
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
