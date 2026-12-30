import { expect, it } from "vitest";
import { pool } from "../devkit/ordemRoll";
import { recordTest, replayRoll, tableHistory } from "../devkit/ordemTable";
import { actionPayload, rollPayload, rollRow } from "./ordemRollLog";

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

it("registra o dano da Vigília com o próprio par do ataque e sem campos privados", () => {
  const roll = { formula: "d8 + d6", faces: [8,6], rolls: [7,4], total: 11,
    verdict: "Sucesso", difficulty: 7, damage: 9, effect: "texto reservado" };
  const entry = actionPayload({ uid:"gm", displayName:"Mestre" }, "vigilia", "Guia", "Ana", "Corte", roll);
  expect(entry.details.diceSides).toEqual([8,6]);
  expect(JSON.stringify(entry)).not.toContain("reservado");
  expect(rollRow({ ...entry, id:"1", campaignId:"c", isSecret:true })).toMatchObject({
    actor:"Guia", secret:true, skill:"Corte → Ana", outcome:"Sucesso · Dano 9", rolls:[7,4]
  });
});

it("reproduz o menor dado salvo e preserva o elemento sem inventar faces antigas", () => {
  const row = recordTest({ actor: "Lia", element: "Energia", attribute: "Agilidade", secret: true, dt: 7,
    dice: pool("arquivo", 0, 5), rolls: [19, 2] });
  const saved = rollRow({ ...rollPayload(row, "gm", "Mestre"), id: "id", campaignId: "c", isSecret: true });
  expect(saved.element).toBe("Energia");
  expect(replayRoll(saved)).toMatchObject({ rolls: [19,2], faces: [20,20], keptIndex: 1, total: 7, bonus: 5 });
  expect(replayRoll({ ...saved, dice: { formula: "" } })).toBeUndefined();
  expect(replayRoll({ ...saved, keptIndex: 2 })).toBeUndefined();
  expect(replayRoll({ ...saved, rolls: [21,2] })).toBeUndefined();
});

it("usa o valor escolhido na bandeja e não trata dados subtraídos como bônus", () => {
  const entry = { id:"r", campaignId:"c", system:"ordem_paranormal" as const, rollerUid:"gm",
    rollerName:"Mestre", label:"Teste", outcome:"normal", summary:"Teste", rollType:"ordem_check",
    details:{ dice:[19,3], chosen:3, bonus:5, total:8 } };
  expect(replayRoll(rollRow(entry, undefined, "arquivo"))).toMatchObject({ keptIndex:1, bonus:5, total:8 });
  expect(replayRoll(rollRow(entry, undefined, "legado"))).toBeUndefined();
  expect(replayRoll(rollRow({ ...entry, rollType:"ordem_damage",
    details:{ edition:"arquivo", dice:[6,2], diceSides:[6,4], formula:"1d6-1d4", total:4 } }))).toBeUndefined();
});
