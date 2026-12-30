import { CompendiumItemSchema } from "@/lib/compendium/schema";
import { z } from "zod";
import type { BeyondersPermissions } from "../../../packages/beyonders-sheet/data/pathwayPermissions";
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
  amalgam: z.string().optional(),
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
  havenPlacement: z.record(z.string(), z.object({ room: z.string(), annex: z.boolean(), offset: z.number().min(0).max(1).optional() })).optional(),
  id: z.string(),
  type: AdvantageTypeSchema,
  name: z.string().min(1).max(120),
  dots: z.number().int().min(1).max(5),
  description: z.string().max(1000),
});
export type Advantage = z.infer<typeof AdvantageSchema>;

export const InventoryItemSchema = z.object({
  perfilArsenal: CompendiumItemSchema.optional(),
  id: z.string(),
  name: z.string().min(1).max(120),
  category: z.string().max(60),
  quantity: z.number().int().min(1).max(999),
  notes: z.string().max(500),
});
export type InventoryItem = z.infer<typeof InventoryItemSchema>;

export const TouchstoneStatusSchema = z.enum(["intact", "threatened", "injured", "destroyed"]);
export type TouchstoneStatus = z.infer<typeof TouchstoneStatusSchema>;

export const TouchstoneSchema = z.object({
  bond: z.string().max(80).optional(),
  id: z.string(),
  name: z.string().min(1).max(120),
  conviction: z.string().max(300),
  status: TouchstoneStatusSchema.optional(),
});
export type Touchstone = z.infer<typeof TouchstoneSchema>;

export interface V5ActiveResonance {
  humor: string;
  intensity: string;
  disciplines: string;
  bonus: string;
  vessel?: string;
}

export type TrackerField =
  | "hunger"
  | "health_superficial"
  | "health_aggravated"
  | "willpower_superficial"
  | "willpower_aggravated"
  | "humanity"
  | "stains"
  | "renounce_humanity"
  | "xp";

