import { z } from "zod";
import type { CampaignSystem, CampaignTheme } from "@/lib/systems/types";

export const AttributeKeySchema = z.enum([
  "strength",
  "dexterity",
  "stamina",
  "charisma",
  "manipulation",
  "composure",
  "intelligence",
  "wits",
  "resolve",
]);

export type AttributeKey = z.infer<typeof AttributeKeySchema>;

export const SkillKeySchema = z.enum([
  "athletics",
  "brawl",
  "craft",
  "drive",
  "firearms",
  "melee",
  "larceny",
  "stealth",
  "survival",
  "animal_ken",
  "etiquette",
  "insight",
  "intimidation",
  "leadership",
  "performance",
  "persuasion",
  "streetwise",
  "subterfuge",
  "academics",
  "awareness",
  "finance",
  "investigation",
  "medicine",
  "occult",
  "politics",
  "science",
  "technology",
]);

export type SkillKey = z.infer<typeof SkillKeySchema>;

export type AttributesMap = Record<AttributeKey, number>;
export type SkillsMap = Record<SkillKey, number>;

export const SpecialtySchema = z.object({
  id: z.string(),
  skill: SkillKeySchema,
  label: z.string().min(1).max(80),
});
export type Specialty = z.infer<typeof SpecialtySchema>;

export const DisciplinePowerSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(120),
  level: z.number().int().min(1).max(5),
  cost: z.string().max(120),
  dicePool: z.string().max(120).optional().default(""),
  description: z.string().max(2000),
});
export type DisciplinePower = z.infer<typeof DisciplinePowerSchema>;

export const DisciplineSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(80),
  level: z.number().int().min(0).max(5),
  powers: z.array(DisciplinePowerSchema),
});
export type Discipline = z.infer<typeof DisciplineSchema>;

export const AdvantageTypeSchema = z.enum(["merit", "flaw", "background", "loresheet"]);
export type AdvantageType = z.infer<typeof AdvantageTypeSchema>;

export const AdvantageSchema = z.object({
  id: z.string(),
  type: AdvantageTypeSchema,
  name: z.string().min(1).max(120),
  dots: z.number().int().min(1).max(5),
  description: z.string().max(1000),
});
export type Advantage = z.infer<typeof AdvantageSchema>;

export const InventoryItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(120),
  category: z.string().max(60),
  quantity: z.number().int().min(1).max(999),
  notes: z.string().max(500),
});
export type InventoryItem = z.infer<typeof InventoryItemSchema>;

export const TouchstoneSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(120),
  conviction: z.string().max(300),
});
export type Touchstone = z.infer<typeof TouchstoneSchema>;

export type TrackerField =
  | "hunger"
  | "health_superficial"
  | "health_aggravated"
  | "willpower_superficial"
  | "willpower_aggravated"
  | "humanity"
  | "stains"
  | "xp";

