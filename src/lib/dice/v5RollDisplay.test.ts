import { expect, it } from "vitest";
import type { DiceLogEntry } from "@/lib/v5/types";
import { v5RollDisplay } from "./v5RollDisplay";

const entry: DiceLogEntry = {
  id: "a", campaignId: "c", system: "vtm_v5", rollerName: "Lu", rollerUid: "l",
  label: "Teste", summary: "Registro antigo", rollType: "v5_pool", outcome: "success", details: {},
};

it("preserva resumos antigos e zeros sem inventar margem na DT livre", () => {
  expect(v5RollDisplay(entry).summary).toBe(entry.summary);
  expect(v5RollDisplay({ ...entry, details: { successes: 0, difficulty: 0 } }))
    .toMatchObject({ outcome: "free", summary: "0 sucessos" });
});

it("separa a face dez da vitória crítica e preserva falhas com um par", () => {
  const single = v5RollDisplay({ ...entry, details: { successes: 1, normalDice: [10], difficulty: 1 } });
  expect(single.verdict?.title).toBe("Sucesso");
  expect(single.pairNote).toContain("10 sem par");
  const failed = v5RollDisplay({ ...entry, outcome: "failure", details: { successes: 4, normalDice: [10, 10], difficulty: 5 } });
  expect(failed.verdict?.title).toBe("Falha");
  expect(failed.summary).toContain("Margem -1");
  expect(failed.pairNote).toContain("+2 sucessos já incluídos");
});

it("não aplica a regra dos pares ao Despertar", () => {
  expect(v5RollDisplay({ ...entry, rollType: "v5_rouse", details: { die: 10, passed: true } }))
    .toMatchObject({ hunger: [10], pairNote: "" });
});
