import type { Edition } from "./ordemEdition";

export function martialPowers(edition: Edition, trail: string, nex: number, secondary: string[]) {
  const legacy = edition === "legado";
  const warrior = edition !== "vigilia" && trail === "Guerreiro";
  const has = (name: string) => legacy && secondary.includes(name);
  return {
    extra: (legacy ? warrior && nex >= 20 : edition === "arquivo" && trail === "Operações Especiais" && nex >= 40) || has("Ataque Extra"),
    counter: (warrior && nex >= 40) || has("Revidar"),
    force: (warrior && nex >= (legacy ? 60 : 65)) || has("Força Opressora"),
    breath: (legacy && warrior && nex >= 70) || has("Pegar Fôlego"),
  };
}

export const extraAttackLimit = (edition: Edition, nex: number) =>
  edition === "legado" ? 1 + [60, 80, 99].filter(mark => nex >= mark).length : 1;
export const shoveBonus = (damage: number) => 5 * Math.floor(damage / 10);
export const shoveDistance = (margin: number) => margin > 0 ? 1.5 * (1 + Math.floor(margin / 5)) : 0;
export const recoverBreath = (vig: number, pv: number, max: number, dice: number[]) =>
  Math.min(max, pv + 2 * vig + dice.reduce((sum, die) => sum + die, 0));

export type MartialTarget = { name: string; defense: number };
export type MartialFollowUp = MartialTarget & {
  id: string; kind: "extra" | "counter" | "prone"; remaining: number;
};
export type MartialStrike = { id: string; target?: MartialTarget; melee: boolean; hit: boolean; damage?: number };
export type MartialState = {
  strike?: MartialStrike | null;
  pending?: MartialFollowUp | null;
  extraRound?: string | null;
  counterUsed?: boolean;
  forceUsed?: string | null;
  prone?: MartialTarget | null;
  maneuver?: { kind: "shove" | "trip"; target: string; dice: number[]; total: number; opposing: number; won: boolean; tied: boolean; bonus: number; distance: number } | null;
  breaths?: number;
  healing?: { dice: number[]; restored: number } | null;
};

export const martialPath = (edition: Edition) => "ordemDossiers." + edition + ".martial";

export function martialState(data: Record<string, unknown> | undefined, edition: Edition): MartialState {
  const dossiers = data?.ordemDossiers as Partial<Record<Edition, { martial?: MartialState }>> | undefined;
  return edition === "vigilia" ? {} : dossiers?.[edition]?.martial ?? {};
}
