import { expect, it } from "vitest";
import { forgeItem } from "@/lib/compendium/arsenal";
import { forgeRecord } from "./ordemForge";
import { attackPool, damage } from "../devkit/ordemCombat";
import { toGear } from "./ordemAcervo";

it("inscreve a arma com os dados e o crítico da prévia da Forja", () => {
  const item = forgeItem("ordem_paranormal", "Arma");
  item.nome = "Pistola do vigia";
  item.arma!.formula = "1d8";
  item.rolagem.pericia = "Pontaria";
  item.rolagem.margemCritico = 19;
  item.equipamento!.modificacoes = ["Calibre Grosso", "Mira Laser"];
  const record = forgeRecord(item);
  expect(record.weapon).toMatchObject({ count: 2, sides: 8, threat: 17 });
  expect(record.text).toContain("Mira Laser");
  expect(record.category).toBe("II");
  expect(record.section).toBe("inventory");
  item.equipamento!.modificacoes = ["Cruel"];
  item.rolagem.bonusFixo = 4;
  item.equipamento!.campos = { Empunhadura: "Duas mãos", Pente: "12" };
  const weapon = forgeRecord(item).weapon!;
  expect(weapon.capacity).toBe(12);
  expect(toGear(forgeRecord(item)).hands).toBe(2);
  expect(attackPool("arquivo", weapon, 3, 15, 0).bonus).toBe(19);
  expect(attackPool("legado", weapon, 3, 15, 0).bonus).toBe(20);
  expect(damage(weapon, 0, true).fixed).toBe(2);
  expect(forgeRecord(item).text).toContain("1d8+2");
  item.equipamento!.maldicoes = ["Lancinante"];
  expect(forgeRecord(item).weapon).toBeUndefined();
  expect(forgeRecord(item).text).toContain("1d8+2+1d8");
});

it("distingue carga em branco de zero e preserva as anotações do equipamento", () => {
  const item = forgeItem("ordem_paranormal", "Item");
  item.nome = "Medalhão";
  item.descricao = "Pátina de cobre";
  expect(toGear(forgeRecord(item)).spaces).toBe(1);
  item.equipamento!.campos = { Espaços: "0", Inscrição: "Vita" };
  const gear = toGear(forgeRecord(item));
  expect(gear.spaces).toBe(0);
  expect(gear.description).toContain("Vita");
  expect(gear.description).toContain(item.descricao);
});

it.each(["arquivo", "vigilia", "legado"] as const)("reabre a arma só no inventário de %s", async edition => {
  const { readOrdemDossier } = await import("./ordemDossierData");
  const item = forgeItem("ordem_paranormal", "Arma");
  item.nome = "Punhal de cobre";
  item.arma!.formula = "1d6";
  const entry = forgeRecord(item);
  const key = toGear(entry).key!;
  const state = { records: [entry], bag: { [key]: { quantity: 1, equipped: true } } };
  const character = { name: "Teste", personalNotes: "", systemData: { ordemDossiers: { [edition]: state } } };
  const reopened = readOrdemDossier(character, edition);
  expect(reopened.equipment.some(i => i.key === key)).toBe(true);
  expect(reopened.equipped.some(w => w.key === key)).toBe(edition !== "vigilia");
  expect(readOrdemDossier(character, edition === "legado" ? "arquivo" : "legado").equipment.some(i => i.key === key)).toBe(false);
});
