import { createContext, useEffect, useMemo, useState } from "react";
import type { WikiLayout } from "@/lib/wiki/homeLayout";
import { subscribeWikiLayout } from "@/lib/firebase/wikiLayout";
import { createFaction, createLocation, createNpc, subscribeCampaignFactions, subscribeCampaignLocations, subscribeCampaignNpcs, type CreateNpcInput } from "@/lib/firebase/wiki";
import { subscribeMapPins, subscribeMapZones } from "@/lib/firebase/map";
import { subscribeFamilyTrees } from "@/lib/firebase/familyTrees";
import { subscribeCampaignSessions } from "@/lib/firebase/diary";
import { subscribeCampaignDocuments } from "@/lib/firebase/documents";
import { subscribeTimelineEvents } from "@/lib/firebase/timeline";
import type { CampaignFaction, CampaignLocation, CampaignMapPin, CampaignMapZone, DiscoveredDocument, FamilyTreeRecord, NpcComposite, NpcEnemyStatblock, SessionEntry, TimelineEvent } from "@/lib/v5/types";
import { buildCampaignMentionTargets, mentionExcerpt } from "@/lib/wiki/mentions";

export type Kind = "npc" | "location" | "faction";
export type Article = { id: string; name: string } & Partial<CreateNpcInput & CampaignFaction & CampaignLocation>;
export const names = { npc: "NPC", location: "Local", faction: "Facção" };
export const routes = { npc: "npcs", location: "locations", faction: "factions" };

export function createArticle(campaign: string, kind: Kind, name: string, fields: Partial<Article> = {}, enemy?: NpcEnemyStatblock, initiative = false) {
  if (kind === "npc") return createNpc(campaign, { name, avatarUrl: null, visibilityState: "hidden", status: "alive",
    relationship: "unknown", roleTitle: "", affiliation: "", factionId: null, locationId: null, publicBio: "", ...fields }, enemy, initiative);
  if (kind === "location") return createLocation(campaign, { name, district: "", imageUrl: null,
    factionId: null, controllerNpcId: null, rules: "", description: "", isVisible: false, ...fields });
  return createFaction(campaign, { name, crestUrl: null, philosophy: "", leaderName: "", territories: "", isVisible: false, ...fields });
}

