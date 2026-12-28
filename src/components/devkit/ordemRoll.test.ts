import { expect, it } from "vitest";
import { adjustPool, pool, resolve } from "./ordemRoll";

it("usa o pior dado com atributo zero e só o 20 mantido garante sucesso", () => {
  const zero = pool("arquivo", 0, 5);
  expect(resolve(zero, [20, 3], 15)).toMatchObject({ total: 8, outcome: "Falha" });
  expect(resolve(pool("arquivo", 2), [3, 20], 30).outcome).toBe("Sucesso automático");
});

it("soma os dados da Vigília e aplica os críticos antes da DT", () => {
  const pair = pool("vigilia", 8, 6);
  expect(pair.faces).toEqual([8, 6]);
  expect(resolve(pair, [4, 3], 7).total).toBe(7);
  expect(resolve(pair, [5, 5], 11).outcome).toBe("Falha");
  expect(resolve(pair, [6, 6], 15).outcome).toBe("Sucesso crítico");
  expect(resolve(pair, [1, 1], 2).outcome).toBe("Falha crítica");
});

it("converte d20 extras e mede a margem do Legado sem sucesso automático", () => {
  const partial = pool("legado", 3, 5, 1);
  expect(partial.faces).toEqual([20, 20]);
  expect(resolve(partial, [12, 17], 15)).toMatchObject({ total: 25, outcome: "Sucesso crítico" });
  expect(resolve(pool("legado", 3, 5, 2), [20], 41).outcome).toBe("Falha crítica");
});

it("aplica o ajuste temporário apenas ao teste e preserva os dados da Vigília", () => {
  const original = pool("vigilia", 8, 6);
  expect(resolve(adjustPool(original, -2), [4, 3], 7).total).toBe(5);
  expect(adjustPool(original, 3)).toMatchObject({ faces: [8, 6], formula: "d8 + d6 + 3" });
  expect(resolve(original, [4, 3], 7).total).toBe(7);
});

it("permite sacrificar vários dados no Legado e preserva pelo menos um d20", () => {
  expect(pool("legado", 5, 0, 2).formula).toBe("3d20 +6");
  expect(pool("legado", 5, 0, 5).formula).toBe("1d20 +12");
  expect(pool("legado", 1, 0, 1).formula).toBe("1d20 +0");
  expect(pool("arquivo", 5, 0, 2).formula).toBe("5d20 +0");
});
