import { expect, it } from "vitest";
import { changePressure, initialPressure } from "./ordemShield";

it("mantém Membrana e urgência independentes nos extremos", () => {
  const start = initialPressure(false);
  const broken = changePressure(start, { membrane: 4 });
  expect(broken).toEqual({ ...start, membrane: 4 });
  const full = changePressure(broken, { current: 15 });
  expect(full.current).toBe(4);
  expect(changePressure(full, { current: -1 })).toEqual({ ...broken, current: 0 });
  expect(start.membrane).toBe(0);
});

it("reduzir o limite não transborda nem avança a cena", () => {
  const start = initialPressure(true);
  const short = changePressure(start, { limit: 1 });
  expect(short).toEqual({ membrane: 4, limit: 2, current: 2 });
  expect(changePressure(short, { limit: 10 })).toEqual({ ...short, limit: 8 });
});