export function useWorldData(campaign: string, gm: boolean, uid: string, onError: (e: Error) => void) {
  const [attempt, retry] = useState(0);
  const [status, setStatus] = useState<Record<Kind, "loading" | "ready" | "error">>({
    npc: "loading", location: "loading", faction: "loading",
  });
  const [layout, setLayout] = useState<WikiLayout | null>(null);
  const [allNpcs, setNpcs] = useState<NpcComposite[]>([]);
  const [allLocations, setLocations] = useState<CampaignLocation[]>([]);
  const [allFactions, setFactions] = useState<CampaignFaction[]>([]);
  const [pins, setPins] = useState<CampaignMapPin[]>([]);
  const [zones, setZones] = useState<CampaignMapZone[]>([]);
  const [trees, setTrees] = useState<FamilyTreeRecord[]>([]);
  const [sessions, setSessions] = useState<SessionEntry[]>([]);
  const [docs, setDocs] = useState<DiscoveredDocument[]>([]);
  const [referencesActive, setReferencesActive] = useState(false);
  const [countReferencesActive, setCountReferencesActive] = useState(false);
  const sourcesActive = referencesActive || (gm && countReferencesActive);
  const [eventLimit, setEventLimit] = useState(40);
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  useEffect(() => {
    if (!uid) return;
    function watch<T>(kind: Kind, subscribe: (
      campaign: string, gm: boolean, receive: (rows: T[]) => void, fail: (error: Error) => void
    ) => () => void, receive: (rows: T[]) => void) {
      return subscribe(campaign, gm, rows => {
        receive(rows);
        setStatus(prev => prev[kind] === "ready" ? prev : { ...prev, [kind]: "ready" });
      }, error => {
        receive([]);
        setStatus(prev => ({ ...prev, [kind]: "error" }));
        onError(error);
      });
    }
    const stops = [
      subscribeWikiLayout(campaign, uid, gm, setLayout, () => setLayout(null)),
      watch("npc", subscribeCampaignNpcs, rows => setNpcs(gm ? rows : rows.filter(n => n.visibilityState !== "hidden")
        .map(n => n.visibilityState === "partial" ? { ...n, details: null } : n))),
      watch("location", subscribeCampaignLocations, setLocations),
      watch("faction", subscribeCampaignFactions, setFactions),
    ];
    return () => stops.forEach(stop => stop());
  }, [campaign, gm, uid, onError, attempt]);

  // Only the article and tools need maps and family trees. Cards count textual sources.
  useEffect(() => {
    if (!uid || !referencesActive) return;
    const stops = [
      subscribeMapPins(campaign, gm, setPins, onError), subscribeMapZones(campaign, gm, setZones, onError),
      subscribeFamilyTrees(campaign, gm, uid, setTrees, onError),
    ];
    return () => stops.forEach(stop => stop());
  }, [campaign, gm, uid, onError, referencesActive]);
  useEffect(() => {
    if (!uid || !sourcesActive) return;
    const stops = [
      subscribeCampaignSessions(campaign, gm, setSessions, onError),
      subscribeCampaignDocuments(campaign, gm, uid, setDocs, onError),
    ];
    return () => stops.forEach(stop => stop());
  }, [campaign, gm, uid, onError, sourcesActive]);
  useEffect(() => {
    if (uid && sourcesActive) return subscribeTimelineEvents(campaign, gm, setEvents, onError, eventLimit);
  }, [campaign, gm, uid, onError, eventLimit, sourcesActive]);
  const npcs=useMemo(()=>allNpcs.filter(n=>!n.archived),[allNpcs]);
  const locations=useMemo(()=>allLocations.filter(n=>!n.archived),[allLocations]);
  const factions=useMemo(()=>allFactions.filter(n=>!n.archived),[allFactions]);
  const archived=useMemo(()=>({
    npc:allNpcs.filter(n=>n.archived).map(n=>({...n.details,...n})),
    location:allLocations.filter(n=>n.archived),
    faction:allFactions.filter(n=>n.archived)
  }),[allNpcs,allLocations,allFactions]);
  const targets = useMemo(() => buildCampaignMentionTargets(campaign, npcs, factions, locations), [campaign, npcs, factions, locations]);
  const articles = useMemo(() => ({ npc: npcs.map(n => ({ ...n.details, ...n })), location: locations, faction: factions }), [npcs, locations, factions]);
  return { layout, archived, status, retry: () => retry(n => n + 1), setReferencesActive, setCountReferencesActive, moreEvents: events.length === eventLimit, loadMoreEvents: () => setEventLimit(n => n + 40), npcs, locations, factions, pins, zones, trees, sessions, docs, events, targets, articles };
}

export const WorldContext = createContext<ReturnType<typeof useWorldData> | null>(null);
export type WorldData = Omit<ReturnType<typeof useWorldData>, "retry" | "layout" | "status" | "setReferencesActive" | "setCountReferencesActive" | "moreEvents" | "loadMoreEvents">;

export function referenceSources(world: WorldData) {
  return [
    ...world.npcs.filter(n => n.details).map(n => ({ kind: "npc", id: n.id, label: n.name, kindLabel: "NPC",
      text: [n.details?.publicBio, n.details?.quote, n.details?.appearance, n.details?.personality, n.details?.motivations].join("\n"), route: "npcs" })),
    ...world.factions.map(f => ({ kind: "faction", id: f.id, label: f.name, kindLabel: "Facção", text: [f.motto, f.philosophy, f.territories].join("\n"), route: "factions" })),
    ...world.locations.map(l => ({ kind: "location", id: l.id, label: l.name, kindLabel: "Local", text: [l.description, l.rules, l.hooks, l.atmosphere].join("\n"), route: "locations" })),
    ...world.sessions.map(s => ({ kind: "session", id: s.id, label: s.title, kindLabel: "Sessão", text: [s.summary, ...s.activeQuests.map(q => q.text)].join("\n"), route: "diary" })),
    ...world.docs.map(d => ({ kind: "document", id: d.id, label: d.title, kindLabel: "Documento", text: d.description, route: "documents" })),
    ...world.events.map(e => ({ kind: "event", id: e.id, label: e.title, kindLabel: "Evento", text: e.summary, route: "timeline" })),
  ];
}

export function backlinks(world: WorldData, campaign: string, kind: Kind, id: string) {
  const base = `/c/${campaign}`;
  const result = [];
  const sources = referenceSources(world);
  for (const s of sources) {
    if (kind === s.kind && id === s.id) continue;
    const excerpt = mentionExcerpt(s.text, world.targets, {type:kind,id});
    if (excerpt) {
      result.push({ label:s.label, kindLabel:s.kindLabel, excerpt, id: `${s.kind}-${s.id}`, href: `${base}/${s.route}?selected=${encodeURIComponent(s.id)}` });
    }
  }
  return result;
}
