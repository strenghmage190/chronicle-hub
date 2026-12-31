import { expect, it } from "vitest";
import { occupations, createBeginner, loadout, van } from "./gammaCreation";

it("reproduz as 12 ocupações de nível 1, sem pagar o bônus de Mente duas vezes", () => {
  const expected = [
    [6, 6, 10, 9, 13],
    [8, 6, 8, 12, 10],
    [6, 10, 6, 8, 10],
    [8, 8, 6, 11, 9],
    [8, 6, 8, 11, 11],
    [6, 6, 10, 8, 14],
    [6, 8, 8, 9, 11],
    [10, 6, 6, 13, 9],
    [6, 10, 6, 9, 9],
    [8, 8, 6, 12, 8],
    [10, 6, 6, 14, 8],
    [6, 8, 8, 8, 12],
  ];
  expect(occupations).toHaveLength(12);
  occupations.forEach(({ name }, i) => {
    const sheet = createBeginner(name, "Observador");
    expect([...sheet.attributes, sheet.pv, sheet.pd]).toEqual(expected[i]);
    expect(Object.values(sheet.skills).filter((d) => d === 6)).toHaveLength(6 + (expected[i][1] - 6) / 2);
    expect(Math.max(...Object.values(sheet.skills))).toBe(6);
  });
  expect(createBeginner("Cientista", "Observador").skills["Aptidão (Exatas)"]).toBe(6);
  expect(createBeginner("Cientista", "Observador").skills["Aptidão (Artes)"]).toBe(4);
});

it("aplica só a vocação atual e exige escolhas válidas", () => {
  expect(createBeginner("Atleta", "Robusto")).toMatchObject({ pv: 15, pd: 10 });
  expect(createBeginner("Atleta", "Resoluto")).toMatchObject({ pv: 12, pd: 13 });
  expect(createBeginner("Atleta", "Cativante").relations).toBe(5);
  expect(createBeginner("Atleta", "Observador").relations).toBe(4);
  expect(createBeginner("Atleta", "Focado", "Mente").attributes).toEqual([8, 6, 8]);
  expect(createBeginner("Médico", "Marcial", "Históricas").specialty).toBe("Históricas");
  expect(createBeginner("Médico", "Talentoso", "  Poder da mesa  ").specialty).toBe("Poder da mesa");
  expect(createBeginner("Atleta", "Perito", "Luta").skills.Luta).toBe(8);
  expect(createBeginner("Atleta", "Perito", "Tecnologia").skills.Tecnologia).toBe(8);
  expect(createBeginner("Atleta", "Perito", "Tecnologia").skills.Luta).toBe(6);
  for (const [v, s] of [
    ["Perito", "Voo"],
    ["Marcial", "Simples"],
    ["Focado", "Poder"],
    ["Talentoso", "  "],
  ]) {
    expect(() => createBeginner("Atleta", v, s)).toThrow();
  }
  expect(() => createBeginner("Outra", "Perito", "Vigor")).toThrow();
  expect(() => createBeginner("Médico", "Outra")).toThrow();
});

it("aplica meios espaços, lentidão, mochila e limite rígido da van", () => {
  expect(van.flatMap((g) => g.items)).toHaveLength(67);
  expect(loadout(6, { Corda: 6 })).toMatchObject({ slow: false, valid: true });
  expect(loadout(6, { Corda: 6, Cicatrizante: 1 })).toMatchObject({ used: 6.5, slow: true, valid: true });
  expect(loadout(6, { Espingarda: 6 })).toMatchObject({ used: 12, slow: true, valid: true });
  expect(loadout(6, { Espingarda: 6, Amuleto: 1 }).valid).toBe(false);
  expect(loadout(6, { Espingarda: 4, Mochila: 1 })).toMatchObject({ used: 8, normal: 8, slow: false });
  expect(loadout(6, { Espingarda: 7, Mochila: 1 })).toMatchObject({ max: 14, slow: true, valid: true });
  expect(loadout(6, { Espingarda: 7, Mochila: 1, Cicatrizante: 1 }).valid).toBe(false);
  expect(loadout(6, { Corda: 0 })).toMatchObject({ used: 0, valid: true });
  for (const bag of [{ Corda: -1 }, { Corda: 0.5 }, { Corda: NaN }, { Mochila: 2 }, { Balista: 1 }]) {
    expect(loadout(6, bag).valid).toBe(false);
  }
});
