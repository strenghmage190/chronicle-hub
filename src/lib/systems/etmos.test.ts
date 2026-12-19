import { it, expect } from "vitest";
import {
  guidedEtmos, attributeCeiling, initialEtmos,
  normalizeEtmos,
  packEtmos, schoolYear,
  creationErrors,
  limits,
  casting,
  cast,
  damage,
  fatigue,
  rest,
  advance,
  quotas,
} from "./etmos";
import { rollEtmos, rerollEtmos, winsContest } from "../dice/etmos";
import { sampleEtmos } from "./etmosLexicon";
import { buildEtmosItems } from "../compendium/systems/etmos";
const d = { ...initialEtmos(), ...sampleEtmos };
it("criação e escolhas de origem", () => {
  expect(creationErrors(d)).toEqual([]);
  expect(creationErrors({ ...d, Corpo: 5 })).not.toEqual([]);
  expect(limits(d,true)).toEqual({wounds:6,stress:8});
  expect(limits(d)).toEqual({ wounds: 6, stress: 6 });
  expect(quotas({ ...d, level: 6 })).toMatchObject({
    actions: 5,
    objects: 7,
    traits: 8,
    practice: 5,
    theory: 5,
  });
  expect(
    creationErrors(
      { ...d, actions: d.actions.slice(1), rudiments: ["Vigor", "Técnica", "Precisão"] },
      true,
    ),
  ).toEqual([]);
  expect(creationErrors(d, true).length).toBeGreaterThan(0);
});
it("ficha antiga e valores válidos iguais a zero", () => {
  expect(normalizeEtmos({ Alma: 0, spells: [null], Corpo: -1 })).toMatchObject({
    Alma: 0,
    spells: [],
    Corpo: 0,
    Mente: 2,
  });
});
it("complexidade, teto, estresse e proeza composta", () => {
  expect([0, 1, 2, 3, 4].map((g) => casting(d, g).cost)).toEqual([0, 1, 2, 4, 7]);
  expect(casting(d, 3).allowed).toBe(false);
  expect(casting(d, 2, true, true).cost).toBe(3);
  expect(cast(d, casting(d, 2), null).data.stress).toBe(2);
  expect(d.stress).toBe(0);
});
it("fadiga aplica penalidades na fronteira correta", () => {
  expect([8, 9, 13, 14, 16, 17].map((stress) => fatigue({ ...d, stress }, true))).toEqual([
    "",
    "Cansado",
    "Cansado",
    "Exausto",
    "Exausto",
    "Esgotado",
  ]);
  const exhausted = { ...d, stress: 12 },
    spent = { ...d, stress: 15 };
  expect(cast(exhausted, casting(exhausted, 1), 6).effect).toBe(true);
  expect(cast(exhausted, casting(exhausted, 1), 7).effect).toBe(false);
  expect(cast(spent, casting(spent, 1), 6)).toMatchObject({ effect: true, data: { dead: true } });
  expect(casting(spent, 0).check).toBe(null);
});
it("inconsciência, dano seguinte e recuperação", () => {
  expect(damage({ ...d, wounds: 6 }, 1).dead).toBe(false);
  expect(damage({ ...d, wounds: 7 }, 1).dead).toBe(true);
  expect(damage({ ...d, wounds: 5 }, 5).dead).toBe(true);
  expect(rest({ ...d, wounds: 6, stress: 6 }, true, false, true)).toMatchObject({
    wounds: 5,
    stress: 3,
    partial: true,
  });
  expect(() => rest({ ...d, partial: true }, false, false, true)).toThrow();
  expect(rest({ ...d, wounds: 6, stress: 6 }, true, true, true)).toMatchObject({ wounds: 2, stress: 0 });
});
it("empate, empenho e iniciativa", () => {
  const r = rollEtmos(2, 6, () => 0.2);
  expect(r.success).toBe(true);
  expect(rerollEtmos(r, 0, () => 0).total).toBe(6);
  expect(rerollEtmos(r, 1, () => 0.99).total).toBe(10);
  expect(winsContest(7, 2, 7, 3, true)).toBe(false);
  expect(winsContest(7, 2, 7, 2, true)).toBe(true);
});
it("desenvolvimento requer três categorias completas", () => {
  expect(() => advance(d)).toThrow();
  expect(advance({ ...d, Físico: 25, Mental: 25, Emocional: 25 })).toMatchObject({ level: 2, Físico: 0 });
});
it("indexa os quatro grupos de partículas sem colisão", () => {
  const items = buildEtmosItems();
  expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
  expect(items.filter((i) => i.categoria === "Função")).toHaveLength(17);
});
it("liga todas as 80 partículas a arquivos distintos do baralho local", async () => {
  const { existsSync } = await import("node:fs");
  const art = buildEtmosItems()
    .map((i) => i.imagemUrl)
    .filter(Boolean);
  expect(new Set(art).size).toBe(80);
  for (const src of art) expect(existsSync("public" + decodeURIComponent(src!)), src).toBe(true);
});
it("encaixa criadores, mantém modificadores no fim e exige pares", async () => {
  const { composeWords } = await import("./etmosLexicon");
  const words = (p: string[]) => composeWords("Ev Invocar", "Eli Elemento", p, "Ivi Pessoa");
  expect(words(["Sin Forma de objeto", "Quan Água", "Ada Variação"]).words).toBe("Eveli adaQuan Sin");
  expect(words(["Quan Água", "Ag Adição"]).error).toBeTruthy();
  expect(words(["Ig Fogo", "Ag Adição", "Quan Água", "Mut Derivação"]).words).toBe(
    "Eveli IgAgQuan Mutivi",
  );
});
it("concede o bônus de categoria antes da virada do ano", () => {
  expect(quotas({ ...d, Físico: 25, bonuses: ["Partículas"] })).toMatchObject({ objects: 4, traits: 5 });
  expect(quotas({ ...d, level: 2, bonuses: ["Partículas"] })).toMatchObject({ actions: 3, objects: 4 });
});
it("mantém prioridade dos jogadores em empate com NPC", async () => {
  const { prepareInitiative } = await import("./sceneInitiative");
  const row = { id: "1", name: "Rosa", initiative: 4, conditions: [], notes: "" };
  const order = prepareInitiative(
    [
      { ...row, kind: "npc", name: "Rio" },
      { ...row, id: "2", kind: "pc", characterId: "c" },
    ],
    [{ id: "c", systemData: d } as unknown as import("../v5/types").CharacterData],
    "etmos",
    "roll",
    () => 0,
  );
  expect(order[0].kind).toBe("pc");
  expect(order[0].initiative).toBe(4);
});

