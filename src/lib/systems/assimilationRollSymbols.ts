import type { DiceLogEntry } from "@/lib/v5/types";

export type AssimilationPressureUse = "collapse" | "clock" | "event" | "wear" | "complication";

export interface AssimilationObjectiveClock {
  id: string;
  title: string;
  successes: number;
  target: number;
  pressures: number;
}

export function spendableAssimilationSymbols(roll: Pick<DiceLogEntry, "system" | "rollType" | "details">) {
  if (roll.system !== "assimilacao" || roll.rollType !== "assimilacao_pool" || roll.details?.symbolsSpendable !== true) {
    return { adaptations: 0, pressures: 0 };
  }
  const count = (value: unknown) =>
    typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : 0;
  return { adaptations: count(roll.details.adaptacao), pressures: count(roll.details.pressao) };
}
