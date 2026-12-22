import { expect, it } from "vitest";
import { positions, urbanPrey, threadStyle } from "./nightScene";
it("preserva posição individual, sentido e natureza dos fios", () => {
  const { points, width, height } = positions(17);
  expect(new Set(points.map((p) => p.x + "," + p.y)).size).toBe(17);
  expect(points.every((p) => p.x < width && p.y < height)).toBe(true);
  expect(threadStyle("Favor de sangue")).toBe("favor");
  expect(threadStyle("Laço de Sangue 3")).toBe("blood");
  expect(threadStyle("Pilar destruído")).toBe("pillar");
});
it("gera uma presa com perfil, endereço, sangue e risco", () => {
  const rows = urbanPrey(() => 0);
  expect(rows).toHaveLength(4);
  expect(rows[2]).toContain("Efêmera");
});