it("distribui seis pontos sem ultrapassar o teto e arredonda Ferimentos", () => {
  const start = guidedEtmos();
  expect(start).toMatchObject({ Corpo: 0, Mente: 0, Alma: 0 });
  expect(attributeCeiling(start, "Corpo")).toBe(4);
  const full = { ...start, Corpo: 4, Mente: 2 };
  expect(attributeCeiling(full, "Alma")).toBe(0);
  expect(attributeCeiling({ ...full, Mente: 1 }, "Alma")).toBe(1);
  expect([0,1,2,3,4].map(Corpo => limits({ ...start, Corpo }).wounds)).toEqual([4,5,5,6,6]);
  expect(limits({ ...start, Corpo: 1, origins: ["Atleta"], meal: "Ferimentos" }).wounds).toBe(7);
});

it("vincula ano e curso ao nível, inclusive na virada do 2º ano (livro-base p. 86)", () => {
  const next = advance({ ...d, level: 2, Físico: 25, Mental: 25, Emocional: 25 });
  expect(next.level).toBe(3);
  expect([1, 2, next.level, 4, 5, 6].map(n => schoolYear(n).year)).toEqual([1, 2, 3, 1, 2, null]);
  expect(schoolYear(4).label).toContain("Técnico");
  expect(() => advance({ ...next, level: 6 })).toThrow();
});

it("reabre o conceito por campo sem exigir dados novos em fichas antigas", () => {
  const old = normalizeEtmos({ level: 2, effort: 0, recovered: false });
  expect(old.age).toBe("");
  const updated = { ...old, age: "16", appearance: "Sardas", valuePosition: "0", future: "Ensinar" };
  const stored = packEtmos(updated);
  expect(Object.keys(stored).length).toBeLessThanOrEqual(60);
  expect(normalizeEtmos(stored)).toEqual(updated);
});
