import type { Edition } from "./ordemEdition";

export type CommandEdition = Exclude<Edition, "vigilia">;
export type DamageSignal = { id: string; target: string; defense: number; damage: number; expires: number };
export type Breach = { id: string; recipient: string; signal: DamageSignal; weakness?: boolean };
export type BreachAttack = { leader: string; grant: Breach };
export type Orders = {
  movement?: Record<string, string>;
  movementWeakness?: Record<string, boolean>;
  standard?: Record<string, CommandGrant>;
  claimedStandard?: Record<string, string>;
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

export type StandardOrder = "lead" | "official";
export type CommandGrant = { id: string; kind: StandardOrder; weakness: boolean };
export type CommandOptions = {
  name: string;
  cost: number;
  reach: "médio" | "longo";
  full: boolean;
  terrain: boolean;
};

export function standardOrder(
  edition: CommandEdition,
  kind: StandardOrder,
  nex: number,
): CommandOptions | undefined {
  if (kind === "lead") {
    if (edition !== "legado" || nex < 80) return;
    return { name: "Liderar em Combate", cost: 2, reach: "longo", full: false, terrain: false };
  }
  if (nex < 99) return;
  const legacy = edition === "legado";
  return {
    name: "Oficial Comandante",
    cost: 5,
    reach: legacy ? "longo" : "médio",
    full: legacy,
    terrain: legacy,
  };
}

export const exposesWeakness = (edition: CommandEdition, nex: number) => edition === "legado" && nex >= 90;

export function weaknessBonuses() {
  // No Legado, +1 de margem de ameaça é +1 para acertar (capítulo de combate).
  return { attack: 3 };
}

export function validOrderTargets(targets: string[], leader: string) {
  return validMovementTargets(targets, 500, leader);
}
