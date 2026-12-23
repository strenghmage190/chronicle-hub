import { expect, it } from "vitest";
import {
  applyGearAction,
  attackAdjustment,
  refResult,
  refStages,
  charges,
  templateItem,
} from "./forgeEffects";
import { forgeItem, gearStats } from "./arsenal";
import { resolveWeaponDamage } from "./weapons";
import { toArtifactRow, fromArtifactRow, fromGearRow, toGearRow } from "./sheetGear";
import { initialEtmos } from "../systems/etmos";
import type { CompendiumItem } from "./schema";

function make(system: CompendiumItem["sistema"], cost?: string, fields: Record<string, string> = {}) {
  const item = forgeItem(system, "Item");
  item.nome = "Teste";
  item.equipamento!.campos = fields;
  if (cost) item.custos = [{ id: "cost", recurso: cost, quantidade: 1, porUsoOuTurno: "uso" }];
  return item;
}
const read = (data: Record<string, unknown>) => (k: string) => data[k];
it("V5 mantém Fome no 6 e aumenta no 5, sem ativação voluntária em Fome 5", () => {
  const i = make("vtm_v5", "Teste de Despertar");
  for (const [rng, hunger] of [
    [0.5, 4],
    [0.4, 5],
  ])
    expect(applyGearAction(i, "activate", read({ hunger: 4 }), () => rng).patch).toEqual({ hunger });
  expect(() => applyGearAction(i, "activate", read({ hunger: 5 }))).toThrow(/Fome/);
});
it("V20 respeita a geração e recusa falta de sangue sem gastar cargas", () => {
  const i = make("vtm_v20", "Sangue", { "Carga máxima": "2" });
  const pay = (generation: number, n: number) =>
    applyGearAction(i, "activate", read({ generation, "systemData.bloodPoolCurrent": n }));
  i.custos[0].quantidade = 2;
  expect(() => pay(13, 8)).toThrow(/turno/);
  expect(() => pay(9, 1)).toThrow(/insuficiente/);
  expect(charges(i)).toBe(2);
  const r = pay(9, 2);
  expect(r.patch).toEqual({ "systemData.bloodPoolCurrent": 0 });
  expect(charges(r.item)).toBe(1);
});
it("Ordem cobra duas maldições distintas apenas na falha vinculada e separa PE de PD", () => {
  const i = make("ordem_paranormal", "PE");
  i.equipamento!.maldicoes = ["Pujança", "Pujança", "Vitalidade"];
  const get = read({ "systemData.peCurrent": 2, "systemData.sanCurrent": 4 });
  expect(applyGearAction(i, "activate", get).patch).toEqual({ "systemData.peCurrent": 1 });
  expect(applyGearAction(i, { failure: "Sangue" }, get).patch).toEqual({ "systemData.sanCurrent": 0 });
  expect(
    applyGearAction(
      i,
      "activate",
      read({ "systemData.optionalRules.determinationPoints": true, "systemData.pdCurrent": 4 }),
    ).patch,
  ).toEqual({ "systemData.pdCurrent": 3 });
  expect(() => applyGearAction(i, { failure: "Morte" }, get)).toThrow();
});
it("Beyonders preserva grau 0, cobra espiritualidade só após liberar e suspende o efeito ao selar", () => {
  const i = make("beyonders", "Espiritualidade", {
    Classe: "Artefato Selado",
    Grau: "0",
    "Poder contido": "Eco",
    "Preço vivo": "Voz",
    Selamento: "Cera",
    Qualidade: "Obra-Prima",
  });
  const get = read({ "agent.character.spirituality": 1 });
  expect(gearStats(i).attack).toBe(0);
  expect(() => applyGearAction(i, "activate", get)).toThrow(/selo/);
  const open = applyGearAction(i, "release", get).item;
  const row = toArtifactRow(open, 5);
  expect(row).toMatchObject({ grau: 0, selado: false });
  expect(applyGearAction(fromArtifactRow(row), "activate", get).patch).toEqual({
    "agent.character.spirituality": 0,
  });
  expect(toArtifactRow(applyGearAction(open, "seal", get).item, 5, row).selado).toBe(true);
  expect(refResult(Object.fromEntries(refStages.map((k) => [k, "Crítico"])))).toMatch(/Obra-Prima/);
  expect(refResult({ Fusão: "Explosão" })).toBe("Lixo espiritual");
});
it("Assimilação consome uso único, conta símbolos, preserva zero e aplica desgaste opcional", () => {
  const i = make("assimilacao", undefined, { "Desgaste por uso": "Sim", Durabilidade: "Danificado" });
  i.tags = ["Uso Único"];
  i.instanciasDanoCura = [
    {
      id: "d",
      tipoInstancia: "dano",
      formula: "2d10",
      tipoDano: "Físico",
      ignoraResistencia: false,
      multiplicaCritico: false,
      escalonamento: "",
    },
  ];
  const r = applyGearAction(i, "activate", read({}), () => 0.65);
  expect(r.report.join(" ")).toContain("4 símbolos");
  const saved = toGearRow(r.item, 2);
  expect(saved).toMatchObject({ uses: 0, grade: 0 });
  expect(charges(fromGearRow("assimilacao", saved))).toBe(0);
  expect(() => applyGearAction(r.item, "activate", read({}))).toThrow(/Repare/);
});
it("Etmos usa ferimentos definidos e respeita o limite de Cura Menor", () => {
  const w = forgeItem("etmos", "Arma");
  w.arma!.danoBase = 4;
  expect(resolveWeaponDamage(w, 0, 0, true, () => 0).total).toBe(4);
  const i = make("etmos", undefined, { Receita: "Cura Menor" });
  const heal = (healing: number) =>
    applyGearAction(i, "activate", read({ systemData: { ...initialEtmos(), wounds: 2, healing } }));
  expect(heal(1).patch).toMatchObject({ "systemData.healing": 2, "systemData.wounds": 1 });
  expect(charges(heal(1).item)).toBe(9);
  expect(() => heal(2)).toThrow(/curas/);
});
it("Livre aplica e remove o ajuste sem mudar o valor base e preserva as outras barras", () => {
  const i = make("generic", "Mana");
  const w = forgeItem("generic", "Arma");
  i.modificadores = [
    { id: "m", alvoTipo: "atributo", alvo: "FOR", valorOuCondicao: "-2", ativoQuando: "equipado" },
  ];
  const get = read({
    "systemData.resources": [
      { label: "Mana", current: 1 },
      { label: "Fôlego", current: 4 },
    ],
  });
  const j = applyGearAction(i, "equip", get).item;
  expect(attackAdjustment([j], w)).toBe(-2);
  expect(attackAdjustment([applyGearAction(j, "remove", get).item], w)).toBe(0);
  expect(attackAdjustment([templateItem(j)], w)).toBe(0);
  expect(applyGearAction(i, "activate", get).patch).toEqual({
    "systemData.resources": [
      { label: "Mana", current: 0 },
      { label: "Fôlego", current: 4 },
    ],
  });
});
it("mantém a graduação antiga e soma desgaste até atingir o patamar", () => {
  const item = fromGearRow("assimilacao", {
    id: "a",
    name: "Cantil",
    grade: 4,
    quality: "Intacto",
    wear: 2,
    perfilArsenal: { tags: ["Durável"] },
  });
  item.equipamento!.campos["Desgaste por uso"] = "Sim";
  const first = applyGearAction(item, "activate", read({})).item;
  expect(toGearRow(first, 1)).toMatchObject({ grade: 4, wear: 3 });
  expect(toGearRow(applyGearAction(first, "activate", read({})).item, 1)).toMatchObject({
    grade: 3,
    wear: 0,
  });
  expect(first.tags).toEqual(["Durável"]);
});
