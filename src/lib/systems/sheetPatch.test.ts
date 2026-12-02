import { describe, expect, it } from "vitest";
import { applySheetFields, changedSheetFields, mergeSheetRows } from "./sheetPatch";
import { normalizeV20Data } from "./v20";

describe("edições pendentes de ficha", () => {
  it("preserva dano simultâneo em uma ficha V20 legada e atributos irmãos", () => {
    const ficha = normalizeV20Data({});
    const fields = changedSheetFields(ficha, {
      ...ficha, attributes: { ...ficha.attributes, strength: 4 },
    });
    expect(fields).toEqual({ "attributes.strength": 4 });
    const remoto = { healthBoxes: ["lethal"], attributes: { dexterity: 3 } };
    expect(applySheetFields(remoto, fields)).toEqual({
      healthBoxes: ["lethal"], attributes: { strength: 4, dexterity: 3 },
    });
  });
  it("renomeia uma barra genérica sem desfazer dano ou remover barras de outro jogador", () => {
    const original = { id: "hp", current: 10, label: "HP" };
    const extra = { id: "mp", current: 4, label: "Mana" };
    expect(mergeSheetRows([original], [{ ...original, label: "Vida" }], [
      { ...original, current: 7 }, extra,
    ])).toEqual([{ ...original, current: 7, label: "Vida" }, extra]);
  });
});
