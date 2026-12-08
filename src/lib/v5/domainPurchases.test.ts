import { describe, expect, it } from "vitest";
import { setHavenPurchase, toggleLore } from "./domainPurchases";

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
