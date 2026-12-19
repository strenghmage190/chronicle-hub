import { z } from "zod";

// Project each level explicitly. Extra Firestore fields are stripped, including
// future additions to characters, quests and family records.
const text = z.string().catch("");
const id = z.string().min(1);
const visible = { id, isVisible: z.literal(true) };
const tree = z.object({
  ...visible, name: text, description: text, mode: z.enum(["family", "bloodline", "hierarchy"]),
  members: z.array(z.object({
    id, name: text, roleLabel: text, status: text, generation: z.number().nullish(),
    relationTag: text, parentMemberId: id.nullable(), parentUnionId: id.nullable(),
  })),
  unions: z.array(z.object({
    id, partnerIds: z.array(id), status: text, label: text,
  })),
}).transform(record => {
  const members = new Set(record.members.map(member => member.id));
  const unions = record.unions.filter(union =>
    ["married", "partners", "divorced"].includes(union.status) &&
    union.partnerIds.every(partner => members.has(partner)));
  const published = new Set(unions.map(union => union.id));
  return {
    ...record, unions,
    members: record.members.map(member => ({
      ...member,
      parentMemberId: member.parentMemberId && members.has(member.parentMemberId) ? member.parentMemberId : null,
      parentUnionId: member.parentUnionId && published.has(member.parentUnionId) ? member.parentUnionId : null,
    })),
  };
});

function published<T extends z.ZodTypeAny>(schema: T, rows: unknown[]): z.output<T>[] {
  return rows.flatMap(row => {
    const parsed = schema.safeParse(row);
    return parsed.success ? [parsed.data] : [];
  });
}

export interface SharedRows {
  characters: unknown[];
  npcs: unknown[];
  factions: unknown[];
  locations: unknown[];
  sessions: unknown[];
  timelineEvents: unknown[];
  documents: unknown[];
  mapPins: unknown[];
  familyTrees: unknown[];
  homebrewItems: unknown[];
}

export function sharedChronicle(campaign: unknown, rows: SharedRows) {
  const metadata = z.object({
    id, name: text, description: text, theme: z.string().optional(), system: z.string().optional(),
    playerCartographyMode: z.boolean().optional(),
  }).parse(campaign);
  const { playerCartographyMode, ...details } = metadata;
  return {
    exportedAt: new Date().toISOString(),
    campaign: details,
    characters: published(z.object({ id, name: text, clan: text, playerName: text, concept: text, isPrivate: z.literal(false).optional() }).transform(({ isPrivate, ...profile }) => profile), rows.characters),
    npcs: published(z.object({
      id, visibilityState: z.literal("revealed"), name: text, status: text, relationship: text,
    }), rows.npcs),
    factions: published(z.object({
      ...visible, name: text, philosophy: text, leaderName: text, territories: text,
    }), rows.factions),
    locations: published(z.object({
      ...visible, name: text, description: text, district: text, rules: text,
    }), rows.locations),
    sessions: published(z.object({
      id, isPublished: z.literal(true), title: text, sessionNumber: z.number(), realDate: text,
      inGameDate: text, summary: text,
      activeQuests: z.array(z.object({ text, completed: z.boolean() })).default([]),
    }), rows.sessions),
    timelineEvents: published(z.object({
      ...visible, era: text, inGameDate: text, title: text, summary: text,
    }), rows.timelineEvents),
    documents: published(z.object({ ...visible, title: text, description: text }), rows.documents),
    // Static files cannot evaluate fog, map layers or later changes in visibility.
    mapPins: published(z.object({
      ...visible, mapId: z.literal(playerCartographyMode ? "player_map" : "main"),
      isSecret: z.literal(false), visibilityMode: z.literal("always_visible"),
      label: text, category: text, subtitle: text, lat: z.number(), lng: z.number(),
    }), rows.mapPins),
    familyTrees: published(tree, rows.familyTrees),
    homebrewItems: published(z.object({
      id, isVisibleToPlayers: z.literal(true), nome: text, categoria: text, descricao: text,
    }), rows.homebrewItems),
    mapZones: [], mapConfigs: [], mapTerritories: [], mapRoutes: [], mapLabels: [],
  };
}

export type SharedChronicle = ReturnType<typeof sharedChronicle>;
