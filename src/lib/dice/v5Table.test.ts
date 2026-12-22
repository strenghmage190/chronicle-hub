import { expect, it } from "vitest";
import { exampleSettings, examplePool, tableDestination, tableVerdict } from "./v5Table";
import { rollV5Pool, rerollV5WithWillpower } from "./engine";

it("nunca escolhe o canal reservado para jogador e respeita o destino local", () => {
  expect(tableDestination(false, true, false)).toBe("Pública");
  expect(tableDestination(true, true, false)).toBe("Secreta");
  expect(tableDestination(true, true, true)).toBe("Local");
});
it("não inventa DT ou gasto de Vontade na rerrolagem manual", () => {
  const result = rerollV5WithWillpower({
    normalDice: [1, 2],
    hungerDice: [10],
    selectedNormalIndices: [0],
    difficulty: 1,
    rng: () => 0.99,
  });
  expect(result.hungerDice).toEqual([10]);
  expect(tableVerdict(result, true, false)).toEqual({
    title: "DT livre",
    outcome: "free",
    summary: "4 sucesso(s) · DT livre",
  });
  expect(tableVerdict(result, false, true).title).toBe("Crítico bestial");
  expect(
    tableVerdict(
      rollV5Pool(2, 1, 2, () => 0),
      false,
      false,
    ).title,
  ).toBe("Falha bestial");
});
it("lê paradas editoriais sem converter a dificuldade em tamanho de parada", () => {
  expect(
    examplePool("**Parada de Dados:** Raciocínio + Perseverança (Dif. 3+) - **Sistema:** texto")?.label,
  ).toBe("Raciocínio + Perseverança (Dif. 3+)");
  expect(examplePool("Rolar 5d10")?.v5Pool).toBe(5);
  expect(examplePool("Parada: Nenhuma.")).toBeUndefined();
});

it("aplica a DT editorial e só soma uma parada totalmente identificada", () => {
  const options = [
    { label: "Raciocínio", value: 2 },
    { label: "Perseverança", value: 2 },
  ];
  expect(exampleSettings("Raciocínio + Determinação (Dif. 3+)", options)).toEqual({ pool: 4, difficulty: 3 });
  expect(exampleSettings("Raciocínio + Auspícios", options).pool).toBeUndefined();
});
