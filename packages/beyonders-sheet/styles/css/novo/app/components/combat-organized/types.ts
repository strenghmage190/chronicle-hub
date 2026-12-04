import type { CombatRollContext, GuardStance } from "../../../../../../combat";
import type { AgentData } from "../../../../../../types";
import { ActiveCombatBuff, Attack, BeyonderAbility, InventoryItem, LearnedLanguage, LearnedParticle, ProtectionItem, Ritual } from "../../../../../../types";

export type { Attack, ActiveCombatBuff, ProtectionItem, Ritual, LearnedParticle, InventoryItem };

export type AttackDraft = Omit<Attack, "id"> & { id?: string; inventoryItemId?: number };

export interface WeaponModalProps {
  initial: AttackDraft;
  skillsGerais: { name: string; pts: number; attr?: string }[];
  onSave: (atk: AttackDraft) => void;
  onClose: () => void;
}

export interface CombatTabContentProps {
  agent: AgentData;
  whisperPoints: number;
  willPoints: number;
  attacks: Attack[];
  protections: ProtectionItem[];
  initiativePool: number;
  absorptionPool: number;
  sequence?: number;
  agentAttrs: Record<string, number>;
  skillsGerais: { name: string; pts: number; attr?: string }[];
  skillsSociais?: { name: string; pts: number; attr?: string }[];
  skillsInvestigativas?: { name: string; pts: number; attr?: string }[];
  occultismPoints?: number;
  spiritualityCurrent?: number;
  furyPoints?: number;
  hasTirano?: boolean;
  beyonderAbilities?: BeyonderAbility[];
  learnedLanguages?: LearnedLanguage[];
  selectedLanguageEffectIds?: string[];
  activeBuffs?: ActiveCombatBuff[];
  magicParticles?: LearnedParticle[];
  combatSpells?: Ritual[];
  inventoryItems?: InventoryItem[];
  onUpdateInventoryItems?: (items: InventoryItem[]) => void;
  onUpdateCombatSpells?: (spells: Ritual[]) => void;
  onUpdateSelectedLanguageEffects?: (ids: string[]) => void;
  onUpdateActiveBuffs?: (buffs: ActiveCombatBuff[]) => void;
  onCreateQuickRitual?: (ritual: Omit<Ritual, "id">) => void;
  onOpenNarrativeDiceRoller?: (config: {
    rollContext?: CombatRollContext;
    actionName: string;
    skillName?: string;
    attrPool: number;
    skillPool: number;
    bonusPool?: number;
    damageFormula?: string;
    damageFlatBonus?: number;
    rollBuffOptions?: Array<{
      id: string;
      name: string;
      skillBonus?: number;
      attributeBonus?: number;
      selected?: boolean;
    }>;
  }) => void;
  onUpdateAttacks: (a: Attack[]) => void;
  onUpdateProtections: (p: ProtectionItem[]) => void;
  onFuryChange?: (v: number) => void;
  onSpendPE?: (amount: number) => void;
  customDeslocamento?: number | null;
  customInitiative?: number | null;
  customAbsorption?: number | null;
  customEsquiva?: number | null;
  customBloqueio?: number | null;
  onUpdateCharacter?: (partial: Record<string, any>) => void;
}

export interface ArsenalSectionProps {
  attacks: Attack[];
  sectionsOpen: { arsenal: boolean };
  toggleSection: (section: "arsenal") => void;
  setWeaponModal: (atk: AttackDraft) => void;
  calcPool: (atk: Attack) => number;
  openAttack: string | null;
  setOpenAttack: (id: string | null) => void;
  mythicCost: (atk: Attack) => string | undefined;
  rollAttack: (atk: Attack, mythic?: boolean) => void;
  rolling: string | null;
  getAttr: (name: string) => number;
  getSkill: (name: string) => number;
  addUpgradeToAttack: (attackId: string) => void;
  updateUpgradeOnAttack: (attackId: string, upgradeId: string, patch: any) => void;
  removeUpgradeFromAttack: (attackId: string, upgradeId: string) => void;
  handleDeleteAttack: (attackId: string) => void;
  updateAttackById?: (attackId: string, updater: (a: Attack) => Attack) => void;
  inventoryItems?: InventoryItem[];
  onUpdateInventoryItems?: (items: InventoryItem[]) => void;
}

export interface CombatStatsHeaderProps {
  initiativePool: number;
  absorptionPool: number;
  furyPoints: number;
  hasTirano: boolean;
  rolling: string | null;
  rollInitiative: () => void;
  rollAbsorption: () => void;
  onFuryChange: (v: number) => void;
  guards: Array<{ stance: GuardStance; stanceLabel: string; pool: number; attributeName: string; skillName: string; overrideKey?: string }>;
  rollGuard: (stance: GuardStance) => void;
  customInitiative?: number | null;
  customAbsorption?: number | null;
  customEsquiva?: number | null;
  customBloqueio?: number | null;
  customDeslocamento?: number | null;
  raciocinio: number;
  prontidao: number;
  destreza: number;
  vigor: number;
  armorBonus: number;
  sequence?: number;
  onUpdateCharacter?: (partial: Record<string, any>) => void;
}

export interface ProtectionsSectionProps {
  protections: ProtectionItem[];
  addingProtection: boolean;
  setAddingProtection: (v: boolean) => void;
  handleAddProtection: (p: Omit<ProtectionItem, "id">) => void;
  handleDeleteProtection: (id: number) => void;
  handleEquipProtection: (id: number) => void;
}

export interface ManualRollsSectionProps {
  rollSelfControlManual: (testType: "vontade" | "alma") => void;
}

export const CINZEL_STYLE: React.CSSProperties = { fontFamily: "'Cinzel', serif" };
export const CIN_STYLE_VIOLET: React.CSSProperties = { ...CINZEL_STYLE, textShadow: "0 0 10px rgba(139, 92, 246, 0.3)" };
export const CIN_STYLE_AMBER: React.CSSProperties = { ...CINZEL_STYLE, textShadow: "0 0 10px rgba(245, 158, 11, 0.3)" };
export const CIN_STYLE_BLUE: React.CSSProperties = { ...CINZEL_STYLE, textShadow: "0 0 10px rgba(59, 130, 246, 0.3)" };
export const CIN_STYLE_INDIGO: React.CSSProperties = { ...CINZEL_STYLE, textShadow: "0 0 10px rgba(99, 102, 241, 0.3)" };
export const CIN_STYLE_RED: React.CSSProperties = { ...CINZEL_STYLE, textShadow: "0 0 10px rgba(239, 68, 68, 0.3)" };

export const ATTRIBUTES = [
  "forca",
  "destreza",
  "vigor",
  "carisma",
  "manipulacao",
  "autocontrole",
  "percepcao",
  "inteligencia",
  "raciocinio",
  "espiritualidade",
];

export const EMPTY_ATTACK: Omit<Attack, "id"> = {
  name: "",
  damageFormula: "",
  quality: "Comum",
  specialQualities: "",
  enhancements: "",
  skill: "",
  attribute: "forca",
  secondaryAttribute: "",
  bonusAttack: 0,
  range: "",
  ammo: 0,
  maxAmmo: 0,
};
