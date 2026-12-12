"use client";
import { useSearchParams } from "next/navigation";

import {
  ArrowDownUp,
  BookOpen,
  Building2,
  Calendar,
  CheckSquare,
  Clock,
  Eye,
  EyeOff,
  Feather,
  FileText,
  Lock,
  MapPin,
  Play,
  Plus,
  Search,
  Sparkles,
  Square,
  Trash2,
  Users,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { ChronicleCrestSvg } from "@/components/rpg";
import { VvdStageFrame } from "@/components/shared/VvdStageFrame";
import { VvdTabBar } from "@/components/shared/VvdTabBar";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { StoryFieldsEditor, type StoryFields } from "./NarrativeControls";
import { MarkerStyle, type Appearance } from "./MarkerStyle";
import { DiaryMoments } from "./DiaryMoments";
import { SessionRecapModal } from "./SessionRecapModal";
import "./diary-timeline.css";
import { ChronologySwitch, SessionActions } from "./ChronologySwitch";
import { eventDate, type WorldDateInput, formatWorldDate, monthLength, normalizeWorldCalendar } from "@/lib/diary/worldCalendar";

const QuillManuscriptStudio = dynamic(
  () => import("../documents/QuillManuscriptStudio").then((m) => m.QuillManuscriptStudio),
  { ssr: false, loading: () => <p role="status">Abrindo manuscrito…</p> }
);

const diaryTabs = [
  { id: "timeline", label: "Sessões", icon: <FileText /> },
  { id: "quill", label: "Quill", icon: <Feather /> },
  { id: "horizontal", label: "Cronologia", icon: <Clock /> },
  { id: "moments", label: "Momentos", icon: <Sparkles /> },
] as const;

function setView(view: typeof diaryTabs[number]["id"] | "calendar") {
  const url = new URL(window.location.href);
  url.searchParams.delete("selected");
  if (view === "timeline") url.searchParams.delete("view");
  else url.searchParams.set("view", view);
  window.history.replaceState(null, "", url);
}

const HorizontalTimelineCanvas = dynamic(
  () => import("./HorizontalTimelineCanvas").then((m) => m.HorizontalTimelineCanvas),
  { ssr: false }
);
const WorldCalendarPanel = dynamic(
  () => import("./WorldCalendarPanel").then((m) => m.WorldCalendarPanel),
  { ssr: false }
);
const CalendarSettings = dynamic(
  () => import("./WorldCalendarPanel").then(m => m.CalendarSettings),
  { ssr: false }
);
import { useCampaign } from "@/components/providers/CampaignProvider";
import { CoverArt, CampaignHero, OrnamentDivider, RpgPanel } from "@/components/rpg";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionText } from "@/components/wiki/MentionText";
import { MentionTextarea } from "@/components/wiki/MentionTextarea";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { runOptimisticWrite } from "@/lib/firebase/optimisticWrite";
import { subscribeCampaignDocuments } from "@/lib/firebase/documents";
import {
  buildLastSessionRecap,
  classifyTimelineNode,
  findRelatedDocumentsForTimeline,
  type TimelineNodeVariant,
} from "@/lib/diary/timelineHelpers";
import {
  createSessionEntry,
  deleteSessionEntry,
  subscribeCampaignSessions,
  subscribeExpeditionDrafts,
  saveExpeditionDraftAsSession,
  type ExpeditionDiaryDraft,
  updateSessionEntry,
} from "@/lib/firebase/diary";
import {
  createTimelineEvent,
  deleteTimelineEvent,
  subscribeTimelineEvents,
  updateTimelineEvent,
} from "@/lib/firebase/timeline";
import {
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
} from "@/lib/firebase/wiki";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  DiscoveredDocument,
  NpcComposite,
  SessionEntry,
  SessionQuest,
  TimelineEvent,
  TimelineEventType,
} from "@/lib/v5/types";
import { buildCampaignMentionTargets } from "@/lib/wiki/mentions";

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

const EVENT_TYPE_META: Record<TimelineEventType, { label: string; badgeClass: string }> = {
  milestone: {
    label: "Marco / Era",
    badgeClass: "border-amber-600/50 bg-amber-950/50 text-amber-200",
  },
  mystery: {
    label: "Mistério / Pista",
    badgeClass: "border-cyan-600/50 bg-cyan-950/50 text-cyan-200",
  },
  combat: {
    label: "Confronto",
    badgeClass: "border-rose-600/50 bg-rose-950/50 text-rose-200",
  },
  political: {
    label: "Política / Poder",
    badgeClass: "border-violet-600/50 bg-violet-950/50 text-violet-200",
  },
  lore: {
    label: "História / Lore",
    badgeClass: "border-zinc-600 bg-zinc-900 text-zinc-200",
  },
};

type TimelineItem =
  | { kind: "session"; sortKey: number; era: string; data: SessionEntry }
  | { kind: "event"; sortKey: number; era: string; data: TimelineEvent };

export function DiaryHub(props: { standaloneView?: "quill" | "calendar" }) {
  const { campaign, member, isStoryteller } = useCampaign();
  return <DiaryWorkspace key={`${campaign.id}:${member.uid}:${isStoryteller}`} {...props} />;
}

