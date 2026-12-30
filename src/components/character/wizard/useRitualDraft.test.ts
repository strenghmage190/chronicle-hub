import { describe, expect, it, vi } from "vitest";
import { creationDraftKey, draftField, draftStep } from "./useRitualDraft";

describe("Rascunhos de criação", () => {
  it("separa sistema, campanha e usuário até quando os IDs têm delimitadores", () => {
    const keys = new Set([
      creationDraftKey("generic", "a:b", "c"),
      creationDraftKey("generic", "a", "b:c"),
      creationDraftKey("generic", "a", "c"),
      creationDraftKey("vtm_v5", "a", "c"),
      creationDraftKey("vtm_v20", "a", "c"),
      creationDraftKey("assimilacao", "a", "c"),
      creationDraftKey("ordem_paranormal", "a", "c"),
      creationDraftKey("beyonders", "a", "c"),
      creationDraftKey("etmos", "a", "c"),
    ]);
    expect(keys.size).toBe(9);
  });

  it.each([[0, 5], [1, 8]])("restaura apenas etapas válidas a partir de %i", (first, count) => {
    const set = vi.fn();
    const field = draftStep(first, set, count, first);
    for (const step of [first - 1, first, first + 0.5, first + count - 1, first + count, "2", null])
      field.restore(step);
    expect(set.mock.calls).toEqual([[first], [first + count - 1]]);
  });

  it("não troca uma lista de escolhas por dados de outro tipo", () => {
    const set = vi.fn();
    const field = draftField<string[]>([], set);
    for (const value of [null, {}, true, "a", ["a"]]) field.restore(value);
    expect(set.mock.calls).toEqual([[["a"]]]);
  });
});