export interface CharacterData {
  isPrivate?: boolean;
  assimilationMemorialAt?: unknown;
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
  humanityImpaired?: boolean;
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

export interface CampaignGenericPreset {
  id: string;
  name: string;
  description: string;
  systemData: Record<string, unknown>;
}

export interface WorldCalendarMonth {
  name: string;
  days: number;
}

export interface WorldCalendarEra {
  id: string;
  name: string;
  startYear: number;
  color?: string;
}

export interface CalendarMoon {
  name: string;
  cycle: number;
  shift: number;
  fullOnly: boolean;
}

export interface CalendarBanner {
  id: string;
  name: string;
  color: string;
  shape: "plain" | "pennant" | "scallop" | "ribbon";
  pattern: "plain" | "stripes" | "dots" | "cross" | "grid" | "checker" | "image";
  image: string;
}

export interface WorldCalendarConfig {
  currentHour?: number;
  climate?: "temperate"|"tropical"|"polar"|"desert";
  seasonNames?: string[];
  firstSeason?: "off" | "spring" | "summer" | "autumn" | "winter";
  eclipseEvery?: number;
  hoursPerDay?: number;
  resetWeek?: boolean;
  leapEvery?: number;
  leapMonth?: number;
  moons?: CalendarMoon[];
  banners?: CalendarBanner[];
  precision?: "day" | "month" | "year";
  startYear?: number | null;
  endYear?: number | null;
  beforeZero?: string;
  afterZero?: string;
  name: string;
  currentYear: number;
  currentMonth: number;
  currentDay: number;
  weekDays: string[];
  months: WorldCalendarMonth[];
  eras: WorldCalendarEra[];
  moonCycleDays?: number | null;
  moonName?: string;
}

export type JournalCoverMaterial = "leather" | "linen" | "manila" | "parchment" | "zine";
export type JournalCoverClasp = "none" | "brass" | "wax" | "tape";

export interface JournalCoverConfig {
  material: JournalCoverMaterial;
  color: string;
  trimColor: string;
  title: string;
  subtitle: string;
  clasp: JournalCoverClasp;
}

export interface Campaign {
  archived?: boolean;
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
  wikiBannerUrl?: string | null;
  wallpaperOpacity?: number;
  wallpaperBlur?: number;
  ecdiseCaseUrl?: string | null;
  allowPlayerHomebrew?: boolean;
  playerCartographyMode?: boolean;
  etmosLineages?: string;
  etmosPrepared?: boolean;
  etmosFocus?: boolean;
  etmosSource?: boolean;
  etmosScarcity?: boolean;
  etmosFamiliar?: boolean;
  etmosStudy?: boolean;
  ordemEdition?: "arquivo" | "vigilia" | "legado";
  ordemFear?: boolean;
  ordemWounds?: boolean;
  etmosProezas?: boolean;
  genericPresets?: CampaignGenericPreset[];
  worldCalendar?: WorldCalendarConfig | null;
  journalCover?: JournalCoverConfig | null;
  publicShareSlug?: string | null;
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
  beyondersPermissions?: BeyondersPermissions;
  uid: string;
  displayName: string;
  email?: string;
  role: CampaignRole;
  inviteCodeUsed?: string;
  joinedAt?: unknown;
}

export type SecretEntityType =
  | "campaign"
  | "group"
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
  archived?: "archive" | "trash";
  wikiRank?: number;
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

export interface EntityGalleryImage {
  alt?: string;
  category?: string;
  portraitFor?: NpcLifeStatus;
  bytes?: number;
  desktop?: { x: number; y: number; zoom: number };
  mobile?: { x: number; y: number; zoom: number };
  favorite?:boolean;
  privateCaption?:string;
  album?: string;
  expiresAt?: string;
  recipients?: string[];
  id: string;
  url: string;
  caption: string;
}

export type LocationType =
  | "world"
  | "region"
  | "city"
  | "district"
  | "building"
  | "room"
  | "landmark";

export interface NpcDetail {
  campaignId: string;
  npcId: string;
  roleTitle: string;
  affiliation: string;
  factionId: string | null;
  locationId: string | null;
  publicBio: string;
  coverUrl?: string | null;
  quote?: string;
  appearance?: string;
  personality?: string;
  motivations?: string;
  quickStats?: string;
  systemProfile?: Record<string, string>;
  secondaryFactionIds?: string[];
  frequentLocationIds?: string[];
  tags?: string[];
  wikiStyle?: import("../wiki/wikiStyle").WikiStyle;
  gallery?: EntityGalleryImage[];
  updatedAt?: unknown;
}

export interface NpcComposite extends NpcPublic {
  details: NpcDetail | null;
}

export interface CampaignFaction {
  archived?: "archive" | "trash";
  wikiRank?: number;
  id: string;
  campaignId: string;
  name: string;
  crestUrl: string | null;
  philosophy: string;
  leaderName: string;
  territories: string;
  isVisible: boolean;
  coverUrl?: string | null;
  motto?: string;
  leaderNpcId?: string | null;
  headquartersLocationId?: string | null;
  territoryLocationIds?: string[];
  alliedFactionIds?: string[];
  rivalFactionIds?: string[];
  tags?: string[];
  wikiStyle?: import("../wiki/wikiStyle").WikiStyle;
  gallery?: EntityGalleryImage[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CampaignLocation {
  archived?: "archive" | "trash";
  wikiRank?: number;
  coverUrl?: string | null;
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
  parentLocationId?: string | null;
  locationType?: LocationType;
  atmosphere?: string;
  hooks?: string;
  linkedSubMapId?: string | null;
  tags?: string[];
  wikiStyle?: import("../wiki/wikiStyle").WikiStyle;
  gallery?: EntityGalleryImage[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SessionQuest {
  id: string;
  text: string;
  completed: boolean;
}

export interface SessionEntry {
  calendarYear?: number | null;
  calendarMonth?: number | null;
  calendarDay?: number | null;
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

export interface SessionMoment {
  id: string;
  text: string;
  authorUid: string;
  authorName: string;
  createdAt?: unknown;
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
  certainty?: MapCertainty;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type FamilyTreeMode = "family" | "bloodline" | "hierarchy";
export type FamilyTreeScope = "campaign" | "character";
export type FamilyTreeMemberLinkType = "custom" | "character" | "npc" | "faction";
export type FamilyTreeMemberStatus = "alive" | "dead" | "missing" | "torpor" | "unknown";
export type FamilyTreeUnionStatus = "married" | "partners" | "divorced" | "secret";

export interface FamilyTreeMember {
  id: string;
  linkedType: FamilyTreeMemberLinkType;
  linkedId: string | null;
  name: string;
  roleLabel: string;
  avatarUrl: string | null;
  status: FamilyTreeMemberStatus;
  generation?: number | null;
  relationTag?: string;
  notes: string;
  parentMemberId: string | null;
  parentUnionId: string | null;
}

export interface FamilyTreeUnion {
  id: string;
  partnerIds: string[];
  status: FamilyTreeUnionStatus;
  label?: string;
}

export interface FamilyTreeRecord {
  id: string;
  campaignId: string;
  name: string;
  description: string;
  mode: FamilyTreeMode;
  scope: FamilyTreeScope;
  ownerCharacterId: string | null;
  createdBy: string;
  isVisible: boolean;
  members: FamilyTreeMember[];
  unions: FamilyTreeUnion[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FamilyTreeSecretRecord {
  id: string;
  campaignId: string;
  treeId: string;
  members: FamilyTreeMember[];
  unions: FamilyTreeUnion[];
  updatedBy: string;
  updatedAt?: unknown;
}

export type TimelineEventType =
  | "milestone"
  | "mystery"
  | "combat"
  | "political"
  | "lore";

export interface TimelineEvent {
  recipientUid?: string;
  branch?: string;
  chapter?: string;
  causeId?: string;
  significance?: "normal"|"birth"|"holiday";
  hour?: number;
  markerIcon?: "auto" | "star" | "moon" | "crown" | "flag" | "skull" | "flame";
  markerColor?: string;
  markerBackground?: "theme" | "tint" | "stripes" | "dots";
  tags?: string;
  bannerId?: string;
  durationDays?: number;
  repeat?: "none" | "monthly" | "yearly";
  comments?: (string | { uid: string; author: string; time: number; text: string; reply: number | null })[];
  evidenceObject?:string;
  id: string;
  campaignId: string;
  era: string;
  orderIndex: number;
  endOrderIndex?: number | null;
  eraColor?: string | null;
  coverUrl?: string | null;
  calendarYear?: number | null;
  calendarMonth?: number | null;
  calendarDay?: number | null;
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
  adaptationsSpent?: number;
  pressureUses?: import("@/lib/systems/assimilationRollSymbols").AssimilationPressureUse[];
  isSecret?: boolean;
  createdAt?: unknown;
}

export type SpotlightKind = "npc" | "location" | "faction" | "document" | "mutation" | "custom";

export interface CampaignSpotlight {
  tarot?: import("@/lib/systems/beyondersAssets").TarotDraw[];
  kind: SpotlightKind;
  title: string;
  subtitle: string;
  imageUrl: string | null;
  body: string;
  active: boolean;
  triggeredBy: string;
  targetUid?: string | null;
  targetName?: string | null;
  updatedAt?: unknown;
}

export interface InitiativeEntry {
  etmosModel?: string;
  etmosStats?: { body: number; mind: number; soul: number };
  etmosCombatant?: "Corpo" | "Mente" | "Alma";
  sceneResources?: import("@/lib/systems/encounterTemplates").SceneReserve[];
  deadlines?: import("@/lib/systems/conditionTurns").ConditionDeadline[];
  id: string;
  name: string;
  initiative: number;
  kind: "pc" | "npc" | "other";
  characterId?: string;
  npcId?: string;
  conditions: string[];
  notes: string;
}

export interface CampaignInitiativeState {
  active: boolean;
  sceneName: string;
  round: number;
  turnIndex: number;
  entries: InitiativeEntry[];
  updatedAt?: unknown;
}

/**
 * Canonical categories are the first nine values. The remaining values are
 * legacy ids kept so existing Firestore pins keep rendering; they are
 * normalized to their canonical equivalent on read.
 */
export type MapPinCategory =
  | "water"
  | "animals"
  | "resources"
  | "shelter"
  | "danger"
  | "city"
  | "faction"
  | "location"
  | "note"
  | "region"
  | "hunt"
  | "haven"
  | "custom"
  | "elysium"
  | "clue";

export type MapLabelsVisibility = "off" | "gm_only" | "all";
export type MapPinVisibilityMode = "hidden" | "fog_dependent" | "always_visible";
export type MapCertainty = "confirmed" | "rumor";
export type MapResourceStatus = "intact" | "partial" | "depleted";
export type MapLayerId =
  | "general"
  | "political"
  | "underground"
  | "paranormal"
  | "player_notes";
export type MapRouteStyle = "solid" | "dashed";
export type MapDisplayMode = "always" | "hover";
export type MapLabelSize = "sm" | "md" | "lg";
export type MapLabelFont = "sans" | "serif" | "mono";

export interface CampaignMapBounds {
  south: number;
  west: number;
  north: number;
  east: number;
}

export interface CampaignMapPoint {
  lat: number;
  lng: number;
}

export interface MapHexOverlay {
  mode: "geo" | "image";
  originLat: number;
  originLng: number;
  spacingMeters: number;
}

export interface CampaignMapConfig {
  mode: "geo" | "image";
  imageUrl: string | null;
  imageWidth: number;
  imageHeight: number;
  centerLat: number;
  centerLng: number;
  zoom: number;
  tileStyle: "dark" | "satellite" | "topo" | "voyager" | "osm";
  labelsVisibility?: MapLabelsVisibility;
  showRoads?: boolean;
  bounds?: CampaignMapBounds | null;
  pixelsPerMeter?: number | null;
  hexOverlay?: MapHexOverlay | null;
  hiddenLayers?: MapLayerId[];
  updatedAt?: unknown;
}

export interface CampaignMapFogStroke {
  id: string;
  lat: number;
  lng: number;
  radius: number;
  mode: "reveal" | "hide";
}

export interface CampaignMapPartyToken {
  enabled: boolean;
  lat: number;
  lng: number;
  radius: number;
}

export interface CampaignMapFog {
  enabled: boolean;
  partyToken: CampaignMapPartyToken | null;
  strokes: CampaignMapFogStroke[];
  updatedAt?: unknown;
}

export type MapTravelMode = "walk" | "stealth" | "horse" | "car" | "boat";

export interface CampaignMapPin {
  id: string;
  campaignId: string;
  mapId?: string;
  layer?: MapLayerId;
  subMapId?: string | null;
  label: string;
  subtitle: string;
  description: string;
  lat: number;
  lng: number;
  category: MapPinCategory;
  color: string;
  locationId: string | null;
  factionId: string | null;
  npcId: string | null;
  isVisible: boolean;
  isSecret?: boolean;
  visibilityMode?: MapPinVisibilityMode;
  certainty?: MapCertainty;
  resourceStatus?: MapResourceStatus;
  minZoom?: number | null;
  maxZoom?: number | null;
  displayMode?: MapDisplayMode;
  ambientAudioUrl?: string | null;
  ambientAudioLabel?: string | null;
  createdBy?: string | null;
  createdByName?: string;
  inGameDate?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CampaignMapZone {
  id: string;
  campaignId: string;
  mapId?: string;
  layer?: MapLayerId;
  name: string;
  factionId: string | null;
  color: string;
  lat: number;
  lng: number;
  radius: number;
  shape?: "circle" | "polygon";
  points?: CampaignMapPoint[];
  notes: string;
  isVisible: boolean;
  certainty?: MapCertainty;
  minZoom?: number | null;
  maxZoom?: number | null;
  displayMode?: MapDisplayMode;
  ambientAudioUrl?: string | null;
  ambientAudioLabel?: string | null;
  createdBy?: string | null;
  createdByName?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CampaignMapRoute {
  id: string;
  campaignId: string;
  mapId?: string;
  name: string;
  points: CampaignMapPoint[];
  color: string;
  style: MapRouteStyle;
  weight: number;
  layer?: MapLayerId;
  directional?: boolean;
  notes: string;
  isVisible: boolean;
  certainty?: MapCertainty;
  minZoom?: number | null;
  maxZoom?: number | null;
  displayMode?: MapDisplayMode;
  travelMode?: MapTravelMode | null;
  terrainFactor?: number | null;
  createdBy?: string | null;
  createdByName?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CampaignMapLabel {
  id: string;
  campaignId: string;
  mapId?: string;
  layer?: MapLayerId;
  text: string;
  lat: number;
  lng: number;
  size: MapLabelSize;
  font: MapLabelFont;
  color: string;
  outline: boolean;
  minZoom?: number | null;
  maxZoom?: number | null;
  isVisible: boolean;
  createdBy?: string | null;
  createdByName?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CampaignMapSketch {
  id: string;
  campaignId: string;
  mapId: string;
  points: CampaignMapPoint[];
  color: string;
  weight: number;
  style?: MapRouteStyle;
  createdBy: string | null;
  createdByName?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type MapHexBiome =
  | "refuge"
  | "forest"
  | "ruins"
  | "water"
  | "road"
  | "plains"
  | "swamp"
  | "hills"
  | "desert"
  | "coast"
  | "cave"
  | "tundra"
  | "assimilated";

export type MapHexDanger = "safe" | "caution" | "dangerous" | "deadly";
export type MapHexResourceStatus = "available" | "scarce" | "depleted";
export type MapHexResourceKey =
  | "water"
  | "plants"
  | "animals"
  | "wood"
  | "minerals"
  | "biomass";

export type MapHexResources = Partial<Record<MapHexResourceKey, MapHexResourceStatus>>;

export interface CampaignMapHex {
  id: string;
  campaignId: string;
  mapId: string;
  q: number;
  r: number;
  name: string;
  biome: MapHexBiome;
  danger: MapHexDanger;
  certainty: MapCertainty;
  looted: boolean;
  resources: MapHexResources;
  notes: string;
  createdBy: string | null;
  createdByName?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CampaignMapPing {
  id: string;
  mapId: string;
  lat: number;
  lng: number;
  userId: string;
  userName: string;
  color: string;
  createdAtMs: number;
  updatedAt?: unknown;
}

export interface CampaignMapCameraSync {
  mapId: string;
  lat: number;
  lng: number;
  zoom: number;
  seq: number;
  triggeredBy: string;
  triggeredByName: string;
  updatedAt?: unknown;
}

export type EnemyTier = "minion" | "standard" | "elite" | "boss";
export interface EnemyAttack {
  id: string;
  name: string;
  poolOrFormula: string;
  damageFormula: string;
  notes: string;
}
export type ThreatRatings = Partial<Record<import("@/lib/systems/assimilacaoField").Stat, number>>;

export interface NpcEnemyStatblock {
  assimilationRatings?: ThreatRatings;
  assimilationMutationCodes?: string[];
  assimilationMutations?: import("@/lib/systems/assimilacao").AssimilacaoMutationItem[];
  sequence?: number;
  enabled: boolean;
  tier: EnemyTier;
  system: CampaignSystem;
  archetype: string;
  level: number;
  hpCurrent: number;
  hpMax: number;
  hpSuperficial: number;
  hpAggravated: number;
  willpowerMax: number;
  willpowerCurrent: number;
  defense: number;
  vd: number;
  element: string;
  disturbingPresence: string;
  resistances: string;
  immunities: string;
  fearEnigma: string;
  standardPools: { physical: number; social: number; mental: number };
  attributes: string;
  exceptions: string;
  armor: string;
  pressure: number;
  disciplinesOrPowers: string[];
  attacks: EnemyAttack[];
  tactics: string;
  weaknesses: string;
  resources: { name: string; current: number; max: number }[];
}

export type WorldClockPeriod = "madrugada" | "manha" | "tarde" | "noite";
export type WorldClockSeason = "primavera" | "verao" | "outono" | "inverno";
export type WorldClockWeather =
  | "limpo"
  | "nublado"
  | "chuva"
  | "tempestade"
  | "neblina"
  | "calor"
  | "frio";

export interface CampaignWorldClock {
  day: number;
  period: WorldClockPeriod;
  clockText: string;
  season: WorldClockSeason;
  weather: WorldClockWeather;
  dawnCountdown: number | null;
  notes: string;
  updatedAt?: unknown;
}

export interface CampaignSoundtrack {
  title: string;
  url: string;
  sceneTag: string;
  playing: boolean;
  updatedAt?: unknown;
}

export interface CampaignPlayerWhisper {
  replyTo?: string;
  id: string;
  campaignId: string;
  senderUid: string;
  senderName: string;
  characterName: string;
  message: string;
  readByGm: boolean;
  createdAt?: unknown;
}

export type CanvasBoardItemKind = "note" | "image" | "wiki";

export interface CanvasBoardItem {
  id: string;
  kind: CanvasBoardItemKind;
  title: string;
  content: string;
  imageUrl?: string | null;
  entityHref?: string | null;
  color?: string | null;
  x: number;
  y: number;
  width: number;
}

export interface CanvasBoardEdge {
  id: string;
  fromId: string;
  toId: string;
  label?: string;
}

export interface CanvasBoardRecord {
  id: string;
  campaignId: string;
  title: string;
  isVisible: boolean;
  items: CanvasBoardItem[];
  edges: CanvasBoardEdge[];
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type JournalInkTool = "pen" | "highlighter";

export interface JournalInkPoint {
  x: number;
  y: number;
}

export interface JournalInkStroke {
  id: string;
  tool: JournalInkTool;
  color: string;
  width: number;
  points: JournalInkPoint[];
  authorUid: string;
  authorName: string;
}

export interface JournalAnnotationRecord {
  id: string;
  campaignId: string;
  pageKey: string;
  strokes: JournalInkStroke[];
  updatedBy: string;
  updatedAt?: unknown;
}

export interface PublicChronicleRecord {
  shareSlug: string;
  campaignId: string;
  publishedBy: string;
  publishedAt?: unknown;
  cover?: JournalCoverConfig | null;
  chronicle: import("@/lib/export/sharedChronicle").SharedChronicle;
}
