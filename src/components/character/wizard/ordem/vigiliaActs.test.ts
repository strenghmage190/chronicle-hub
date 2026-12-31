import { expect, it } from "vitest";
import { readOrdemDossier } from "../../ordemDossierData";
import { occupations, specialties, van } from "../../gammaCreation";
import { vocations, vocationEffect } from "../../gamma";
import { inventorySummary } from "../../../devkit/ordemInventory";
import { prepareVigilia } from "./vigiliaActs";

const start = {
  name: " Íris ",
  profile: "Executor",
  occupation: "Estudante",
  vocation: "Perito",
  choice: "Aptidão (Artes)",
  bond: "",
  bag: { Mochila: 1, Pistola: 2, "Balas curtas (10)": 3 },
};
function reopen(changes = {}) {
  const { name, initialSystemData } = prepareVigilia({ ...start, ...changes });
  return readOrdemDossier(
    { name, personalNotes: "", systemData: JSON.parse(JSON.stringify(initialSystemData)) },
    "vigilia",
  );
}

it("reabre com áreas independentes, quantidades, mochila vestida e armas guardadas", () => {
  const s = reopen({ pv: 999, skills: { Carisma: 12 } });
  expect(s.meters.identity).toMatchObject({ name: "Íris", origin: "Estudante", role: "Executor" });
  expect([s.meters.pv, s.meters.pd, s.pdLimit, s.value("fis"), s.value("men"), s.value("emo")]).toEqual([
    9, 11, 11, 6, 8, 8,
  ]);
  expect(["Atualidades", "Artes", "Exatas"].map((k) => s.value("Aptidão · " + k))).toEqual([6, 8, 4]);
  expect(s.bag.Pistola).toEqual({ quantity: 2, equipped: false });
  expect(s.bag.Mochila.equipped).toBe(true);
  expect(s.available.find((w) => w.name === "Pistola")).toMatchObject({ capacity: 10, highBonus: 3 });
  expect(inventorySummary("vigilia", s.bag, 6, 0, s.equipment)).toMatchObject({
    used: 3.5,
    count: 6,
    limit: 8,
  });
  for (const item of van.flatMap((g) => g.items))
    expect(s.equipment.filter((e) => e.name === item.name).map((e) => e.spaces)).toEqual([item.cost]);
});

it("preserva os 120 pares de ocupação e vocação, foco, poder e afinidade", () => {
  for (const job of occupations)
    for (const vocation of vocations) {
      const choice = specialties[vocation]?.[0] ?? (vocation === "Talentoso" ? "Sexto sentido" : "");
      const s = reopen({
        occupation: job.name,
        vocation,
        choice,
        bond: vocation === "Cativante" ? "Ana" : "",
      });
      expect(s.gamma).toMatchObject({ vocation, nature: job.nature });
      expect(s.gamma.bonds.length).toBe(Number(vocation === "Cativante"));
      if (vocation === "Focado") expect(vocationEffect(s.gamma, 1, "fis").die).toBe(4);
      if (vocation === "Talentoso") expect(s.gamma.talent1).toBe(choice);
    }
});
it("rejeita credenciais inválidas e carga adulterada antes da gravação", () => {
  for (const invalid of [
    { name: " " },
    { profile: "Outro" },
    { occupation: "Outro" },
    { choice: "Voo" },
    { bond: "Ana" },
    { bag: { Corda: 13 } },
    { bag: { Mochila: 2 } },
    { bag: { Pistola: -1 } },
    { bag: { Inventado: 1 } },
    { bag: null },
  ])
    expect(() => reopen(invalid)).toThrow();
});
