import { describe, expect, it } from "vitest";
import { parseNpcRoll } from "./npcRoll";

describe("parseNpcRoll", () => {
  it("parses vtm_v5 pool lines with colon or middle dot", () => {
    expect(parseNpcRoll("Intimidar: 7", "Helena", "vtm_v5")).toEqual({
      label: "Helena · Intimidar",
      characterName: "Helena",
      npcRoll: true,
      v5Pool: 7,
      v5Hunger: 0,
      v5WillpowerAvailable: 0,
      v5BloodPotency: 0,
    });

    expect(parseNpcRoll("Furtividade · 6 dados", "Helena", "vtm_v5")).toEqual({
      label: "Helena · Furtividade",
      characterName: "Helena",
      npcRoll: true,
      v5Pool: 6,
      v5Hunger: 0,
      v5WillpowerAvailable: 0,
      v5BloodPotency: 0,
    });
  });

  it("parses vtm_v20 pool lines", () => {
    expect(parseNpcRoll("Esquiva: 5", "Lucian", "vtm_v20")).toEqual({
      label: "Lucian · Esquiva",
      characterName: "Lucian",
      npcRoll: true,
      v20Pool: 5,
      v20Diff: 6,
    });
  });

  it("parses assimilacao dice expressions", () => {
    expect(parseNpcRoll("Ataque: 2d6+1d10", "Kael", "assimilacao")).toEqual({
      label: "Kael · Ataque",
      characterName: "Kael",
      npcRoll: true,
      assimD6: 2,
      assimD10: 1,
      assimD12: 0,
      assimKeep: 1,
    });

    expect(parseNpcRoll("Defesa · 1d6 + 2d12", "Kael", "assimilacao")).toEqual({
      label: "Kael · Defesa",
      characterName: "Kael",
      npcRoll: true,
      assimD6: 1,
      assimD10: 0,
      assimD12: 2,
      assimKeep: 1,
    });
  });

  it("parses ordem_paranormal d20+bonus and attribute pool", () => {
    expect(parseNpcRoll("Luta: 3d20+5", "Arthur", "ordem_paranormal")).toEqual({
      label: "Arthur · Luta",
      characterName: "Arthur",
      npcRoll: true,
      ordemAttr: 3,
      ordemBonus: 5,
    });

    expect(parseNpcRoll("Percepção: 4", "Arthur", "ordem_paranormal")).toEqual({
      label: "Arthur · Percepção",
      characterName: "Arthur",
      npcRoll: true,
      ordemAttr: 4,
      ordemBonus: 0,
    });
  });

  it("parses generic dice expressions and pool counts", () => {
    expect(parseNpcRoll("Espada: 2d6+3", "Guarda", "generic")).toEqual({
      label: "Guarda · Espada",
      characterName: "Guarda",
      npcRoll: true,
      genCount: 2,
      genSides: 6,
      genMod: 3,
    });

    expect(parseNpcRoll("Força: 6", "Guarda", "generic")).toEqual({
      label: "Guarda · Força",
      characterName: "Guarda",
      npcRoll: true,
      genCount: 6,
      genSides: 6,
      genMod: 0,
    });
  });

  it("returns null for non-roll text", () => {
    expect(parseNpcRoll("Usa capa escura", "Helena", "vtm_v5")).toBeNull();
    expect(parseNpcRoll("", "Helena", "vtm_v5")).toBeNull();
  });
});
