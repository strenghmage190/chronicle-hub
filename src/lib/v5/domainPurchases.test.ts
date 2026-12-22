import { havenLayouts, placementTarget, setHavenPlacement } from "./havenRooms";
import { havenAtScale, havenScales, havenPlans, havenTotals, resolveHavenPlan } from "./havenPlans";
import { describe, expect, it } from "vitest";
import { purchaseTotals, withinPurchaseBudget, setHavenPurchase, toggleLore } from "./domainPurchases";

describe("Compras do domínio", () => {
  it("separa a escala da planta dos pontos comprados e preserva imóveis salvos", () => {
    expect(havenScales.map((_, scale) => havenAtScale(scale, "")?.base ?? 0)).toEqual([0, 1, 2, 2, 2, 3]);
    expect(havenAtScale(0, "complexo")).toBeUndefined();
    for (const plan of havenPlans) {
      expect(havenAtScale(plan.scale, plan.id)).toBe(plan);
      expect(resolveHavenPlan(plan.base, plan.id)).toBe(plan);
      expect(havenLayouts[plan.id].rooms.length).toBeGreaterThan(0);
    }
  });

  it("bloqueia a compra de um posto médico de 3 pontos num rascunho com 25/9", () => {
    let rows = setHavenPurchase([], "Refúgio", 3);
    for (const name of ["Arsenal oculto", "Proteção mística", "Guardas", "Sistema de segurança", "Passagem secreta"]) {
      rows = setHavenPurchase(rows, name, 4);
    }
    const current = purchaseTotals(rows, 3);
    const next = purchaseTotals(setHavenPurchase(rows, "Posto médico", 3), 3);
    expect([current.advDots, next.advDots]).toEqual([25, 28]);
    expect(withinPurchaseBudget(current, next, true)).toBe(false);
  });
  it("inclui Status no saldo e permite corrigir rascunhos acima do limite", () => {
    const rows = setHavenPurchase(setHavenPurchase([], "Refúgio", 3), "Biblioteca", 3);
    const current = purchaseTotals(rows, 4);
    expect(current).toEqual({advDots:9, flawDots:0});
    expect(withinPurchaseBudget(current, purchaseTotals(rows,5), true)).toBe(false);
    expect(withinPurchaseBudget(current, purchaseTotals(rows,3), false)).toBe(true);
    expect(withinPurchaseBudget(current, current, false)).toBe(true);
    expect(withinPurchaseBudget(current, purchaseTotals(setHavenPurchase(rows,"Assombrado",3),4), false)).toBe(false);
    expect(withinPurchaseBudget(current, purchaseTotals(setHavenPurchase(rows,"Assombrado",4),4), true)).toBe(true);
  });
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
  it.each(havenPlans)("posiciona e move a biblioteca sem alterar o custo em $name", plan => {
    const [first, second] = havenLayouts[plan.id].slots;
    const bought = setHavenPurchase(setHavenPurchase([], "Refúgio", plan.base), "Biblioteca", 1);
    const placed = setHavenPlacement(bought, plan.id, "Biblioteca", first.name, true, 0.2);
    expect(placementTarget(placed[1], plan.id)).toBe(first.name);
    const moved = setHavenPlacement(placed, plan.id, "Biblioteca", second.name, true);
    expect(placementTarget(moved[1], plan.id)).toBe(second.name);
    expect(moved[1].havenPlacement?.[plan.id].annex).toBe(true);
    expect(havenTotals(moved)).toEqual(havenTotals(bought));
    expect(setHavenPurchase(moved, "Biblioteca", 1)).toEqual(moved);
  });
  it("preserva o ambiente existente ao tentar sobrepor dois anexos", () => {
    let rows = setHavenPurchase([], "Refúgio", 2);
    for (const name of ["Biblioteca", "Cela"]) rows = setHavenPurchase(rows, name, 1);
    rows = setHavenPlacement(rows, "sobrado", "Biblioteca", "Anexo norte", true);
    expect(setHavenPlacement(rows, "sobrado", "Cela", "Anexo norte", true)).toEqual(rows);
  });
  it("aplica melhorias e defeitos a ambientes e traduz posicionamentos antigos", () => {
    let rows = setHavenPurchase([], "Refúgio", 2);
    rows = setHavenPurchase(rows, "Assombrado", 1);
    rows = setHavenPlacement(rows, "galpao", "Assombrado", "Pista de dança", false);
    expect(placementTarget(rows[1], "galpao")).toBe("Pista de dança");
    expect(setHavenPlacement(rows, "galpao", "Assombrado", "Anexo norte", true)).toEqual(rows);
    expect(placementTarget({...rows[1], havenPlacement:{galpao:{room:"Estudo",annex:false}}},"galpao")).toBe("Cabine do DJ");
    const legacy = {...rows[1], id:"haven:Biblioteca", havenPlacement:{galpao:{room:"Oficina",annex:false}}};
    expect(placementTarget(legacy, "galpao")).toBe("Anexo leste");
  });
  it("recupera a planta pelo nível para fichas antigas e mantém zero sem imóvel", () => {
    expect(resolveHavenPlan(0, "oficina")).toBeUndefined();
    expect(resolveHavenPlan(2, "Clube")?.id).toBe("sobrado");
    expect(resolveHavenPlan(3, "oficina")?.id).toBe("mansao");
  });
  it("contabiliza somente as compras do refúgio e separa as categorias", () => {
    let rows = setHavenPurchase(toggleLore([], "Folha", 3, "Lore"), "Refúgio", 2);
    rows = setHavenPurchase(rows, "Biblioteca", 3);
    rows = setHavenPurchase(rows, "Comprometido", 2);
    expect(havenTotals(rows)).toEqual({ cost: 5, flaws: 2 });
    expect(havenTotals(setHavenPurchase(rows, "Refúgio", 1))).toEqual({ cost: 2, flaws: 2 });
  });
});
