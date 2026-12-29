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

it("reads narrative faces from both Beyonders formats and keeps discarded dice distinct", () => {
  const faces = extractVisualDiceFromLog(makeEntry({
    system: "beyonders",
    details: { dice: [
      { tipo: "d12", valorNumerico: 11, selecionado: false },
      { sides: 6, value: 3, kept: true },
      { sides: 6, value: 9 },
    ] },
  }));
  expect(faces).toMatchObject([
    { sides: 12, value: 11, discarded: true },
    { sides: 6, value: 3, discarded: false },
  ]);
});

it("converts Assimilação face indices to one-based numbers and reports full pool sizes", () => {
  const entry = makeEntry({system: "assimilacao", details: {dice: Array(22).fill({dieType:"d6", faceIndex:0})}});
  expect(extractVisualDiceFromLog(entry, Infinity)).toHaveLength(22);
  expect(extractVisualDiceFromLog(entry)[0]).toMatchObject({value: 1, sides: 6});
});

describe("Ordem · dados da Vigília", () => {
  const visual = (details: DiceLogEntry["details"]) => extractVisualDiceFromLog(makeEntry({ system: "ordem_paranormal", details }))
    .map(d => [d.sides, d.tone]);
  it("mantém a ordem dos dados e só destaca pares críticos", () => {
    expect(visual({ edition:"vigilia", dice:[4,1], diceSides:[4,12] })).toEqual([[4,"normal"],[12,"normal"]]);
    expect(visual({ edition:"vigilia", dice:[6,6], formula:"d8 + d10 − 2" })).toEqual([[8,"crit"],[10,"crit"]]);
    expect(visual({ edition:"vigilia", dice:[1,1], formula:"d4 + d6" })).toEqual([[4,"botch"],[6,"botch"]]);
  });
  it("preserva registros antigos e ignora faces incompatíveis", () => {
    expect(visual({rolls:[20],diceSides:[6]})).toEqual([[20,"crit"]]);
    expect(visual({dice:[5],sides:6})).toEqual([[6,"normal"]]);
  });
});

it("distingue Pavor de dado bônus e sinaliza dados anulados na Vigília", () => {
  const show = (mode: string) => extractVisualDiceFromLog(makeEntry({system:"ordem_paranormal",rollType:"ordem_attack",
    details:{edition:"vigilia",dice:[6,3,6],diceSides:[8,6,6],fear:{mode}}}));
  expect(show("normal").map(d => d.tone)).toEqual(["normal","normal","arcane"]);
  expect(show("normal")[1].discarded).toBe(true);
  expect(show("embrace").map(d => d.tone)).toEqual(["crit","normal","crit"]);
});
