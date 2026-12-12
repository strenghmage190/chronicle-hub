import { describe, expect, it } from "vitest";
import { rollAssimilacaoPool } from "./engine";
import { pendingKey, readPending, rollCost, type AssimilationTray } from "./pendingAssimilation";

const roll: AssimilationTray = {
  kind: "assimilacao", id: "roll-1", confirmed: false, secret: false, sheetId: "lia",
  label: "Percepção", owner: "Lia", keepAll: false,
  res: rollAssimilacaoPool({ d6Count: 4, keepCount: 2, rng: () => 0.3 }),
};
const json = JSON.stringify({ roll, kept: [1, 0] });

describe("Bandeja de Assimilação", () => {
  it("retoma faces e seleção sem sortear outra vez e separa as permissões", () => {
    expect(readPending(json, "lia", false)).toEqual({ roll, kept: [1, 0] });
    expect(readPending(json, "outra", true)).toBeNull();
    const secret = JSON.stringify({ roll: { ...roll, secret: true }, kept: [] });
    expect(readPending(secret, "lia", false)).toBeNull();
    expect(readPending(secret, "lia", true)?.roll.secret).toBe(true);
    expect(new Set([pendingKey("a","b","lia",true), pendingKey("a","b","lia",false),
      pendingKey("a","c","lia",false), pendingKey("b","b","lia",false)])).toHaveLength(4);
  });
  it("ignora dados inválidos ou já confirmados", () => {
    for (const raw of ["{", "null", json.replace("roll-1", "../1"), json.replace("[1,0]", "[0,0]"),
      json.replace('"confirmed":false', '"confirmed":true'), json.replace('"faceIndex":1','"faceIndex":99')]) {
      expect(readPending(raw, "lia", true)).toBeNull();
    }
  });
  it("exige todos os dados em um teste que mantém a parada inteira", () => {
    const all = { ...roll, keepAll: true, res: { ...roll.res, keepCount: roll.res.dice.length } };
    expect(readPending(JSON.stringify({ roll: all, kept: [0] }), "lia", false)).toBeNull();
    const complete = { roll: all, kept: [0, 1, 2, 3] };
    expect(readPending(JSON.stringify(complete), "lia", false)).toEqual(complete);
  });
  it("calcula o custo final com Empenho, Instinto e testes de manter todos", () => {
    expect(rollCost(roll)).toEqual({ determination: 1, assimilation: 0 });
    expect(rollCost({ ...roll, byInstinct: true })).toEqual({ determination: 0, assimilation: 1 });
    expect(rollCost({ ...roll, byInstinct: true, res: {...roll.res, keepCount: 4} })).toEqual({ determination: 2, assimilation: 1 });
    expect(rollCost({ ...roll, keepAll: true })).toEqual({ determination: 0, assimilation: 0 });
    expect(rollCost({ ...roll, sheetId: undefined })).toEqual({ determination: 0, assimilation: 0 });
  });
});
