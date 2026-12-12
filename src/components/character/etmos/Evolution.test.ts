import { expect, it } from "vitest";
import { initialEtmos, normalizeEtmos } from "@/lib/systems/etmos";
import { sampleEtmos } from "@/lib/systems/etmosLexicon";
import { applyReward } from "./Evolution";

const d = { ...initialEtmos(), ...sampleEtmos, Físico: 25, extras: ["", "Linguista"] };

it("só concede o bônus uma vez após 25 marcos e preserva alterações alheias", () => {
  const confirm = (v: typeof d) => applyReward(v, d, "Atributo", { attribute: "Corpo" });
  expect(() => confirm({ ...d, Físico: 24 })).toThrow();
  const next = confirm({ ...d, stress: 3 });
  expect(next).toMatchObject({ Corpo: 3, stress: 3, bonuses: ["Atributo"] });
  expect(() => confirm(next)).toThrow();
  expect(() => confirm({ ...d, level: 2 })).toThrow();
  expect(() => confirm({ ...d, Corpo: 6, Mente: 0, Alma: 0 })).toThrow();
  expect(d.Corpo).toBe(2);
});
it("usa as vagas do ano para partículas e habilidades sem duplicar cartas", () => {
  expect(() => applyReward(d, d, "Partículas", { selection: { actions: "Al Alterar" } })).toThrow();
  expect(() => applyReward(d, d, "Partículas", { selection: { objects: "Eli Elemento" } })).toThrow();
  expect(
    applyReward(d, d, "Partículas", { selection: { objects: "Ani Alma", traits: "Ten Escuridão" } }).traits,
  ).toHaveLength(5);
  expect(applyReward(d, d, "Habilidades", { selection: { practice: "Diplomacia" } }).practice).toHaveLength(
    3,
  );
  expect(() => applyReward(d, d, "Habilidades", { selection: { theory: "História" } })).toThrow();
});
it("preserva zeros e a distribuição manual ao reservar e retirar um bônus de ficha antiga", () => {
  const old = normalizeEtmos({ Corpo: 0, Físico: 25, dead: false });
  const reserved = applyReward(old, old, "Atributo", { reserve: true });
  expect(reserved).toMatchObject({ Corpo: 0, dead: false, bonuses: ["Atributo"] });
  expect(applyReward(reserved, reserved, "Atributo", {})).toEqual(old);
});
