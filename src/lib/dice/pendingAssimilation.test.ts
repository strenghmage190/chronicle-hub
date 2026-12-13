import { createDefaultAssimilacaoData } from "../systems/assimilacao";
import { describe, expect, it } from "vitest";
import { rollAssimilacaoPool } from "./engine";
import {
  pendingKey,
  readPending,
  rollCost,
  healthPenalty,
  selectionTotals,
  type AssimilationTray,
} from "./pendingAssimilation";

const roll: AssimilationTray = {
  kind: "assimilacao",
  id: "roll-1",
  confirmed: false,
  secret: false,
  sheetId: "lia",
  label: "Percepção",
  owner: "Lia",
  keepAll: false,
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
    expect(
      new Set([
        pendingKey("a", "b", "lia", true),
        pendingKey("a", "b", "lia", false),
        pendingKey("a", "c", "lia", false),
        pendingKey("b", "b", "lia", false),
      ]),
    ).toHaveLength(4);
  });
  it("ignora dados inválidos ou já confirmados", () => {
    for (const raw of [
      "{",
      "null",
      json.replace("roll-1", "../1"),
      json.replace("[1,0]", "[0,0]"),
      json.replace('"confirmed":false', '"confirmed":true'),
      json.replace('"faceIndex":1', '"faceIndex":99'),
    ]) {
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
    expect(rollCost({ ...roll, byInstinct: true, res: { ...roll.res, keepCount: 4 } })).toEqual({
      determination: 2,
      assimilation: 1,
    });
    expect(rollCost({ ...roll, keepAll: true })).toEqual({ determination: 0, assimilation: 0 });
    expect(rollCost({ ...roll, sheetId: undefined })).toEqual({ determination: 0, assimilation: 0 });
  });
});

it("reserva a Origem sem cobrar Empenho e cobra a troca apenas sem Assimilação", () => {
  const chosen = { ...roll, origin: "ocupacao" as const, perseverance: true };
  expect(rollCost(chosen)).toEqual({ determination: 1, assimilation: 0 });
  expect(
    rollCost({ ...chosen, byInstinct: true, substitute: true, res: { ...roll.res, keepCount: 4 } }),
  ).toEqual({ determination: 4, assimilation: 0 });
  expect(
    readPending(JSON.stringify({ roll: { ...chosen, origin: "inexistente" }, kept: [] }), "lia", false),
  ).toBeNull();
});

it("mantém a seleção anterior à correção da tabela sem aceitar faces antigas em testes novos", () => {
  const legacy = { ...roll, res: { ...roll.res, dice: roll.res.dice.map((d) => ({ ...d, pressao: 1 })) } };
  const encode = (edition?: number) => JSON.stringify({ roll: { ...legacy, edition }, kept: [1] });
  expect(readPending(encode(), "lia", false)?.roll.res.dice[1].pressao).toBe(1);
  expect(readPending(encode(2), "lia", false)).toBeNull();
});

it("aplica a Saúde só em testes e soma todos os símbolos no dano", () => {
  const sheet = createDefaultAssimilacaoData();
  const per = 1 + sheet.instincts.potencia + sheet.instincts.resolucao;
  expect([0, 1, 2, 3, 4, 5].map((n) => healthPenalty({ ...sheet, healthDamage: n * per }))).toEqual([
    0, 0, 1, 1, 2, 2,
  ]);
  const test = { ...roll, penalty: 1, res: rollAssimilacaoPool({ d12Count: 1, rng: () => 10 / 12 }) };
  expect(selectionTotals(test, [0]).sucesso).toBe(0);
  expect(selectionTotals({ ...test, perseverance: true }, [0]).sucesso).toBe(1);
  expect(selectionTotals({ ...test, damage: true, keepAll: true }, [0]).damage).toBe(4);
});

it("exige Determinação para agir em Saúde 2/1 e desconta apenas Adaptações mantidas", () => {
  const action = { ...roll, penalty: 2, res: rollAssimilacaoPool({ d12Count: 1, rng: () => 10 / 12 }) };
  expect(rollCost(action).determination).toBe(1);
  expect(selectionTotals({ ...action, perseverance: true }, [0]).sucesso).toBe(0);
  expect(selectionTotals({ ...action, adaptHealth: true }, [0])).toMatchObject({
    adaptacao: 1,
    sucesso: 1,
    adapted: 1,
  });
  expect(selectionTotals({ ...action, critical: true, adaptHealth: true }, [0])).toMatchObject({
    adaptacao: 0,
    sucesso: 1,
    adapted: 2,
  });
  expect(selectionTotals({ ...action, critical: true, adaptHealth: true }, []).adapted).toBe(0);
});