export interface CharacterData {
  id: string;
  campaignId: string;
  userId: string;
  system?: CampaignSystem;
  systemData?: Record<string, unknown>;
  name: string;
  playerName: string;
  avatarUrl: string | null;
  concept: string;
  clan: string;
  generation: number;
  sire: string;
  predatorType: string;
  ambition: string;
  desire: string;
  bloodPotency: number;
  healthMax: number;
  healthSuperficial: number;
  healthAggravated: number;
  willpowerMax: number;
  willpowerSuperficial: number;
  willpowerAggravated: number;
  hunger: number;
  humanity: number;
  stains: number;
  xpCurrent: number;
  xpTotal: number;
  attributes: AttributesMap;
  skills: SkillsMap;
  specialties: Specialty[];
  disciplines: Discipline[];
  advantages: Advantage[];
  inventory: InventoryItem[];
  touchstones: Touchstone[];
  personalNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type CampaignRole = "storyteller" | "player";

export interface Campaign {
  id: string;
  name: string;
  description: string;
  inviteCode: string;
  storytellerId: string;
  memberIds: string[];
  chronicleTenets: string[];
  system?: CampaignSystem;
  theme?: CampaignTheme;
  wallpaperUrl?: string | null;
  wallpaperOpacity?: number;
  wallpaperBlur?: number;
  ecdiseCaseUrl?: string | null;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DiscoveredDocument {
  id: string;
  campaignId: string;
  title: string;
  description: string;
  imageUrl: string | null;
  tags: string[];
  source: "hub" | "ecdise";
  sourceCardId: string | null;
  submittedBy: string;
  submittedByName: string;
  isVisible: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CampaignMember {
  uid: string;
  displayName: string;
  email: string;
  role: CampaignRole;
  inviteCodeUsed?: string;
  joinedAt?: unknown;
}

export type SecretEntityType =
  | "campaign"
  | "character"
  | "npc"
  | "location"
  | "faction"
  | "session"
  | "timeline";

export interface StorytellerSecret {
  id: string;
  entityType: SecretEntityType;
  entityId: string;
  content: string;
  updatedBy: string;
  updatedAt?: unknown;
}

export type NpcVisibilityState = "hidden" | "partial" | "revealed";
export type NpcLifeStatus = "alive" | "dead" | "missing" | "torpor";
export type NpcRelationship = "ally" | "neutral" | "hostile" | "unknown";

export interface NpcPublic {
  id: string;
  campaignId: string;
  name: string;
  avatarUrl: string | null;
  visibilityState: NpcVisibilityState;
  status: NpcLifeStatus;
  relationship: NpcRelationship;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NpcDetail {
  campaignId: string;
  npcId: string;
  roleTitle: string;
  affiliation: string;
  factionId: string | null;
  locationId: string | null;
  publicBio: string;
  updatedAt?: unknown;
}

export interface NpcComposite extends NpcPublic {
  details: NpcDetail | null;
}

export interface CampaignFaction {
  id: string;
  campaignId: string;
  name: string;
  crestUrl: string | null;
  philosophy: string;
  leaderName: string;
  territories: string;
  isVisible: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CampaignLocation {
  id: string;
  campaignId: string;
  name: string;
  district: string;
  imageUrl: string | null;
  factionId: string | null;
  controllerNpcId: string | null;
  rules: string;
  description: string;
  isVisible: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SessionQuest {
  id: string;
  text: string;
  completed: boolean;
}

export interface SessionEntry {
  id: string;
  campaignId: string;
  sessionNumber: number;
  era?: string;
  title: string;
  realDate: string;
  inGameDate: string;
  summary: string;
  activeQuests: SessionQuest[];
  linkedNpcIds?: string[];
  linkedLocationIds?: string[];
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type RelationNodeEntityType = "character" | "npc" | "faction";
export type RelationEdgeType =
  | "family"
  | "ally"
  | "rival"
  | "member"
  | "investigating"
  | "debt"
  | "custom";

export interface RelationNodeRecord {
  id: string;
  campaignId: string;
  entityType: RelationNodeEntityType;
  entityId: string;
  x: number;
  y: number;
  isVisible: boolean;
  updatedAt?: unknown;
}

export interface RelationEdgeRecord {
  id: string;
  campaignId: string;
  sourceNodeId: string;
  targetNodeId: string;
  relationType: RelationEdgeType;
  label: string;
  notes: string;
  isVisible: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type TimelineEventType =
  | "milestone"
  | "mystery"
  | "combat"
  | "political"
  | "lore";

export interface TimelineEvent {
  id: string;
  campaignId: string;
  era: string;
  orderIndex: number;
  inGameDate: string;
  title: string;
  eventType: TimelineEventType;
  summary: string;
  linkedNpcIds: string[];
  linkedLocationIds: string[];
  linkedFactionIds: string[];
  isVisible: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DiceLogEntry {
  id: string;
  campaignId: string;
  rollerUid: string;
  rollerName: string;
  system: CampaignSystem;
  rollType: string;
  label: string;
  summary: string;
  details: Record<string, unknown>;
  outcome: string;
  createdAt?: unknown;
}
