import type { DiceLogEntry } from "@/lib/v5/types";

export function trayEntries(logs: DiceLogEntry[], campaign: string, gm: boolean) {
  return logs.filter((e) => e.campaignId === campaign && (!e.isSecret || gm));
}

// Restore choices only. The live sheet supplies all bonuses and resource balances.
export function replaySetup(e: DiceLogEntry, uid: string, id?: string) {
  if (
    e.system !== "etmos" ||
    e.rollType !== "etmos_test" ||
    e.rollerUid !== uid ||
    e.details?.characterId !== id ||
    e.details?.contested
  )
    return;
  const setup = e.details?.setup as Record<string, unknown> | undefined;
  if (
    !setup ||
    typeof setup.kind !== "string" ||
    ["Fadiga", "Prova", "Recuperação", "Rituais de adivinhação", "Teste de NPC"].includes(setup.kind) ||
    typeof setup.label !== "string" ||
    typeof setup.mod !== "number" ||
    !Number.isSafeInteger(setup.mod) ||
    typeof e.details.difficulty !== "number" ||
    !Number.isSafeInteger(e.details.difficulty) ||
    !Array.isArray(setup.applied) ||
    !setup.applied.every((x) => typeof x === "string")
  )
    return;
  return {
    kind: setup.kind,
    label: setup.label,
    mod: setup.mod,
    extra: typeof setup.extra === "number" && [1, 2, 3].includes(setup.extra) ? setup.extra : 0,
    applied: setup.applied as string[],
    difficulty: e.details.difficulty,
    magic: setup.magic === true,
  };
}
