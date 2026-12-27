import { expect, it } from "vitest";
import { cast, grimoire, restriction } from "./ordemCasting";

const stats = { pv: 15, pvMax: 30, pe: 12, pd: 15, san: 18, sanMax: 24, determination: false, used: [] as string[] };
const [heal, shock, surge] = grimoire.arquivo;
const [rune] = grimoire.vigilia;

it("aplica a cura mesmo com falha por cinco e reduz a sanidade máxima", () => {
  const { patch } = cast(heal, 0, stats, 16, () => 1);
  expect(patch).toMatchObject({ pv: 21, pe: 11, san: 17, sanMax: 23 });
  expect(cast(heal, 1, stats, 23, () => 8).patch).toMatchObject({ pv: 30, pe: 9 });
});

it("converte o custo e a falha em PD sem atingir a sanidade", () => {
  const { patch } = cast(shock, 0, { ...stats, determination: true }, 10, () => 2);
  expect(patch.pd).toBe(13);
  expect(patch.sanMax).toBeUndefined();
  expect(patch.san).toBeUndefined();
});

it("separa o uso único da runa, o limite de cena e a falta de recursos", () => {
  const vigilia = { ...stats, determination: true };
  const { patch } = cast(rune, 1, vigilia, null, () => 10);
  expect(patch.pd).toBe(20);
  expect(restriction(rune, 0, { ...vigilia, ...patch })).toBeTruthy();
  expect(restriction(surge, 0, { ...stats, pe: 2 })).toBeTruthy();
  expect(restriction(surge, 0, { ...stats, used: [surge.name] })).toBeTruthy();
});
