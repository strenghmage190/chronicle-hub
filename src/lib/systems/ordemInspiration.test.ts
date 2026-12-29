import { expect, it } from "vitest";
import { commander, inspiredRoll, validInspiration, type InspirationTest } from "./ordemInspiration";

const test: InspirationTest = {
  id: "first",
  leader: "ana",
  label: "Atletismo",
  difficulty: 18,
  expires: 120_000,
  pool: { count: 2, bonus: 5, low: false, extraD4: false, lucky: false },
};

it("usa alcance e marcos de cada livro", () => {
  expect(commander("arquivo", "Combatente", "Comandante de Campo", 60)).toMatchObject({
    potential: false,
    range: "curto",
  });
  expect(commander("arquivo", "Combatente", "Comandante de Campo", 65)?.range).toBe("médio");
  expect(commander("legado", "", "Comandante de Campo", 20)?.potential).toBe(true);
  expect(commander("legado", "", "Comandante de Campo", 70)?.range).toBe("longo");
  expect(commander("legado", "", "Comandante de Campo", 5)).toBeUndefined();
  expect(commander("vigilia", "Combatente", "Comandante de Campo", 99)).toBeUndefined();
});

it("refaz todo o teste, com os dois d20 opcionais e d4 separado", () => {
  const faces = [2, 3, 15, 10, 4];
  const result = inspiredRoll("legado", { ...test, pool: { ...test.pool, extraD4: true } }, true, () =>
    faces.shift()!,
  );
  expect(result).toMatchObject({ total: 24, dice: [2, 3, 15, 10, 4], diceSides: [20, 20, 20, 20, 4] });
  expect(validInspiration(test, 120_000)).toBe(false);
});

it("conserva o dado menor e permite uma só troca de Afortunado", () => {
  const faces = [1, 11, 1, 12];
  const result = inspiredRoll(
    "arquivo",
    { ...test, pool: { ...test.pool, low: true, lucky: true } },
    false,
    () => faces.shift()!,
  );
  expect(result).toMatchObject({ total: 6, dice: [11, 1] });
  expect(faces).toEqual([12]);
});
