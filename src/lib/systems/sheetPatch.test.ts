import { describe, expect, it } from "vitest";
import { applySheetFields, changedSheetFields } from "./sheetPatch";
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
});
