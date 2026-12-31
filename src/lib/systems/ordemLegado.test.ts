import { describe, expect, it } from "vitest";
import { LEGADO_NEX, TRAINING_NEX, TRAIL_NEX, ORIGIN_NEX, legadoLimits, actionPointsMax } from "./ordemLegado";

describe("Renascimento Legado, pp. 11 e 169–170", () => {
  it("tem uma fonte de avanço por nível, inclusive treinamento em 65%", () => {
    expect(LEGADO_NEX).toEqual([...Array.from({ length: 19 }, (_, i) => (i + 1) * 5), 99]);
    expect(ORIGIN_NEX).toEqual([5, 25, 45, 75, 95]);
    expect(TRAINING_NEX).toEqual([15, 35, 55, 65, 85]);
    expect(TRAIL_NEX).toEqual([10,20,30,40,50,60,70,80,90,99]);
  });
  it("começa com os valores iniciais e soma um incremento por avanço", () => {
    expect(legadoLimits(5, 0, 0)).toEqual({ pvMax: 10, peMax: 2, sanMax: 15 });
    expect(legadoLimits(10, 1, 3)).toEqual({ pvMax: 16, peMax: 15, sanMax: 18 });
    expect(legadoLimits(30, 2, 2)).toEqual({ pvMax: 44, peMax: 31, sanMax: 30 });
    expect(legadoLimits(95, 1, 1)?.sanMax).toBe(69);
    expect(legadoLimits(99, 1, 1)).toEqual({ pvMax: 88, peMax: 61, sanMax: 72 });
    expect(legadoLimits(0, 1, 1)).toBeUndefined();
    expect(legadoLimits(100, 1, 1)).toBeUndefined();
  });
  it("garante três PA e acompanha AGI acima disso", () => {
    expect([0, 2, 3, 4, 5, 6].map(actionPointsMax)).toEqual([3, 3, 3, 4, 5, 6]);
  });
});
