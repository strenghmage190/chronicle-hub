import { expect, it } from "vitest";
import { getOrdemRitualSymbolSrc } from "@/lib/systems/ordemAssets";
import { cast, grimoire } from "./ordemCasting";
import { artTheme, studyGrimoire } from "./ordemStudyGrimoire";

it("mantém o símbolo e o elemento dos cinco rituais mesmo com outra afinidade", () => {
  const rituals = studyGrimoire.filter(art => art.kind === "Ritual");
  expect(rituals.map(art => artTheme(art, "Energia")).sort()).toEqual(["Conhecimento", "Energia", "Medo", "Morte", "Sangue"]);
  const symbols = rituals.map(art => getOrdemRitualSymbolSrc(art.name));
  expect(symbols.every(Boolean)).toBe(true);
  expect(new Set(symbols).size).toBe(5);
  expect(grimoire.arquivo).toHaveLength(4);
});

it("preserva a identidade de um poder e usa a do agente em habilidades sem elemento", () => {
  const ability = studyGrimoire.find(art => art.name === "Guiado pelo Paranormal")!;
  expect(artTheme(ability, "Medo")).toBe("Medo");
  expect(artTheme(ability, "Sangue")).toBe("Sangue");
  expect(artTheme(studyGrimoire.find(art => art.name === "Surto Temporal")!, "Sangue")).toBe("Morte");
});

it("encaminha os exemplos à resolução existente sem cobrar duas vezes", () => {
  const stats = { pv: 15, pvMax: 30, pe: 12, pd: 15, san: 18, sanMax: 24, determination: false, used: [] as string[] };
  for (const [name, bonus] of [["Armadura de Sangue", "armor"], ["Cinerária", "ritualDt"]]) {
    const art = studyGrimoire.find(entry => entry.name === name)!;
    const { patch, applied } = cast(art, 0, stats, { total: 30, outcome: "Sucesso" }, () => 3);
    expect(patch.pe).toBe(11);
    expect(applied?.bonuses?.[bonus]).toBe(5);
  }
});

it("separa as cinco famílias de poderes sem mudar a ficha original", () => {
  const powers = studyGrimoire.filter(art => art.kind !== "Ritual");
  expect([...new Set(powers.map(art => art.group))].sort()).toEqual([
    "Habilidade de trilha", "Poder de classe", "Poder de origem", "Poder geral", "Poder paranormal",
  ]);
  expect(powers.filter(art => art.group === "Poder paranormal")).toHaveLength(3);
  expect(powers.find(art => art.name === "Guiado pelo Paranormal")?.group).toBe("Poder de classe");
  expect(grimoire.arquivo[3].group).toBeUndefined();
});
