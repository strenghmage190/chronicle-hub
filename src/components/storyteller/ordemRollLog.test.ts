import { expect, it } from "vitest";
import { pool } from "../devkit/ordemRoll";
import { recordTest, tableHistory } from "../devkit/ordemTable";
import { rollPayload, rollRow } from "./ordemRollLog";

it.each(["arquivo", "vigilia", "legado"] as const)("preserva faces, resultado e audiência de %s", edition => {
  const row = recordTest({ actor: "Ana", attribute: "Vigor", secret: true, dt: 7,
    dice: pool(edition, edition === "vigilia" ? 8 : 2, 6), rolls: [4, 5] });
  const payload = rollPayload(row, "gm", "Mestre", "ana");
  const saved = rollRow({ ...payload, id: "id", campaignId: "c", isSecret: true });
  expect(saved).toMatchObject({ actor: "Ana", rolls: row.rolls, total: row.total, keptIndex: row.keptIndex, outcome: row.outcome });
  expect(tableHistory([saved], "public", "")).toEqual([]);
  expect(tableHistory([saved], "secret", "ana")).toHaveLength(1);
});

it("mantém o resumo antigo sem inventar total ou DT", () => {
  const old = rollRow({ id: "a", campaignId: "c", system: "ordem_paranormal", rollerUid: "u",
    rollerName: "Lu", rollType: "ordem", label: "Percepção", outcome: "success", summary: "Êxito", details: {} });
  expect(old).toMatchObject({ actor: "Lu", outcome: "Êxito", dt: undefined, total: undefined });
  expect(tableHistory([old], "public", "percepcao")).toHaveLength(1);
});
