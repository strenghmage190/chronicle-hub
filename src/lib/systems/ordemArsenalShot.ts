import type { Impact } from "@/lib/systems/ordemImpact";
import { hit, type attackPool, type damage, type Weapon } from "@/components/devkit/ordemCombat";
import type { OrdemRollRecord } from "@/components/devkit/OrdemRollModal";
import type { Edition } from "./ordemEdition";

export type ArsenalShot = {
  impact?: Impact;
  id: string;
  weapon: Weapon;
  defense: number;
  cost: number;
  skill: string;
  rolls: number[];
  dice: ReturnType<typeof attackPool>;
  harm: ReturnType<typeof damage>;
  normal?: ReturnType<typeof damage>;
  critical?: ReturnType<typeof damage>;
  test?: OrdemRollRecord | null;
  rerolled?: boolean;
  wounds?: number[];
};

export const arsenalShotPath = (edition: Edition) => "ordemDossiers." + edition + ".arsenalShot";

export function readArsenalShot(data: Record<string, unknown> | undefined, edition: Edition) {
  if (edition === "vigilia") return undefined;
  return (
    (data?.ordemDossiers as Partial<Record<Edition, { arsenalShot?: ArsenalShot | null }>> | undefined)?.[
      edition
    ]?.arsenalShot ?? undefined
  );
}

export function rerollArsenalShot(
  shot: ArsenalShot,
  result: Pick<OrdemRollRecord, "diceSides" | "formula" | "dice" | "inspirationBonus">,
) {
  const extra = result.inspirationBonus ?? 0;
  const dice = {
    ...shot.dice, faces: result.diceSides ?? shot.dice.faces, formula: result.formula,
    bonus:shot.dice.bonus+extra, ...(extra && { commanderWeakness:true }),
  };
  const check = hit(dice, shot.weapon, result.dice, shot.defense);
  return {
    outcome: check.critical ? "Acerto crítico" : check.success ? "Acerto" : check.outcome,
    shot: {
      ...shot,
      dice,
      rolls: result.dice,
      rerolled: true,
      test: null,
      harm: (check.critical ? shot.critical : shot.normal) ?? shot.harm,
    },
  };
}
