import { expect, it } from "vitest";
import type { DiceLogEntry } from "@/lib/v5/types";
import { replaySetup, trayEntries } from "./trayHistory";
const setup = { kind: "Mente", mod: -1, label: "Vigília", magic: false, applied: ["Pesquisador"] };
const entry: DiceLogEntry = {
  campaignId: "A",
  id: "1",
  rollerUid: "u",
  rollerName: "Lia",
  system: "etmos",
  rollType: "etmos_test",
  label: "Mente",
  summary: "",
  outcome: "success",
  details: { characterId: "x", difficulty: 7, setup, bonus: 6, total: 15 },
};
it("isola campanhas e reservas mesmo com entregas fora de ordem", () => {
  const secret = { ...entry, isSecret: true },
    another = { ...entry, campaignId: "B" };
  const logs = [another, secret, entry];
  expect(trayEntries(logs, "A", true)).toEqual([secret, entry]);
  expect(trayEntries(logs, "B", false)).toEqual([another]);
  expect(trayEntries(logs, "A", false)).toEqual([entry]);
});
it("recupera só escolhas, sem importar o resultado ou bônus anterior", () => {
  expect(replaySetup(entry, "u", "x")).toEqual({ ...setup, extra: 0, difficulty: 7 });
  expect(replaySetup(entry, "v", "x")).toBeUndefined();
  expect(replaySetup(entry, "u", "y")).toBeUndefined();
  for (const details of [
    {},
    { ...entry.details, contested: true },
    { ...entry.details, setup: { ...setup, kind: "Prova" } },
  ])
    expect(replaySetup({ ...entry, details }, "u", "x")).toBeUndefined();
  expect(replaySetup({ ...entry, rollType: "etmos_cast" }, "u", "x")).toBeUndefined();
});
