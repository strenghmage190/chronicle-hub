import { expect, it, vi } from "vitest";
import type { CharacterData } from "@/lib/v5/types";
import { rosterData } from "./rosterData";

it("normaliza uma vez por ficha e recalcula ao receber outra versão do mesmo ID", () => {
  const normalize = vi.fn((data: CharacterData["systemData"]) => data?.level ?? 1);
  const dataFor = rosterData(normalize);
  const legacy = { id: "a" } as CharacterData;
  const updated = { ...legacy, systemData: { level: 0 } };
  expect(dataFor(legacy)).toBe(1);
  expect(dataFor(legacy)).toBe(1);
  expect(dataFor(updated)).toBe(0);
  expect(dataFor(updated)).toBe(0);
  expect(normalize).toHaveBeenCalledTimes(2);
});
