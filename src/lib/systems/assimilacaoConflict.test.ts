import { it, expect } from "vitest";
import { score, advanceTurn, rollActor, invest, confirmHand, coordinate } from "./assimilacaoConflict";
it("mantém a pilha original, bloqueia saldo obrigatório e acumula progresso", () => {
  const scene = score(0, 2),
    a = scene.actors[0];
  expect(scene.goals[0].target).toBe(10);
  advanceTurn(scene);
  rollActor(a, 2, () => 0.35);
  expect(a.dice).toHaveLength(6);
  confirmHand(a);
  expect(a.locked).toBe(false);
  a.discard = [4, 5];
  confirmHand(a);
  confirmHand(a);
  expect(a.balance.pressao).toBe(4);
  invest(a, 0, "sucesso");
  expect(a.actions[0].spent.sucesso).toBe(0);
  advanceTurn(scene);
  expect(scene.round).toBe(1);
  for (let i = 0; i < 4; i++) invest(a, 0, "pressao");
  expect(a.balance.pressao).toBe(1);
  invest(a, 1, "pressao");
  advanceTurn(scene);
  expect(scene.round).toBe(2);
  expect(a.actions[1].spent.pressao).toBe(1);
  expect(a.dice.length).toBe(0);
});
it("separa as ameaças e limita os dois extremos das tabelas", () => {
  const a = score().actors[1];
  rollActor(a, 0, () => 0.95);
  expect(a.balance.sucesso).toBe(3);
  expect(coordinate(0, () => 0)).toBe(1);
  expect(coordinate(1, () => 0.9)).toBe(6);
  expect(coordinate(2, () => 0.5)).toBe(4);
});
