import { havenPieces, havenPlans, havenTotals, resolveHavenPlan } from "./havenPlans";
import { describe, expect, it } from "vitest";
import { havenLevels, havenOptions, setHavenPurchase, toggleLore } from "./domainPurchases";

describe("Compras do domínio", () => {
  it("cobra os benefícios individualmente, mesmo sem os níveis intermediários", () => {
    const third = toggleLore([], "Folha", 3, "Terceiro");
    const both = toggleLore(third, "Folha", 1, "Primeiro");
    expect(both.map(a => a.dots)).toEqual([3, 1]);
    expect(toggleLore(both, "Folha", 1, "Primeiro")).toEqual(third);
  });
  it("separa defeitos, cobra o porte e ajusta as instalações ao reduzir a base", () => {
    let rows = setHavenPurchase([], "Refúgio", 2);
    rows = setHavenPurchase(rows, "Biblioteca", 3);
    rows = setHavenPurchase(rows, "Laboratório", 2);
    rows = setHavenPurchase(rows, "Comprometido", 2);
    expect(rows.filter(a => a.type !== "flaw").reduce((n,a) => n + a.dots, 0)).toBe(7);
    expect(rows.filter(a => a.type === "flaw").map(a => a.dots)).toEqual([2]);
    rows = setHavenPurchase(rows, "Refúgio", 1);
    expect(rows.find(a => a.id === "haven:Biblioteca")?.dots).toBe(1);
    expect(rows.find(a => a.id === "haven:Laboratório")).toBeUndefined();
    expect(setHavenPurchase(rows, "Refúgio", 0)).toEqual([]);
  });
});


describe("Plantas dos refúgios", () => {
  it.each(havenPlans)("encaixa todas as compras compatíveis em $name", plan => {
    const pieces = havenPieces(plan);
    expect(pieces.map(piece => piece.name)).toEqual(havenOptions.filter(option => havenLevels(option, plan.base).length).map(option => option.name));
    expect(new Set(pieces.map(piece => piece.point.join(","))).size).toBe(pieces.length);
    expect(resolveHavenPlan(plan.base, plan.id)).toEqual(plan);
  });
  it("recupera a planta pelo nível para fichas antigas e mantém zero sem imóvel", () => {
    expect(resolveHavenPlan(0, "oficina")).toBeUndefined();
    expect(resolveHavenPlan(2, "Clube")?.id).toBe("sobrado");
    expect(resolveHavenPlan(3, "oficina")?.id).toBe("mansao");
  });
  it("contabiliza somente as compras do refúgio e separa as categorias", () => {
    let rows = setHavenPurchase(toggleLore([], "Folha", 3, "Lore"), "Refúgio", 2);
    rows = setHavenPurchase(rows, "Biblioteca", 4);
    rows = setHavenPurchase(rows, "Comprometido", 2);
    expect(havenTotals(rows)).toEqual({ cost: 6, flaws: 2 });
    expect(havenTotals(setHavenPurchase(rows, "Refúgio", 1))).toEqual({ cost: 2, flaws: 2 });
  });
});