function DiaryWorkspace({
  standaloneView,
}: {
  standaloneView?: "quill" | "calendar";
} = {}) {
  const { campaign, member, isStoryteller } = useCampaign();
  const { pushToast } = useToast();

  const [sessions, setSessions] = useState<SessionEntry[]>([]);
  const [expeditionDrafts, setExpeditionDrafts] = useState<ExpeditionDiaryDraft[]>([]);
  const [activeExpeditionDraft, setActiveExpeditionDraft] = useState<string | null>(null);
  const [eventLimit, setEventLimit] = useState(40);
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [documents, setDocuments] = useState<DiscoveredDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const params = useSearchParams();
  const selected = params?.get("selected");
  const requested = params?.get("view");
  const requestedView = requested === "book" ? "quill" : requested;
  const view = selected ? "timeline" : requestedView === "calendar"
    ? "horizontal"
    : diaryTabs.find(tab => tab.id === requestedView)?.id ?? "timeline";
  const activeView = standaloneView === "calendar" ? "horizontal" : standaloneView ?? view;
  const [standaloneChronologyView, setStandaloneChronologyView] = useState<"horizontal" | "calendar">("calendar");
  const chronologyView = standaloneView === "calendar"
    ? standaloneChronologyView
    : requestedView === "calendar" ? "calendar" : "horizontal";
  const [calendarSettings, setCalendarSettings] = useState(false);
  const [timelineFocus, setTimelineFocus] = useState<{ id: string; session?: boolean } | null>(null);
  const [calendarFocus, setCalendarFocus] = useState<{
    date: { year: number; monthIndex: number; day: number };
    revision: number;
  } | null>(null);

  const switchChronologyView = (next: "horizontal" | "calendar") => {
    if (standaloneView === "calendar") setStandaloneChronologyView(next);
    else setView(next);
  };
  // Preserve unsaved text while browsing other diary sections.
  const [openedQuill, setOpenedQuill] = useState(false);
  useEffect(() => {
    if (activeView === "quill") setOpenedQuill(true);
  }, [activeView]);
  const [recapOpen, setRecapOpen] = useState(false);

  const worldCalendar = useMemo(
    () => normalizeWorldCalendar(campaign.worldCalendar, campaign.system),
    [campaign.worldCalendar, campaign.system]
  );

  const [search, setSearch] = useState("");
  const [eraFilter, setEraFilter] = useState<string>("all");
  const [kindFilter, setKindFilter] = useState<"all" | "session" | "event" | "secret">("all");
  const [onlyActiveQuests, setOnlyActiveQuests] = useState(false);
  const [sortNewestFirst, setSortNewestFirst] = useState(true);

  // Session Editor Modal
  const [sessionEditorOpen, setSessionEditorOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<SessionEntry | null>(null);
  const [sessionNumber, setSessionNumber] = useState(1);
  const [sessionEra, setSessionEra] = useState("");
  const [sessionTitle, setSessionTitle] = useState("");
  const [realDate, setRealDate] = useState("");
  const [sessionDate, setSessionDate] = useState<WorldDateInput | null>(null);
  const [inGameDate, setInGameDate] = useState("");
  const [sessionSummary, setSessionSummary] = useState("");
  const [quests, setQuests] = useState<SessionQuest[]>([]);
  const [newQuestText, setNewQuestText] = useState("");
  const [sessionNpcIds, setSessionNpcIds] = useState<string[]>([]);
  const [sessionLocationIds, setSessionLocationIds] = useState<string[]>([]);
  const [isPublished, setIsPublished] = useState(true);
  const [savingSession, setSavingSession] = useState(false);

  // Event Editor Modal
  const [eventEditorOpen, setEventEditorOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<TimelineEvent | null>(null);
  const [eventEra, setEventEra] = useState("Arco Atual");
  const [eventOrderIndex, setEventOrderIndex] = useState(10);
  const [eventInGameDate, setEventInGameDate] = useState("");
  const [eventTags, setEventTags] = useState("");
  const [fields,setFields]=useState<StoryFields>({});
  const [appearance, setAppearance] = useState<Appearance>({});
  const [bannerId, setBannerId] = useState("");
  const [repeat,setRepeat] = useState<NonNullable<TimelineEvent["repeat"]>>("none");
  const [durationDays, setDurationDays] = useState(0);
  const [eventTitle, setEventTitle] = useState("");
  const [eventType, setEventType] = useState<TimelineEventType>("milestone");
  const [eventSummary, setEventSummary] = useState("");
  const [eventNpcIds, setEventNpcIds] = useState<string[]>([]);
  const [eventFactionIds, setEventFactionIds] = useState<string[]>([]);
  const [eventLocationIds, setEventLocationIds] = useState<string[]>([]);
  const [eventVisible, setEventVisible] = useState(true);
  const [eventEndOrderIndex, setEventEndOrderIndex] = useState<string>("");
  const [eventEraColor, setEventEraColor] = useState<string>("");
  const [eventCoverUrl, setEventCoverUrl] = useState<string | null>(null);
  const [eventCalYear, setEventCalYear] = useState<string>("");
  const [eventCalMonth, setEventCalMonth] = useState<string>("");
  const [eventCalDay, setEventCalDay] = useState<string>("");
  const [savingEvent, setSavingEvent] = useState(false);

  const [secretTarget, setSecretTarget] = useState<{
    entityType: "session" | "timeline";
    entityId: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    setLoading(true);
    const u1 = subscribeCampaignSessions(
      campaign.id,
      isStoryteller,
      (list) => {
        setSessions(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar timeline",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );

    const u3 = subscribeCampaignNpcs(campaign.id, isStoryteller, setNpcs);
    const u4 = subscribeCampaignFactions(campaign.id, isStoryteller, setFactions);
    const u5 = subscribeCampaignLocations(campaign.id, isStoryteller, setLocations);
    const u6 = subscribeCampaignDocuments(campaign.id, isStoryteller, member.uid, setDocuments);
    return () => {
      u1();

      u3();
      u4();
      u5();
      u6();
    };
  }, [campaign.id, isStoryteller, member.uid, pushToast]);

  const [eventsReady, setEventsReady] = useState(false);
  useEffect(() => subscribeTimelineEvents(campaign.id, isStoryteller, list => {
    setEvents(list);
    setEventsReady(true);
  },
    err => pushToast({title:"Erro ao carregar eventos", description:formatFirebaseError(err), variant:"error"}), eventLimit, member.uid),
    [campaign.id, isStoryteller, pushToast, eventLimit, member.uid]);

  const mentionTargets = useMemo(
    () => buildCampaignMentionTargets(campaign.id, npcs, factions, locations),
    [campaign.id, npcs, factions, locations]
  );

  const npcMap = useMemo(() => new Map(npcs.map((n) => [n.id, n])), [npcs]);
  const factionMap = useMemo(() => new Map(factions.map((f) => [f.id, f])), [factions]);
  const locationMap = useMemo(() => new Map(locations.map((l) => [l.id, l])), [locations]);

  const allEras = useMemo(() => {
    const set = new Set<string>();
    for (const s of sessions) {
      if (s.era?.trim()) set.add(s.era.trim());
    }
    for (const ev of events) {
      if (ev.era?.trim()) set.add(ev.era.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [sessions, events]);

  const focusedSession = sessions.find(entry => entry.id === selected);
  const focusedSessionId=focusedSession?.id;
  useEffect(() => {
    if(!selected || standaloneView) return;
    setSearch("");
    setEraFilter("all");
    setOnlyActiveQuests(false);
    setKindFilter("all");
  }, [selected,standaloneView]);
  useEffect(()=>{
    if(!loading && focusedSessionId && view==="timeline" && !standaloneView){
      document.getElementById("session-"+focusedSessionId)?.focus();
    }
  },[loading,focusedSessionId,view,standaloneView]);

  const combinedTimeline = useMemo(() => {
    const q = search.trim().toLowerCase();
    const items: TimelineItem[] = [];

    if (kindFilter === "all" || kindFilter === "session" || kindFilter === "secret") {
      for (const s of sessions) {
        if (kindFilter === "secret" && s.isPublished) continue;
        const era = s.era?.trim() || "Sessões da Mesa";
        if (eraFilter !== "all" && era !== eraFilter) continue;
        if (
          onlyActiveQuests &&
          !(s.activeQuests ?? []).some((quest) => !quest.completed)
        ) {
          continue;
        }
        if (q) {
          const hit =
            String(s.sessionNumber).includes(q) ||
            s.title.toLowerCase().includes(q) ||
            era.toLowerCase().includes(q) ||
            s.inGameDate.toLowerCase().includes(q) ||
            s.summary.toLowerCase().includes(q) ||
            (s.activeQuests ?? []).some((quest) => quest.text.toLowerCase().includes(q));
          if (!hit) continue;
        }
        items.push({ kind: "session", sortKey: s.sessionNumber * 100, era, data: s });
      }
    }

    if (kindFilter === "all" || kindFilter === "event" || kindFilter === "secret") {
      for (const ev of events) {
        if (kindFilter === "secret" && ev.isVisible) continue;
        if (onlyActiveQuests) continue;
        const era = ev.era?.trim() || "Cronologia";
        if (eraFilter !== "all" && era !== eraFilter) continue;
        if (q) {
          const hit =
            ev.title.toLowerCase().includes(q) ||
            era.toLowerCase().includes(q) ||
            ev.inGameDate.toLowerCase().includes(q) ||
            ev.summary.toLowerCase().includes(q);
          if (!hit) continue;
        }
        items.push({ kind: "event", sortKey: ev.orderIndex, era, data: ev });
      }
    }

    items.sort((a, b) => (sortNewestFirst ? b.sortKey - a.sortKey : a.sortKey - b.sortKey));
    return items;
  }, [sessions, events, kindFilter, eraFilter, onlyActiveQuests, search, sortNewestFirst]);

  const latestRecap = useMemo(
    () => buildLastSessionRecap(sessions, isStoryteller),
    [sessions, isStoryteller]
  );

  const today = useMemo(() => ({
    year: worldCalendar.currentYear, monthIndex: worldCalendar.currentMonth, day: worldCalendar.currentDay,
  }), [worldCalendar]);

  useEffect(() => {
    if (!isStoryteller || campaign.system !== "assimilacao") return;
    return subscribeExpeditionDrafts(campaign.id, setExpeditionDrafts, (error) => pushToast({
      title: "Erro ao carregar rascunhos de expedição", description: formatFirebaseError(error), variant: "error",
    }));
  }, [campaign.id, campaign.system, isStoryteller, pushToast]);

  const openCreateSession = () => {
    setActiveExpeditionDraft(null);
    const nextNum =
      sessions.length > 0 ? Math.max(...sessions.map((s) => s.sessionNumber)) + 1 : 1;
    setEditingSession(null);
    setSessionNumber(nextNum);
    setSessionEra(allEras[0] ?? "Arco Atual");
    setSessionTitle("");
    setRealDate(new Date().toISOString().slice(0, 10));
    setSessionDate(today);
    setInGameDate(formatWorldDate(worldCalendar, today));
    setSessionSummary("");
    setQuests([]);
    setNewQuestText("");
    setSessionNpcIds([]);
    setSessionLocationIds([]);
    setIsPublished(true);
    setSessionEditorOpen(true);
  };

  const openExpeditionDraft = (draft: ExpeditionDiaryDraft) => {
    openCreateSession();
    setActiveExpeditionDraft(draft.id);
    setSessionTitle(draft.title);
    setSessionSummary(draft.summary);
    if (draft.createdAt) setRealDate(draft.createdAt.toDate().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }));
    setIsPublished(false);
  };

  const openEditSession = (entry: SessionEntry) => {
    setActiveExpeditionDraft(null);
    setEditingSession(entry);
    setSessionNumber(entry.sessionNumber);
    setSessionEra(entry.era ?? "");
    setSessionTitle(entry.title);
    setRealDate(entry.realDate);
    setSessionDate(eventDate(worldCalendar, entry));
    setInGameDate(entry.inGameDate);
    setSessionSummary(entry.summary);
    setQuests(entry.activeQuests ?? []);
    setNewQuestText("");
    setSessionNpcIds(entry.linkedNpcIds ?? []);
    setSessionLocationIds(entry.linkedLocationIds ?? []);
    setIsPublished(entry.isPublished);
    setSessionEditorOpen(true);
  };

  const addDraftQuest = () => {
    if (!newQuestText.trim()) return;
    setQuests((prev) => [
      ...prev,
      { id: makeId(), text: newQuestText.trim(), completed: false },
    ]);
    setNewQuestText("");
  };

  const handleSaveSession = async (e: FormEvent) => {
    e.preventDefault();
    if (!isStoryteller) return;
    setSavingSession(true);
    try {
      const payload = {
        sessionNumber,
        era: sessionEra,
        title: sessionTitle,
        realDate,
        calendarYear: sessionDate?.year ?? null,
        calendarMonth: sessionDate?.monthIndex ?? null,
        calendarDay: sessionDate?.day ?? null,
        inGameDate,
        summary: sessionSummary,
        activeQuests: quests,
        linkedNpcIds: sessionNpcIds,
        linkedLocationIds: sessionLocationIds,
        isPublished,
      };
      if (editingSession) {
        runOptimisticWrite(
          updateSessionEntry(campaign.id, editingSession.id, payload),
          (err) =>
            pushToast({
              title: "Erro ao salvar sessão",
              description: formatFirebaseError(err),
              variant: "error",
            })
        );
        pushToast({ title: "Sessão atualizada!", variant: "success" });
        setSessionEditorOpen(false);
        setSavingSession(false);
        return;
      }
      if (activeExpeditionDraft) await saveExpeditionDraftAsSession(campaign.id, activeExpeditionDraft, payload);
      else await createSessionEntry(campaign.id, payload);
      pushToast({ title: "Sessão registrada na Timeline!", variant: "success" });
      setSessionEditorOpen(false);
    } catch (err) {
      pushToast({
        title: "Erro ao salvar sessão",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSavingSession(false);
    }
  };

  const openCreateEvent = useCallback((
    prefillDate?: { year: number; monthIndex: number; day: number; label: string },
    placement?: { start?: number; end?: number; era?: string; durationDays?: number; comment?: boolean; hour?:number; branch?:string },
  ) => {
    const nextOrder =
      events.length > 0 ? Math.max(...events.map((ev) => ev.orderIndex)) + 10 : 10;
    setEditingEvent(null);
    setEventEra(placement?.era ?? allEras[0] ?? "Era Atual");
    setEventOrderIndex(placement?.start ?? Math.min(100000, nextOrder));
    setEventTags("");
    setFields({hour:placement?.hour??0,branch:placement?.branch??""});
    setAppearance({});
    setBannerId("");
    setRepeat("none");
    setDurationDays(placement?.durationDays ?? 0);
    setEventInGameDate(prefillDate?.label ?? "");
    setEventTitle(placement?.comment ? "Comentário" : "");
    setEventType("milestone");
    setEventSummary("");
    setEventNpcIds([]);
    setEventFactionIds([]);
    setEventLocationIds([]);
    setEventVisible(true);
    setEventEndOrderIndex(placement?.end != null ? String(placement.end) : "");
    setEventEraColor("");
    setEventCoverUrl(null);
    setEventCalYear(prefillDate ? String(prefillDate.year) : "");
    setEventCalMonth(prefillDate ? String(prefillDate.monthIndex) : "");
    setEventCalDay(prefillDate ? String(prefillDate.day) : "");
    setEventEditorOpen(true);
  }, [events, allEras]);

  const sourceRequest = params?.get("newEvent");
  const handledSource = useRef<string | null>(null);
  useEffect(() => {
    if (!sourceRequest) {
      handledSource.current = null;
      return;
    }
    if (!isStoryteller || campaign.archived || !eventsReady || loading || activeView !== "horizontal" ||
        handledSource.current === sourceRequest || eventEditorOpen) return;
    const query = new URLSearchParams(window.location.search);
    const source = query.get("sourceId");
    if (!source || !["npc", "location", "faction", "pin"].includes(sourceRequest)) return;
    handledSource.current = sourceRequest;
    openCreateEvent({ ...today, label: formatWorldDate(worldCalendar, today) });
    setEventVisible(false);
    if (sourceRequest === "npc") setEventNpcIds([source]);
    if (sourceRequest === "location") setEventLocationIds([source]);
    if (sourceRequest === "faction") setEventFactionIds([source]);
    if (sourceRequest === "pin") {
      setEventSummary(`/c/${campaign.id}/map?pin=${encodeURIComponent(source)}&map=${encodeURIComponent(query.get("map") ?? "main")}`);
      const location = query.get("location");
      const npc = query.get("npc");
      if (location) setEventLocationIds([location]);
      if (npc) setEventNpcIds([npc]);
    }
    const url = new URL(window.location.href);
    for (const key of ["newEvent", "sourceId", "map", "location", "npc"]) url.searchParams.delete(key);
    window.history.replaceState(null, "", url);
  }, [sourceRequest, activeView, campaign.id, campaign.archived, isStoryteller, eventEditorOpen, worldCalendar, today, openCreateEvent, eventsReady, loading]);

  const openEditEvent = (ev: TimelineEvent) => {
    setEditingEvent(ev);
    setEventEra(ev.era);
    setEventOrderIndex(ev.orderIndex);
    setEventInGameDate(ev.inGameDate);
    setEventTitle(ev.title);
    setEventTags(ev.tags ?? "");
    setFields({hour:ev.hour,chapter:ev.chapter,branch:ev.branch,causeId:ev.causeId,recipientUid:ev.recipientUid,significance:ev.significance});
    setAppearance({markerIcon:ev.markerIcon, markerColor:ev.markerColor, markerBackground:ev.markerBackground});
    setBannerId(ev.bannerId ?? "");
    setRepeat(ev.repeat ?? "none");
    setDurationDays(ev.durationDays ?? 0);
    setEventType(ev.eventType);
    setEventSummary(ev.summary);
    setEventNpcIds(ev.linkedNpcIds ?? []);
    setEventFactionIds(ev.linkedFactionIds ?? []);
    setEventLocationIds(ev.linkedLocationIds ?? []);
    setEventVisible(ev.isVisible);
    setEventEndOrderIndex(typeof ev.endOrderIndex === "number" ? String(ev.endOrderIndex) : "");
    setEventEraColor(ev.eraColor ?? "");
    setEventCoverUrl(ev.coverUrl ?? null);
    setEventCalYear(typeof ev.calendarYear === "number" ? String(ev.calendarYear) : "");
    setEventCalMonth(typeof ev.calendarMonth === "number" ? String(ev.calendarMonth) : "");
    setEventCalDay(typeof ev.calendarDay === "number" ? String(ev.calendarDay) : "");
    setEventEditorOpen(true);
  };

  const handleSaveEvent = async (e: FormEvent) => {
    e.preventDefault();
    if (!isStoryteller) return;
    setSavingEvent(true);
    try {
      const parsedEnd = eventEndOrderIndex.trim() ? Number(eventEndOrderIndex) : null;
      const parsedYear = eventCalYear.trim() ? Number(eventCalYear) : null;
      const parsedMonth = eventCalMonth.trim() ? Number(eventCalMonth) : null;
      const parsedDay = eventCalDay.trim() ? Number(eventCalDay) : null;
      if(fields.significance==="birth" && !eventNpcIds.length){
        pushToast({title:"Vincule um personagem ao nascimento.",variant:"error"});
        return;
      }
      if ((repeat !== "none" || fields.significance==="holiday" || fields.significance==="birth") && (parsedYear == null || parsedMonth == null || parsedDay == null)) {
        pushToast({title:"Informe a data inicial do evento.",variant:"error"});
        return;
      }
      if (parsedYear != null && parsedMonth != null && parsedDay != null &&
          (!worldCalendar.months[parsedMonth] || parsedDay > monthLength(worldCalendar, parsedYear, parsedMonth))) {
        pushToast({ title: "Confira o dia e o mês do calendário.", variant: "error" });
        return;
      }
      const payload = {
        ...appearance, ...fields,
        tags: eventTags, bannerId, durationDays, repeat:fields.significance==="holiday"?"yearly" as const:repeat,
        era: eventEra,
        orderIndex: eventOrderIndex,
        endOrderIndex: parsedEnd !== null && Number.isFinite(parsedEnd) ? Math.max(eventOrderIndex, parsedEnd) : null,
        eraColor: eventEraColor.trim() || null,
        coverUrl: eventCoverUrl,
        calendarYear: parsedYear !== null && Number.isFinite(parsedYear) ? parsedYear : null,
        calendarMonth: parsedMonth !== null && Number.isFinite(parsedMonth) ? parsedMonth : null,
        calendarDay: parsedDay !== null && Number.isFinite(parsedDay) ? parsedDay : null,
        inGameDate: eventInGameDate,
        title: eventTitle,
        eventType,
        summary: eventSummary,
        linkedNpcIds: eventNpcIds,
        linkedFactionIds: eventFactionIds,
        linkedLocationIds: eventLocationIds,
        isVisible: eventVisible,
      };
      if (editingEvent) {
        await updateTimelineEvent(campaign.id, editingEvent.id, payload);
        pushToast({ title: "Evento atualizado!", variant: "success" });
      } else {
        await createTimelineEvent(campaign.id, payload);
        pushToast({ title: "Evento adicionado à Timeline!", variant: "success" });
      }
      setEventEditorOpen(false);
    } catch (err) {
      pushToast({
        title: "Erro ao salvar evento",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSavingEvent(false);
    }
  };

  const handleToggleQuestOnCard = async (entry: SessionEntry, questId: string) => {
    if (!isStoryteller) return;
    const nextQuests = (entry.activeQuests ?? []).map((q) =>
      q.id === questId ? { ...q, completed: !q.completed } : q
    );
    try {
      await updateSessionEntry(campaign.id, entry.id, { activeQuests: nextQuests });
    } catch (err) {
      pushToast({
        title: "Erro ao atualizar pista",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const toggleIdIn = (id: string, list: string[], setList: (next: string[]) => void) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const openQuestEntries = sessions.filter(
    (entry) =>
      (entry.isPublished || isStoryteller) && (entry.activeQuests ?? []).some((q) => !q.completed)
  );

  let lastRenderedEra = "";

  const viewSwitch = (
    <ChronologySwitch
      view={chronologyView}
      change={switchChronologyView}
      configure={isStoryteller ? () => setCalendarSettings(true) : undefined}
    />
  );

  return (
    <div className="diary-workspace min-w-0 w-full space-y-4 px-3 py-3 pb-24 sm:px-5">
      {!standaloneView && (
        <VvdTabBar
          className="diary-navigation"
          ariaLabel="Seções do Diário"
          activeId={view}
          onChange={setView}
          tabs={diaryTabs}
        />
      )}
      {(openedQuill || activeView === "quill") && (
        <div hidden={activeView !== "quill"}>
          <QuillManuscriptStudio
            documents={documents}
            npcs={npcs}
            factions={factions}
            locations={locations}
            isStoryteller={isStoryteller}
          />
        </div>
      )}
      {activeView === "moments" && (
        <DiaryMoments campaignId={campaign.id} member={member} archived={campaign.archived} sessions={sessions} loading={loading} />
      )}
      {activeView !== "quill" && activeView !== "moments" && (events.length >= eventLimit && (isStoryteller || events.filter(e=>e.isVisible).length >= eventLimit || events.filter(e=>e.recipientUid).length >= eventLimit)) && (
        <button type="button" className="btn-ghost-glass" onClick={() => setEventLimit(n => n + 40)}>Carregar eventos anteriores</button>
      )}
      {activeView === "timeline" && isStoryteller && campaign.system === "assimilacao" && expeditionDrafts.length > 0 && (
        <section id="expedition-drafts" aria-labelledby="expedition-drafts-heading" className="scroll-mt-20 space-y-2">
          <h2 id="expedition-drafts-heading" className="font-display text-xl">Rascunhos de expedições</h2>
          <ul className="space-y-2">
            {expeditionDrafts.map((draft) => (
              <li key={draft.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] p-3">
                <strong className="min-w-0 break-words font-display">{draft.title}</strong>
                <button type="button" className="btn-ghost-glass min-h-11 rounded-[var(--radius-control)] px-3 text-sm"
                  onClick={() => openExpeditionDraft(draft)}>Revisar rascunho</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {activeView === "timeline" ? (
        <CampaignHero
          fieldCover="diary"
          title="Diário da campanha"
          epigraph="Sessões, acontecimentos e pistas da campanha."
          icon={<BookOpen className="h-7 w-7" strokeWidth={1.5} />}
          stats={[
            { value: sessions.length, label: sessions.length === 1 ? "Sessão" : "Sessões" },
            { value: events.length, label: events.length === 1 ? "Evento" : "Eventos" },
          ]}
          actions={
            <>
              {latestRecap ? (
                <button
                  type="button"
                  onClick={() => setRecapOpen(true)}
                  className="btn-ghost-glass inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-control)] border-[var(--hub-accent,var(--accent))]/45 px-3.5 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <Play className="h-3.5 w-3.5 text-[var(--hub-accent,var(--accent))]" />
                  Último resumo
                </button>
              ) : null}
              {isStoryteller ? (
                <>
                  <button
                    type="button"
                    onClick={() => openCreateEvent()}
                    className="btn-ghost-glass inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-control)] px-3.5 text-xs font-medium"
                  >
                    <Clock className="h-4 w-4 text-amber-400" />
                    Novo evento
                  </button>
                  <button
                    type="button"
                    onClick={openCreateSession}
                    className="btn-accent inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] px-4 text-xs font-semibold"
                  >
                    <Plus className="h-4 w-4" />
                    Nova Sessão
                  </button>
                </>
              ) : null}
            </>
          }
        />
      ) : null}

      {activeView === "horizontal" ? (
        <VvdStageFrame
          className="chrono-workspace"
          title="Cronologia"
          subtitle={worldCalendar.name}
          actions={!standaloneView && (latestRecap || isStoryteller) ? (
            <SessionActions
              recap={latestRecap ? () => setRecapOpen(true) : undefined}
              create={isStoryteller ? openCreateSession : undefined}
            />
          ) : null}
          icon={<Clock className="h-4 w-4" />}
        >
          {calendarSettings && isStoryteller && <CalendarSettings campaignId={campaign.id} system={campaign.system}
            calendar={worldCalendar} onCloseConfig={() => setCalendarSettings(false)} />}
          <div className="chrono-view" hidden={chronologyView !== "horizontal"}>
            <HorizontalTimelineCanvas
              viewSwitch={chronologyView === "horizontal" ? viewSwitch : null}
              member={member}
              campaignId={campaign.id}
              sessions={sessions}
              events={events}
              npcs={npcs}
              factions={factions}
              locations={locations}
              worldCalendar={worldCalendar}
              isStoryteller={isStoryteller}
              onCreateEvent={(placement) => {
                const date = placement?.date;
                openCreateEvent(date ? { ...date, label: formatWorldDate(worldCalendar, date) } : undefined, placement);
              }}
              onEditEvent={openEditEvent}
              onDeleteEvent={(ev) => {
                void deleteTimelineEvent(campaign.id, ev.id);
              }}
              onToggleEventVisibility={(ev) => {
                void updateTimelineEvent(campaign.id, ev.id, { isVisible: !ev.isVisible });
              }}
              onEditSession={openEditSession}
              focusEvent={timelineFocus}
              visible={chronologyView === "horizontal"}
              onViewDate={(date) => {
                setCalendarFocus((previous) => ({ date, revision: (previous?.revision ?? 0) + 1 }));
                switchChronologyView("calendar");
              }}
            />
          </div>
          <div className="chrono-view" hidden={chronologyView !== "calendar"}>
            <WorldCalendarPanel
              key={JSON.stringify([calendarFocus?.revision, worldCalendar.months,worldCalendar.weekDays])}
              visible={chronologyView==="calendar" && !calendarSettings}
              campaignId={campaign.id}
              system={campaign.system}
              calendar={worldCalendar}
              events={events}
              isStoryteller={isStoryteller}
              sessions={sessions}
              onSelectSession={session => {
                setTimelineFocus({ id: session.id, session: true });
                switchChronologyView("horizontal");
              }}
              initialDate={calendarFocus?.date}
              onCreateEventForDate={(date) => openCreateEvent(date)}
              onSelectEvent={(event) => {
                setTimelineFocus({ id: event.id });
                switchChronologyView("horizontal");
              }}
            />
            {chronologyView === "calendar" && <div className="chrono-calendar-nav">{viewSwitch}</div>}
          </div>
        </VvdStageFrame>
      ) : null}

      {selected && !loading && !focusedSession && <p role="status">Sessão indisponível.</p>}
      {activeView === "timeline" && isStoryteller && campaign.system === "assimilacao" && expeditionDrafts.length > 0 && (
        <section id="expedition-drafts" aria-labelledby="expedition-drafts-heading" className="scroll-mt-20 space-y-2">
          <h2 id="expedition-drafts-heading" className="font-display text-xl">Rascunhos de expedições</h2>
          <ul className="space-y-2">
            {expeditionDrafts.map((draft) => (
              <li key={draft.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] p-3">
                <strong className="min-w-0 break-words font-display">{draft.title}</strong>
                <button type="button" className="btn-ghost-glass min-h-11 rounded-[var(--radius-control)] px-3 text-sm"
                  onClick={() => openExpeditionDraft(draft)}>Revisar rascunho</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {activeView === "timeline" ? (
        <>
          {/* Filters & Facets */}
          <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]/90 p-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-3.5 left-3 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por #sessão, era, evento, resumo ou pista..."
              className="input-dark min-h-11 w-full rounded-[var(--radius-control)] py-2 pr-3 pl-9 text-sm"
            />
          </div>

          <select
            value={eraFilter}
            onChange={(e) => setEraFilter(e.target.value)}
            className="input-dark min-h-11 rounded-[var(--radius-control)] px-3 py-2 text-xs"
          >
            <option value="all">Todas as Eras / Capítulos</option>
            {allEras.map((era) => (
              <option key={era} value={era}>
                {era}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: "Tudo" },
                { id: "session", label: "Sessões" },
                { id: "event", label: "Marcos & Eventos" },
                ...(isStoryteller ? [{ id: "secret", label: "Só Mestre" } as const] : []),
              ] as const
            ).map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => setKindFilter(k.id)}
                className={cn(
                  "min-h-11 rounded-[var(--radius-control)] border px-3 py-1.5 text-xs font-medium sm:min-h-9",
                  kindFilter === k.id
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                    : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)]"
                )}
              >
                {k.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setOnlyActiveQuests((v) => !v)}
              className={cn(
                "min-h-11 rounded-[var(--radius-control)] border px-3 py-1.5 text-xs font-medium sm:min-h-9",
                onlyActiveQuests
                  ? "border-amber-600 bg-amber-950/50 text-amber-200"
                  : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)]"
              )}
            >
              Com objetivos abertos
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSortNewestFirst((v) => !v)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-1.5 text-xs text-[var(--text-secondary)] sm:min-h-9"
          >
            <ArrowDownUp className="h-3.5 w-3.5" />
            {sortNewestFirst ? "Mais recentes primeiro" : "Ordem cronológica"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]"
            />
          ))}
        </div>
      ) : combinedTimeline.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border border-dashed border-[var(--border)] bg-[var(--bg-surface)]/50 p-10 text-center">
          <ChronicleCrestSvg variant="compass" size={56} className="mx-auto mb-3 text-[var(--accent-muted)]" />
          <p className="font-display text-lg text-[var(--text-primary)]">
            Nenhum registro na Linha do Tempo ainda
          </p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {isStoryteller
              ? "Registre uma Nova Sessão ou Evento In-Game para construir a cronologia da campanha."
              : "Quando o Mestre publicar resumos ou eventos cronológicos, eles aparecerão aqui."}
          </p>
        </div>
      ) : (
        <>
        {openQuestEntries.length > 0 ? (
          <RpgPanel as="section" className="p-5">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Pistas e objetivos ativos
            </h2>
            <div className="mt-3 space-y-4">
              {openQuestEntries.map((entry) => (
                <div key={entry.id}>
                  <p className="text-xs text-[var(--text-muted)]">
                    Sessão {String(entry.sessionNumber).padStart(2, "0")} · {entry.title}
                  </p>
                  <ul className="mt-1.5 space-y-1">
                    {entry.activeQuests
                      .filter((q) => !q.completed)
                      .map((quest) => (
                        <li key={quest.id}>
                          <button
                            type="button"
                            disabled={!isStoryteller}
                            onClick={() => void handleToggleQuestOnCard(entry, quest.id)}
                            className="flex w-full items-start gap-2 rounded-md text-left text-sm text-[var(--text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)] enabled:cursor-pointer enabled:hover:text-[var(--accent-muted)]"
                          >
                            <Square className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-muted)]" />
                            <span>{quest.text}</span>
                          </button>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </RpgPanel>
        ) : null}
        <div className="chronicle-timeline-rail relative space-y-5 pl-5 sm:pl-7">
          {combinedTimeline.map((item) => {
            const showEraBanner = item.era !== lastRenderedEra;
            lastRenderedEra = item.era;

            if (item.kind === "session") {
              const entry = item.data;
              const nodeMeta = classifyTimelineNode("session", entry.isPublished);
              const linkedNpcs = (entry.linkedNpcIds ?? [])
                .map((id) => npcMap.get(id))
                .filter((x): x is NpcComposite => Boolean(x));
              const linkedLocs = (entry.linkedLocationIds ?? [])
                .map((id) => locationMap.get(id))
                .filter((x): x is CampaignLocation => Boolean(x));
              const linkedDocs = findRelatedDocumentsForTimeline(
                `${entry.title} ${entry.summary}`,
                [
                  `sessao-${String(entry.sessionNumber).padStart(2, "0")}`,
                  `sessão ${entry.sessionNumber}`,
                  `#${entry.sessionNumber}`,
                  ...linkedNpcs.map((n) => n.name),
                  ...linkedLocs.map((l) => l.name),
                ],
                documents,
                isStoryteller
              );

              return (
                <div key={`session-${entry.id}`} id={"session-"+entry.id} tabIndex={-1} className="cv-card space-y-4 scroll-mt-24 focus:outline-2 focus:outline-[var(--accent)]">
                  {showEraBanner ? <EraBanner era={item.era} /> : null}
                  <TimelineHead
                    variant={nodeMeta.variant}
                    date={entry.inGameDate || entry.realDate}
                    label={`Sessão ${String(entry.sessionNumber).padStart(2, "0")}`}
                  />
                  <RpgPanel
                    as="article"
                    dossierLabel={`SESSÃO #${String(entry.sessionNumber).padStart(2, "0")}`}
                    className={cn(
                      !entry.isPublished && "timeline-card--secret opacity-90"
                    )}
                  >
                    {campaign.system === "beyonders" && <CoverArt seed={entry.id} className="max-h-48" />}
                    <div className="p-5">

                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-num rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-0.5 text-xs font-bold text-[var(--text-primary)]">
                            Sessão #{String(entry.sessionNumber).padStart(2, "0")}
                          </span>
                          {!entry.isPublished ? (
                            <span className="rounded-full bg-amber-950/80 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                              Rascunho (Oculto)
                            </span>
                          ) : null}
                        </div>
                        <h2 className="font-display mt-2 text-xl font-bold text-[var(--text-primary)]">
                          {entry.title}
                        </h2>
                        <div className="mt-1 flex flex-wrap gap-3 text-xs text-[var(--text-muted)]">
                          {entry.realDate ? (
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              Real: {entry.realDate}
                            </span>
                          ) : null}
                          {entry.inGameDate ? <span>In-game: {entry.inGameDate}</span> : null}
                        </div>
                      </div>

                      {isStoryteller ? (
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <button
                            type="button"
                            onClick={() =>
                              void updateSessionEntry(campaign.id, entry.id, {
                                isPublished: !entry.isPublished,
                              })
                            }
                            aria-label={entry.isPublished ? "Ocultar sessão" : "Publicar sessão"}
                            className="btn-ghost-glass rounded-[var(--radius-control)] p-1.5"
                            title={entry.isPublished ? "Publicada" : "Rascunho"}
                          >
                            {entry.isPublished ? (
                              <Eye className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setSecretTarget({
                                entityType: "session",
                                entityId: entry.id,
                                title: `Sessão #${entry.sessionNumber}`,
                              })
                            }
                            className="btn-ghost-glass inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2.5 py-1.5"
                          >
                            <Lock className="h-3 w-3 text-[var(--accent-muted)]" /> Segredos
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditSession(entry)}
                            className="btn-ghost-glass rounded-[var(--radius-control)] px-2.5 py-1.5"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (window.confirm(`Excluir Sessão #${entry.sessionNumber}?`)) {
                                await deleteSessionEntry(campaign.id, entry.id);
                              }
                            }}
                            aria-label={`Excluir Sessão #${entry.sessionNumber}`}
                            className="btn-danger rounded-[var(--radius-control)] p-1.5"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : null}
                    </div>

                    {entry.summary ? (
                      <div className="rpg-prose mt-4">
                        <MentionText text={entry.summary} targets={mentionTargets} />
                      </div>
                    ) : null}

                    {linkedLocs.length > 0 || linkedNpcs.length > 0 || linkedDocs.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {linkedLocs.map((l) => (
                          <Link
                            key={l.id}
                            href={`/c/${campaign.id}/locations?selected=${encodeURIComponent(l.id)}`}
                            className="timeline-chip"
                          >
                            <MapPin className="h-3 w-3 text-[var(--hub-accent-2,var(--accent-muted))]" /> {l.name}
                          </Link>
                        ))}
                        {linkedNpcs.map((n) => (
                          <Link
                            key={n.id}
                            href={`/c/${campaign.id}/npcs?selected=${encodeURIComponent(n.id)}`}
                            className="timeline-chip"
                          >
                            <Users className="h-3 w-3 text-[var(--hub-accent,var(--accent))]" /> {n.name}
                          </Link>
                        ))}
                        {linkedDocs.map((d) => (
                          <Link
                            key={d.id}
                            href={`/c/${campaign.id}/documents?selected=${encodeURIComponent(d.id)}`}
                            className="timeline-chip"
                          >
                            <FileText className="h-3 w-3 text-[var(--hub-accent,var(--accent))]" /> {d.title}
                          </Link>
                        ))}
                      </div>
                    ) : null}

                    {(entry.activeQuests ?? []).length > 0 ? (
                      <div className="mt-4 space-y-2 border-t border-[var(--border)] pt-3.5">
                        <p className="text-xs font-semibold text-[var(--text-muted)]">
                          Pistas e objetivos desta sessão
                        </p>
                        <div className="space-y-1.5">
                          {entry.activeQuests.map((quest) => (
                            <button
                              key={quest.id}
                              type="button"
                              disabled={!isStoryteller}
                              onClick={() => void handleToggleQuestOnCard(entry, quest.id)}
                              className={cn(
                                "flex w-full items-start gap-2 text-left text-xs",
                                quest.completed
                                  ? "text-[var(--text-muted)] line-through"
                                  : "text-[var(--text-primary)]",
                                isStoryteller && "cursor-pointer hover:text-white"
                              )}
                            >
                              {quest.completed ? (
                                <CheckSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                              ) : (
                                <Square className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                              )}
                              <span>{quest.text}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : null}
                    </div>
                  </RpgPanel>
                </div>
              );
            }

            // Timeline In-Game Event Card
            const ev = item.data;
            const evMeta = EVENT_TYPE_META[ev.eventType] ?? EVENT_TYPE_META.milestone;
            const evNode = classifyTimelineNode("event", ev.isVisible);
            const evNpcs = (ev.linkedNpcIds ?? [])
              .map((id) => npcMap.get(id))
              .filter((x): x is NpcComposite => Boolean(x));
            const evFactions = (ev.linkedFactionIds ?? [])
              .map((id) => factionMap.get(id))
              .filter((x): x is CampaignFaction => Boolean(x));
            const evLocs = (ev.linkedLocationIds ?? [])
              .map((id) => locationMap.get(id))
              .filter((x): x is CampaignLocation => Boolean(x));
            const evDocs = findRelatedDocumentsForTimeline(
              `${ev.title} ${ev.summary}`,
              [
                ev.evidenceObject ?? "",
                ev.era,
                ...evNpcs.map((n) => n.name),
                ...evLocs.map((l) => l.name),
              ],
              documents,
              isStoryteller
            );

            return (
              <div key={`event-${ev.id}`} className="cv-card space-y-4">
                {showEraBanner ? <EraBanner era={item.era} /> : null}
                <TimelineHead variant={evNode.variant} date={ev.inGameDate} label={evMeta.label} />
                <RpgPanel
                  as="article"
                  dossierLabel={evMeta.label.toUpperCase()}
                  className={cn(
                    !ev.isVisible && "timeline-card--secret opacity-90"
                  )}
                >
                  <div className="p-4">

                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 text-[10px] font-semibold",
                            evMeta.badgeClass
                          )}
                        >
                          {evMeta.label}
                        </span>
                        {ev.inGameDate ? (
                          <span className="font-mono-num text-xs font-semibold text-amber-300">
                            {ev.inGameDate}
                          </span>
                        ) : null}
                        {!ev.isVisible ? (
                          <span className="rounded-full bg-amber-950/80 px-2 py-0.5 text-[10px] text-amber-200">
                            {ev.recipientUid?"Individual":"Oculto"}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="font-display mt-1.5 text-lg font-bold text-[var(--text-primary)]">
                        {ev.title}
                      </h3>
                    </div>

                    {isStoryteller ? (
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <button
                          type="button"
                          onClick={() =>
                            void updateTimelineEvent(campaign.id, ev.id, {
                              isVisible: !ev.isVisible,
                            })
                          }
                          hidden={!!ev.recipientUid}
                          aria-label={ev.isVisible ? "Ocultar evento" : "Mostrar evento"}
                          className="btn-ghost-glass rounded-[var(--radius-control)] p-1.5"
                        >
                          {ev.isVisible ? (
                            <Eye className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSecretTarget({
                              entityType: "timeline",
                              entityId: ev.id,
                              title: ev.title,
                            })
                          }
                          className="btn-ghost-glass inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2.5 py-1.5"
                        >
                          <Lock className="h-3 w-3 text-[var(--accent-muted)]" /> Segredos
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditEvent(ev)}
                          className="btn-ghost-glass rounded-[var(--radius-control)] px-2.5 py-1.5"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (window.confirm(`Excluir evento "${ev.title}"?`)) {
                              await deleteTimelineEvent(campaign.id, ev.id);
                            }
                          }}
                          aria-label={`Excluir evento ${ev.title}`}
                          className="btn-danger rounded-[var(--radius-control)] p-1.5"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : null}
                  </div>

                  {ev.summary ? (
                    <div className="rpg-prose mt-3">
                      <MentionText text={ev.summary} targets={mentionTargets} />
                    </div>
                  ) : null}

                  {evNpcs.length > 0 || evFactions.length > 0 || evLocs.length > 0 || evDocs.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {evLocs.map((l) => (
                        <Link
                          key={l.id}
                          href={`/c/${campaign.id}/locations?selected=${encodeURIComponent(l.id)}`}
                          className="timeline-chip"
                        >
                          <MapPin className="h-3 w-3 text-[var(--hub-accent-2,var(--accent-muted))]" /> {l.name}
                        </Link>
                      ))}
                      {evNpcs.map((n) => (
                        <Link
                          key={n.id}
                          href={`/c/${campaign.id}/npcs?selected=${encodeURIComponent(n.id)}`}
                          className="timeline-chip"
                        >
                          <Users className="h-3 w-3 text-[var(--hub-accent,var(--accent))]" /> {n.name}
                        </Link>
                      ))}
                      {evFactions.map((f) => (
                        <Link
                          key={f.id}
                          href={`/c/${campaign.id}/factions?selected=${encodeURIComponent(f.id)}`}
                          className="timeline-chip"
                        >
                          <Building2 className="h-3 w-3 text-[var(--hub-accent-2,var(--accent-muted))]" /> {f.name}
                        </Link>
                      ))}
                      {evDocs.map((d) => (
                        <Link
                          key={d.id}
                          href={`/c/${campaign.id}/documents?selected=${encodeURIComponent(d.id)}`}
                          className="timeline-chip"
                        >
                          <FileText className="h-3 w-3 text-[var(--hub-accent,var(--accent))]" /> {d.title}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                  </div>
                </RpgPanel>
              </div>
            );
          })}
        </div>
        </>
      )}
        </>
      ) : null}

      {/* Session Editor Modal */}
      {sessionEditorOpen ? (
        <Modal
          open={sessionEditorOpen}
        onClose={() => setSessionEditorOpen(false)}
        title={
          editingSession
            ? `Editar Sessão #${editingSession.sessionNumber}`
            : activeExpeditionDraft ? "Revisar rascunho da expedição" : "Nova Entrada no Diário"
        }
        maxWidthClass="max-w-3xl"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSessionEditorOpen(false)}
              className="btn-ghost-glass rounded-[var(--radius-control)] px-4 py-2 text-sm font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="session-editor-form"
              disabled={savingSession || !sessionTitle.trim()}
              className="btn-accent rounded-[var(--radius-control)] px-5 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {savingSession ? "Salvando..." : "Salvar Sessão"}
            </button>
          </div>
        }
      >
        <form id="session-editor-form" onSubmit={handleSaveSession} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Nº da Sessão</label>
              <input
                type="number"
                min={1}
                max={9999}
                required
                value={sessionNumber}
                onChange={(e) => setSessionNumber(Math.max(1, Number(e.target.value) || 1))}
                className="input-dark font-mono-num w-full rounded-[var(--radius-control)] px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Era / Capítulo / Arco</label>
              <input
                type="text"
                list="timeline-eras-list"
                maxLength={100}
                value={sessionEra}
                onChange={(e) => setSessionEra(e.target.value)}
                placeholder="Ex.: Ato I — A Névoa de Sangue"
                className="input-dark w-full rounded-[var(--radius-control)] px-3 py-2 text-sm"
              />
              <datalist id="timeline-eras-list">
                {allEras.map((era) => (
                  <option key={era} value={era} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[var(--text-secondary)]">Título do Episódio</label>
            <input
              type="text"
              required
              maxLength={160}
              value={sessionTitle}
              onChange={(e) => setSessionTitle(e.target.value)}
              placeholder="Ex.: O Despertar na Mansão"
              className="input-dark w-full rounded-[var(--radius-control)] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Data Real</label>
              <input
                type="date"
                value={realDate}
                onChange={(e) => setRealDate(e.target.value)}
                className="input-dark w-full rounded-[var(--radius-control)] px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Data In-Game</label>
              <input
                type="text"
                value={inGameDate}
                onChange={(e) => setInGameDate(e.target.value)}
                placeholder="Ex.: 14 de Outubro — 23:40"
                className="input-dark w-full rounded-[var(--radius-control)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            {sessionDate && <span>{formatWorldDate(worldCalendar, sessionDate)}</span>}
            <button type="button" className="btn-ghost-glass min-h-11 px-3" onClick={() => {
              setSessionDate(today);
              setInGameDate(formatWorldDate(worldCalendar, today));
            }}>Usar data da campanha</button>
            {sessionDate && <button type="button" className="min-h-11" onClick={() => setSessionDate(null)}>Desvincular data</button>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Resumo dos Acontecimentos (use @ para citar NPCs, Grupos ou Locais)
            </label>
            <MentionTextarea
              rows={5}
              value={sessionSummary}
              onChange={setSessionSummary}
              targets={mentionTargets}
            />
          </div>

          {npcs.length > 0 || locations.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {npcs.length > 0 ? (
                <div className="space-y-1 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] p-2.5">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">NPCs presentes:</span>
                  <div className="flex max-h-24 flex-wrap gap-1 overflow-y-auto">
                    {npcs.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => toggleIdIn(n.id, sessionNpcIds, setSessionNpcIds)}
                        className={cn(
                          "rounded-[var(--radius-badge)] px-2 py-0.5 text-[11px]",
                          sessionNpcIds.includes(n.id)
                            ? "bg-[var(--accent)] font-semibold text-[var(--accent-foreground)]"
                            : "bg-[var(--bg-surface-elevated)] text-[var(--text-muted)]"
                        )}
                      >
                        {n.name}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
              {locations.length > 0 ? (
                <div className="space-y-1 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] p-2.5">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">Locais visitados:</span>
                  <div className="flex max-h-24 flex-wrap gap-1 overflow-y-auto">
                    {locations.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => toggleIdIn(l.id, sessionLocationIds, setSessionLocationIds)}
                        className={cn(
                          "rounded-[var(--radius-badge)] px-2 py-0.5 text-[11px]",
                          sessionLocationIds.includes(l.id)
                            ? "bg-[var(--accent)] font-semibold text-[var(--accent-foreground)]"
                            : "bg-[var(--bg-surface-elevated)] text-[var(--text-muted)]"
                        )}
                      >
                        {l.name}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3">
            <label className="text-xs font-semibold text-[var(--text-secondary)]">
              Pistas / Objetivos Atuais
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newQuestText}
                onChange={(e) => setNewQuestText(e.target.value)}
                placeholder="Ex.: Investigar o porão da clínica..."
                className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
              />
              <button
                type="button"
                onClick={addDraftQuest}
                className="rounded-lg bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--accent-soft)]"
              >
                Adicionar
              </button>
            </div>
            <div className="space-y-1">
              {quests.map((q) => (
                <div
                  key={q.id}
                  className="flex items-center justify-between gap-2 rounded bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                >
                  <span>• {q.text}</span>
                  <button
                    type="button"
                    onClick={() => setQuests((prev) => prev.filter((x) => x.id !== q.id))}
                    className="text-[var(--text-muted)] hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Publicado (visível para os jogadores)
          </label>
        </form>
        </Modal>
      ) : null}

      {/* In-Game Timeline Event Modal */}
      {eventEditorOpen ? (
        <Modal
          open={eventEditorOpen}
        onClose={() => setEventEditorOpen(false)}
        title={editingEvent ? `Editar Evento` : "Novo evento"}
        maxWidthClass="max-w-3xl"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEventEditorOpen(false)}
              className="btn-ghost-glass rounded-[var(--radius-control)] px-4 py-2 text-sm font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="event-editor-form"
              disabled={savingEvent || !eventTitle.trim()}
              className="btn-accent rounded-[var(--radius-control)] px-5 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {savingEvent ? "Salvando..." : "Salvar Evento"}
            </button>
          </div>
        }
      >
        <form id="event-editor-form" onSubmit={handleSaveEvent} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Era / Capítulo</label>
              <input
                type="text"
                required
                list="timeline-eras-list"
                maxLength={100}
                value={eventEra}
                onChange={(e) => setEventEra(e.target.value)}
                className="input-dark w-full rounded-[var(--radius-control)] px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Ordem Cronológica</label>
              <input
                type="number"
                min={0}
                max={100000}
                required
                value={eventOrderIndex}
                onChange={(e) => setEventOrderIndex(Math.max(0, Number(e.target.value) || 0))}
                className="input-dark font-mono-num w-full rounded-[var(--radius-control)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Título do Evento</label>
              <input
                type="text"
                required
                maxLength={160}
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder="Ex.: O Pacto de Berlim / Incidente no Cais"
                className="input-dark w-full rounded-[var(--radius-control)] px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Tipo</label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value as TimelineEventType)}
                className="input-dark w-full rounded-[var(--radius-control)] px-3 py-2 text-sm"
              >
                {(Object.keys(EVENT_TYPE_META) as TimelineEventType[]).map((k) => (
                  <option key={k} value={k}>
                    {EVENT_TYPE_META[k].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[var(--text-secondary)]">Data In-Game</label>
            <input
              type="text"
              maxLength={120}
              value={eventInGameDate}
              onChange={(e) => setEventInGameDate(e.target.value)}
              placeholder="Ex.: Inverno de 1998 / 12 de Outubro"
              className="input-dark w-full rounded-[var(--radius-control)] px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Descrição do Evento (use @ para vincular)
            </label>
            <MentionTextarea
              rows={4}
              value={eventSummary}
              onChange={setEventSummary}
              targets={mentionTargets}
            />
          </div>

          <StoryFieldsEditor campaignId={campaign.id} events={events} editing={editingEvent} calendar={worldCalendar} fields={fields} change={setFields} visible={eventVisible} setVisible={setEventVisible}/>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs">Etiquetas
              <input className="input-dark mt-1 w-full" placeholder="Separe por vírgulas" maxLength={300}
                value={eventTags} onChange={e => setEventTags(e.target.value)} />
            </label>
            <label className="text-xs">Bandeira
              <select className="input-dark mt-1 w-full" value={bannerId} onChange={e => setBannerId(e.target.value)}>
                <option value="">Sem bandeira</option>
                {worldCalendar.banners?.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
          </div>
          <details open={!!durationDays || !!eventEndOrderIndex || !!eventCalYear}
            className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/60 p-3">
            <summary className="text-xs font-semibold text-[var(--text-secondary)]">
              Visual, Duração &amp; Calendário do Mundo (opcional)
            </summary>
            <div className="mt-3 space-y-3">
              <MarkerStyle value={appearance} change={setAppearance} />
              <label className="block text-xs">Duração no calendário em dias adicionais
                <input type="number" min={0} max={100000} className="input-dark mt-1 w-full"
                  value={durationDays} onChange={e => setDurationDays(Number(e.target.value))} />
              </label>
              <label className="block text-xs">Repetir no calendário
                <select className="input-dark mt-1 min-h-11 w-full" disabled={fields.significance==="holiday"} value={fields.significance==="holiday"?"yearly":repeat} onChange={e=>setRepeat(e.target.value as typeof repeat)}>
                  <option value="none">Não repetir</option>
                  <option value="monthly">Todo mês</option>
                  <option value="yearly">Todo ano · festividade</option>
                </select>
                {repeat !== "none" && <span>Em meses mais curtos, a ocorrência cai no último dia. Editar altera a série inteira.</span>}
              </label>
              <ImageUpload
                label="Arte de capa do marco"
                value={eventCoverUrl}
                onChange={setEventCoverUrl}
                aspect={16 / 9}
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Ordem Final (opcional, para eras longas)
                  </label>
                  <input
                    type="number"
                    min={eventOrderIndex}
                    max={100000}
                    value={eventEndOrderIndex}
                    onChange={(e) => setEventEndOrderIndex(e.target.value)}
                    placeholder={`>= ${eventOrderIndex}`}
                    className="input-dark font-mono-num w-full rounded-[var(--radius-control)] px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Cor da Era (hex opcional)
                  </label>
                  <input
                    type="text"
                    maxLength={32}
                    value={eventEraColor}
                    onChange={(e) => setEventEraColor(e.target.value)}
                    placeholder="Padrão automático do tema"
                    className="input-dark font-mono-num w-full rounded-[var(--radius-control)] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">Ano (Calendário)</label>
                  <input
                    type="number"
                    value={eventCalYear}
                    onChange={(e) => setEventCalYear(e.target.value)}
                    placeholder={String(worldCalendar.currentYear)}
                    className="input-dark font-mono-num w-full rounded-[var(--radius-control)] px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">Mês</label>
                  <select
                    value={eventCalMonth}
                    onChange={(e) => setEventCalMonth(e.target.value)}
                    className="input-dark w-full rounded-[var(--radius-control)] px-3 py-2 text-sm"
                  >
                    <option value="">Sem mês fixo</option>
                    {worldCalendar.months.map((m, idx) => (
                      <option key={`${m.name}-${idx}`} value={String(idx)}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">Dia</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={eventCalDay}
                    onChange={(e) => setEventCalDay(e.target.value)}
                    placeholder="1"
                    className="input-dark font-mono-num w-full rounded-[var(--radius-control)] px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
          </details>
        </form>
        </Modal>
      ) : null}

      {/* Session Recap Modal */}
      {recapOpen ? (
        <SessionRecapModal
          open={recapOpen}
          onClose={() => setRecapOpen(false)}
          campaignId={campaign.id}
          campaignName={campaign.name}
          sessions={sessions}
          npcs={npcs}
          locations={locations}
          documents={documents}
          isStoryteller={isStoryteller}
        />
      ) : null}

      {/* Storyteller Secret Modal */}
      {secretTarget ? (
        <Modal
          open={Boolean(secretTarget)}
          onClose={() => setSecretTarget(null)}
          title="Segredos do Mestre"
          maxWidthClass="max-w-xl"
        >
          <SecretNotesPanel
            campaignId={campaign.id}
            entityType={secretTarget.entityType}
            entityId={secretTarget.entityId}
            entityTitle={secretTarget.title}
          />
        </Modal>
      ) : null}
    </div>
  );
}

function EraBanner({ era }: { era: string }) {
  return (
    <div className="-ml-5 pt-2 sm:-ml-7">
      <OrnamentDivider />
      <p className="font-display mt-1 text-xl font-semibold text-[var(--text-primary)]">{era}</p>
    </div>
  );
}

function TimelineHead({
  variant,
  date,
  label,
}: {
  variant: TimelineNodeVariant;
  date?: string | null;
  label: string;
}) {
  return (
    <div className="relative flex flex-wrap items-baseline gap-x-3">
      {variant === "secret" ? (
        <span className="timeline-marker timeline-marker--secret" aria-hidden="true">
          <Lock className="h-2.5 w-2.5" />
        </span>
      ) : (
        <span
          className={cn(
            "timeline-marker",
            variant === "session" ? "timeline-marker--session" : "timeline-marker--milestone"
          )}
          aria-hidden="true"
        />
      )}
      <span className="font-display text-xl font-semibold text-[var(--text-primary)]">
        {date || label}
      </span>
      {date ? <span className="text-xs text-[var(--text-muted)]">{label}</span> : null}
    </div>
  );
}
