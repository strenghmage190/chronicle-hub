import type { AssimilacaoInstinctKey, AssimilacaoKnowledgeKey, AssimilacaoPracticeKey } from "@/lib/systems/assimilacao";
import type { OrdemElement } from "@/lib/systems/ordem";

export interface DiceRollRequest {
  label: string;
  rollContext?: import("../../../packages/beyonders-sheet/combat").CombatRollContext;
  damageFormula?: string;
  challengeId?: string;
  onBeyondersSaved?: (successes: number, corruption: number, acting: number) => boolean;
  onRollCancel?: () => void;
  beyondersPool?: { d6: number; d10: number; d12: number; sequence?: number };
  npcRoll?: boolean;
  formulaMode?: boolean;
  secret?: boolean;
  characterId?: string;
  characterName?: string;
  ordemTest?: boolean;
  ordemWeapon?: { criticalThreshold: number; onAttackResult: (critical: boolean) => void };
  weaponTraits?: { attribute: string; skill: string; secondaryAttribute?: string; bonus?: number };
  attributeKey?: string;
  skillKey?: string;
  beyondersBuffs?: Array<{id:string;name:string;attributeBonus?:number;skillBonus?:number}>;
  beyondersMode?: "padrao" | "controle";
  beyondersAttribute?: number;
  beyondersSkill?: number;
  beyondersModifier?: number;
  v5Difficulty?: number;
  onHunt?: () => void;
  v5Mode?: "Frenesi" | "Remorso" | "Despertar o Sangue";
  v5HumanityImpaired?: boolean;
  v5Surge?: boolean;
  v5Pool?: number;
  v5Example?: string;
  v5Hunger?: number;
  v5BloodPotency?: number;
  v5WillpowerAvailable?: number;
  v5OpenOracle?: boolean;
  autoRoll?: boolean;
  v20Pool?: number;
  v20Diff?: number;
  v20RollType?: "v20_frenzy" | "v20_discipline";
  ordemAttr?: number;
  ordemBonus?: number;
  ordemElement?: OrdemElement;
  ordemPeCost?: number;
  attackFormula?: string;
  genCount?: number;
  genSides?: number;
  etmosDifficulty?: number;
  etmosMagic?: boolean;
  etmosCast?: { dice: number[]; summary: string; success: boolean };
  genMod?: number;
  assimGear?: { name: string; tags: string[]; range: string };
  assimNpcDamage?: boolean;
  assimDamage?: { count: number; die: "d10" | "d12" | "fixo" };
  assimSecondInstinct?: AssimilacaoInstinctKey;
  assimSecondValue?: number;
  assimInstinct?: AssimilacaoInstinctKey;
  assimAptitude?: AssimilacaoKnowledgeKey | AssimilacaoPracticeKey;
  assimD6?: number;
  assimD10?: number;
  assimD12?: number;
  assimKeepAll?: boolean;
  assimKeep?: number;
  isAssimilationTest?: boolean;
}

export const DICE_REQUEST_EVENT = "chronicle:roll-request";

export function requestDiceRoll(req: DiceRollRequest): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<DiceRollRequest>(DICE_REQUEST_EVENT, { detail: req }));
}
