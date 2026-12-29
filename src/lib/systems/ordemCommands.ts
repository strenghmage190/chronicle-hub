import type { Edition } from "./ordemEdition";

export type CommandEdition = Exclude<Edition, "vigilia">;
export type DamageSignal = { id: string; target: string; defense: number; damage: number; expires: number };
export type Breach = { id: string; recipient: string; signal: DamageSignal };
export type BreachAttack = { leader: string; grant: Breach };
export type Orders = {
  movement?: Record<string, string>;
  breach?: Breach;
  damage?: DamageSignal;
  claimedMovement?: Record<string, string>;
  claimedAttack?: Record<string, string>;
};
export const ordersPath = (edition: CommandEdition) => "ordemDossiers." + edition + ".orders";

export function ordersOf(data: Record<string, unknown> | undefined, edition: CommandEdition): Orders {
  return (
    (data?.ordemDossiers as Partial<Record<CommandEdition, { orders?: Orders }>> | undefined)?.[edition]
      ?.orders ?? {}
  );
}

export function validDamage(signal: DamageSignal, now: number) {
  return (
    !!signal.id &&
    !!signal.target.trim() &&
    signal.expires > now &&
    Number.isSafeInteger(signal.damage) &&
    signal.damage > 0 &&
    Number.isSafeInteger(signal.defense) &&
    signal.defense >= 1 &&
    signal.defense <= 999
  );
}

export function validMovementTargets(targets: string[], intelligence: number, leader: string) {
  return (
    targets.length > 0 &&
    targets.length <= intelligence &&
    !targets.includes(leader) &&
    new Set(targets).size === targets.length
  );
}
