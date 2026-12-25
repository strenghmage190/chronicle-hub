import { it, expect } from "vitest";
import { pocketRows } from "./pocketRows";
import type { CharacterData } from "@/lib/v5/types";
it("não altera outros campos e respeita o limite de Fome", () => {
  const sheet = {
    hunger: 5,
    systemData: { extra: false },
  } as unknown as CharacterData;
  const [row] = pocketRows(sheet, "vtm_v5");
  expect(row.change(1)).toEqual({ hunger: 5 });
  expect(row.change(-1)).toEqual({ hunger: 4 });
});
it.each([
  "generic",
  "vtm_v20",
  "etmos",
  "ordem_paranormal",
  "assimilacao",
] as const)("mantém campos antigos em %s", (system) => {
  const sheet = { systemData: { extra: false } } as unknown as CharacterData;
  const rows = pocketRows(sheet, system);
  expect(rows.length).toBeGreaterThan(0);
  for (const row of rows) {
    expect(row.change(1).systemData?.extra).toBe(false);
    expect(Number.isFinite(row.current)).toBe(true);
  }
});
