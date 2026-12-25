import { it, expect } from "vitest";
import { archetypes } from "./enemies";
import { rollDraft, validateDraft } from "./npcDraft";
import type { CampaignSystem } from "../systems/types";
it.each(Object.keys(archetypes) as CampaignSystem[])(
  "gera e preserva campos em %s",
  (system) => {
    const first = rollDraft(system, ["Contato"], undefined, [], () => 0);
    const next = rollDraft(
      system,
      ["Outro"],
      first,
      ["name", "block", "relationship"],
      () => 0.9,
    );
    expect(next.name).toBe(first.name);
    expect(next.roleTitle).toBe("Outro");
    expect(next.block).toEqual(first.block);
    expect(next.block.system).toBe(system);
    expect(validateDraft(next)).toBe("");
    expect(first.secret).not.toBe(next.secret);
  },
);
it("preserva o rascunho e explica bloqueios incompatíveis", () => {
  const first = rollDraft("generic", ["Contato"], undefined, [], () => 0);
  const locked = rollDraft(
    "generic",
    ["Outro"],
    first,
    ["hpCurrent"],
    () => 0.9,
  );
  expect(locked.block.hpCurrent).toBe(first.block.hpCurrent);
  locked.block.hpCurrent = locked.block.hpMax + 1;
  expect(validateDraft(locked)).toMatch(/máximo/);
  expect(first.block.hpCurrent).toBe(first.block.hpMax);
});

it("mantém mutações fixadas e rejeita limites incompatíveis sem alterar a ficha", () => {
  const first = rollDraft("assimilacao", [], undefined, [], () => 0.9);
  const [a, b] = first.block.assimilationMutationCodes!;
  const locks = [`mutation:${a}`, `mutation:${b}`] as const;
  expect(() =>
    rollDraft("assimilacao", [], first, [...locks], () => 0, 1),
  ).toThrow(/2 mutações/);
  expect(first.block.assimilationMutationCodes).toHaveLength(3);
  const next = rollDraft("assimilacao", [], first, [...locks], () => 0, 2);
  expect(next.block.assimilationMutationCodes).toEqual([a, b]);
  expect(next.block.disciplinesOrPowers).toEqual(
    first.block.disciplinesOrPowers.slice(0, 2),
  );
});
