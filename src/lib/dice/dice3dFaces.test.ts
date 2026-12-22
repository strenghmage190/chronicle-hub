import { describe, expect, it } from "vitest";
import { extractVisualDiceFromLog } from "./dice3dFaces";
import type { DiceLogEntry } from "@/lib/v5/types";

function makeEntry(partial: Partial<DiceLogEntry>): DiceLogEntry {
  return {
    id: "log-1",
    campaignId: "c1",
    rollerUid: "u1",
    rollerName: "Jogador",
    system: "vtm_v5",
    rollType: "pool",
    label: "Teste",
    summary: "2 sucessos",
    details: {},
    outcome: "success",
    ...partial,
  };
}

describe("extractVisualDiceFromLog", () => {
  it("extracts V5 normal and hunger dice faithfully", () => {
    const faces = extractVisualDiceFromLog(
      makeEntry({
        details: { normalDice: [10, 4], hungerDice: [1, 8] },
      })
    );
    expect(faces).toHaveLength(4);
    expect(faces[0]).toMatchObject({ value: 10, sides: 10, tone: "crit" });
    expect(faces[1]).toMatchObject({ value: 4, sides: 10, tone: "normal" });
    expect(faces[2]).toMatchObject({ value: 1, sides: 10, tone: "botch" });
    expect(faces[3]).toMatchObject({ value: 8, sides: 10, tone: "hunger" });
  });

  it("extracts Beyonders/Assimilacao multi-die pools and caps at 16", () => {
    const faces = extractVisualDiceFromLog(
      makeEntry({
        system: "assimilacao",
        details: {
          d6: [6, 2, 3, 4, 5, 1],
          d10: [9, 2, 3, 4, 5, 6],
          d12: [12, 11, 10, 9, 8, 7],
        },
      })
    );
    expect(faces).toHaveLength(16);
    expect(faces[0]).toMatchObject({ sides: 6, tone: "crit" });
    expect(faces[6]).toMatchObject({ sides: 10, tone: "crit" });
    expect(faces[12]).toMatchObject({ sides: 12, tone: "arcane" });
  });

  it("extracts generic/Ordem dice rolls", () => {
    const faces = extractVisualDiceFromLog(
      makeEntry({
        system: "ordem_paranormal",
        details: { dice: [20, 1, 14] },
      })
    );
    expect(faces).toEqual([
      { id: "g-0", value: 20, sides: 20, tone: "crit" },
      { id: "g-1", value: 1, sides: 20, tone: "botch" },
      { id: "g-2", value: 14, sides: 20, tone: "normal" },
    ]);
  });
});
