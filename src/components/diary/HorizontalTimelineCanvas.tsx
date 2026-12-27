"use client";

import {
  Presentation,
  Ellipsis,
  Waypoints,
  History,
  Download,
  ListChecks,
  Undo2,
  Redo2,
  Layers,
  BookOpen,
  Building2,
  Calendar,
  CalendarRange,
  Compass,
  Edit3,
  Eye,
  EyeOff,
  Hand,
  Lock,
  MapPin,
  MessageCircle,
  Maximize2,
  Minus,
  MousePointer2,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { MiniMap, RulerNavigator } from "./RulerNavigator";
import { EffectControl, SessionRecord, useEffects } from "./NarrativeControls";
import { ageAt, timeWindow, todayOf, type TimeScale } from "@/lib/diary/narrative";
import Link from "next/link";
import { useRulerEdits } from "./useRulerEdits";
import {
  useCallback,
  useLayoutEffect,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  dateFromDay,
  eventDate,
  getAbsoluteDay,
  type WorldDateInput,
  computeEraSpans,
  formatWorldDate,
  packTimelineTracks,
  type HorizontalTimelineInput,
} from "@/lib/diary/worldCalendar";
import { dateRuler } from "@/lib/diary/dateRuler";
import { timelineLanes, type LaneMode } from "@/lib/diary/timelineLanes";
import { downloadFile, exportTimeline } from "@/lib/diary/exportTimeline";
import { TimelinePresentation } from "./TimelinePresentation";
import { markerIcons, markerProps } from "./MarkerStyle";
import { Banner } from "./CalendarOptions";
import { TimelineHistory } from "./TimelineHistory";
import { EventNotes } from "./EventNotes";
import { cn } from "@/lib/utils";
import type {
  CampaignMember,
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
  SessionEntry,
  TimelineEvent,
  TimelineEventType,
  WorldCalendarConfig,
} from "@/lib/v5/types";

interface HorizontalTimelineCanvasProps {
  viewSwitch?: React.ReactNode;
  member: CampaignMember;
  campaignId: string;
  sessions: SessionEntry[];
  events: TimelineEvent[];
  npcs: NpcComposite[];
  factions: CampaignFaction[];
  locations: CampaignLocation[];
  worldCalendar: WorldCalendarConfig;
  isStoryteller: boolean;
  onCreateEvent: (placement?: {
    start?: number;
    end?: number;
    era?: string;
    date?: WorldDateInput;
    durationDays?: number;
    comment?: boolean;
    hour?: number;
    branch?: string;
  }) => void;
  onEditEvent: (event: TimelineEvent) => void;
  onDeleteEvent: (event: TimelineEvent) => void;
  onToggleEventVisibility: (event: TimelineEvent) => void;
  onEditSession: (session: SessionEntry) => void;
  focusEvent?: { id: string; session?: boolean } | null;
  visible: boolean;
  onViewDate: (date: { year: number; monthIndex: number; day: number }) => void;
}

type TimelineNodeItem = HorizontalTimelineInput &
  ({ kind: "event"; event: TimelineEvent } | { kind: "session"; session: SessionEntry });

const MAX_EVENT_ORDER = 100_000;

const TYPE_ICONS: Record<TimelineEventType, typeof Sparkles> = {
  milestone: Sparkles,
  mystery: Compass,
  combat: Swords,
  political: Building2,
  lore: BookOpen,
};

const TYPE_LABELS: Record<TimelineEventType, string> = {
  milestone: "Marco",
  mystery: "Mistério",
  combat: "Confronto",
  political: "Política",
  lore: "Lore",
};

export function HorizontalTimelineCanvas({
  member,
  campaignId,
  sessions,
  events,
  npcs,
  factions,
  locations,
  worldCalendar,
  isStoryteller,
  onCreateEvent,
  onEditEvent,
  onDeleteEvent,
  onToggleEventVisibility,
  onEditSession,
  focusEvent,
  visible,
  onViewDate,
  viewSwitch,
}: HorizontalTimelineCanvasProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const { plans, error: effectError } = useEffects(campaignId, isStoryteller, events, worldCalendar);
  const [branch, setBranch] = useState<string | null>(null);
  const [scale, setScale] = useState<"auto" | TimeScale>("auto");
  const [center, setCenter] = useState<number | null>(null);
  const todayIndex = getAbsoluteDay(worldCalendar, todayOf(worldCalendar));
  const [hour, setHour] = useState(0);
  const [dated, setDated] = useState(() => worldCalendar.startYear != null || worldCalendar.endYear != null);
  const [anchor, setAnchor] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [eraFilter, setEraFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<TimelineEventType | "session" | "all">("all");
  const [laneMode, setLaneMode] = useState<LaneMode>("all");
  const [connections, setConnections] = useState(false);
  const [show, setShow] = useState(false);
  const [dockPanel, setDockPanel] = useState<"organize" | "filter" | "tools" | "export" | null>(null);
  const dockTrigger = useRef<HTMLButtonElement>(null);
  const dockPanelRef = useRef<HTMLDivElement>(null);
  const focusDockPanel = useRef(false);
  const organizing = dockPanel === "organize";
  const filterOpen = dockPanel === "filter";

  function toggleDockPanel(e: React.MouseEvent<HTMLButtonElement>, panel: NonNullable<typeof dockPanel>) {
    dockTrigger.current = e.currentTarget;
    focusDockPanel.current = e.detail === 0;
    setDockPanel(dockPanel === panel ? null : panel);
  }

  function closeDockPanel() {
    setDockPanel(null);
    dockTrigger.current?.focus();
  }

  useEffect(() => {
    if (dockPanel && focusDockPanel.current) {
      dockPanelRef.current?.querySelector<HTMLElement>("input, select, button:enabled")?.focus();
    }
    focusDockPanel.current = false;
  }, [dockPanel]);
  const [rendering, setRendering] = useState(false);
  const [fileError, setFileError] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [multiple, setMultiple] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  function stopSelecting() {
    setChecked([]);
    setMultiple(false);
  }
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [placement, setPlacement] = useState<number | null>(null);
  const axisRef = useRef<HTMLButtonElement>(null);
  const selectedMarkerRef = useRef<HTMLButtonElement>(null);
  const [interactionMode, setInteractionMode] = useState<"select" | "pan">("pan");
  const [dragging, setDragging] = useState(false);
  const dragOrigin = useRef<{ x: number; scrollLeft: number } | null>(null);

  const edits = useRulerEdits(campaignId, worldCalendar);
  const [search, setSearch] = useState("");
  const [link, setLink] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [texture, setTexture] = useState("dots");
  const [intensity, setIntensity] = useState(28);
  const [tone, setTone] = useState("theme");
  const appearanceKey = "chrono-style:" + campaignId;
  useEffect(() => {
    try {
      const saved = localStorage.getItem(appearanceKey);
      if (!saved) return;
      const values = JSON.parse(saved);
      if (["theme", "soft", "deep"].includes(values.tone)) setTone(values.tone);
      if (["dots", "grid", "none"].includes(values.texture)) setTexture(values.texture);
      if (Number.isInteger(values.intensity)) setIntensity(Math.max(0, Math.min(60, values.intensity)));
    } catch {
      /* Private browsing can disable local storage. */
    }
  }, [appearanceKey]);
  function appearance(next: { tone?: string; texture?: string; intensity?: number }) {
    if (next.tone) setTone(next.tone);
    if (next.texture) setTexture(next.texture);
    if (next.intensity != null) setIntensity(next.intensity);
    try {
      localStorage.setItem(appearanceKey, JSON.stringify({ tone, texture, intensity, ...next }));
    } catch {
      /* Keep the preference for this session. */
    }
  }
  const zoomPoint = useRef<{ x: number; fraction: number } | null>(null);
  useEffect(() => {
    const node = scrollerRef.current;
    if (!node) return;
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const rect = node?.querySelector(".vvd-timeline-ruler")?.getBoundingClientRect();
      const next = Math.max(0.5, Math.min(2.75, zoom - Math.sign(e.deltaY) * 0.25));
      if (!rect?.width || next === zoom || e.clientX < rect.left || e.clientX > rect.right) return;
      e.preventDefault();
      zoomPoint.current = { x: e.clientX, fraction: (e.clientX - rect.left) / rect.width };
      setZoom(next);
    }
    let initialDistance = 0;
    function pinch(e: TouchEvent) {
      if (e.touches.length !== 2) {
        initialDistance = 0;
        return;
      }
      const [a, b] = e.touches;
      const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      const rect = node?.querySelector(".vvd-timeline-ruler")?.getBoundingClientRect();
      if (!rect?.width) return;
      if (e.cancelable) e.preventDefault();
      if (!initialDistance || e.type === "touchstart") {
        initialDistance = distance;
        return;
      }
      if (Math.abs(distance - initialDistance) < 24) return;
      const x = (a.clientX + b.clientX) / 2;
      const next = Math.min(2.75, Math.max(0.5, zoom + Math.sign(distance - initialDistance) * 0.25));
      if (next !== zoom) {
        zoomPoint.current = { x, fraction: (x - rect.left) / rect.width };
        setZoom(next);
      }
      initialDistance = distance;
    }
    node.addEventListener("wheel", wheel, { passive: false });
    node.addEventListener("touchstart", pinch, { passive: false });
    node.addEventListener("touchmove", pinch, { passive: false });
    return () => {
      node.removeEventListener("wheel", wheel);
      node.removeEventListener("touchstart", pinch);
      node.removeEventListener("touchmove", pinch);
    };
  }, [zoom]);
  const keepSelectedInView = useCallback(() => {
    const node = scrollerRef.current;
    const marker = selectedMarkerRef.current;
    if (!selectedId || !node?.clientWidth || !marker) return false;

    const left = node.getBoundingClientRect().left + node.clientLeft;
    const bounds = marker.getBoundingClientRect();
    if (bounds.left < left + 4 || bounds.right > left + node.clientWidth - 4) {
      node.scrollLeft += (bounds.left + bounds.right - node.clientWidth) / 2 - left;
    }

    const aligned = marker.getBoundingClientRect();
    setAnchor((aligned.left + aligned.right) / 2 - left);
    return true;
  }, [selectedId]);

  useLayoutEffect(() => {
    const point = zoomPoint.current;
    const node = scrollerRef.current;
    const rect = node?.querySelector(".vvd-timeline-ruler")?.getBoundingClientRect();
    if (node && point && rect) node.scrollLeft += rect.left + point.fraction * rect.width - point.x;
    zoomPoint.current = null;
    keepSelectedInView();
  }, [zoom, keepSelectedInView]);

  const eraSpans = useMemo(() => computeEraSpans(events), [events]);

  const hourly = dated && scale === "day";
  const hours = worldCalendar.hoursPerDay ?? 24;
  const ordered = useMemo<TimelineNodeItem[]>(() => {
    const out: TimelineNodeItem[] = [];
    const query = search.trim().replace(/^#/, "").toLocaleLowerCase("pt-BR");
    for (const ev of events) {
      if (branch !== null && branch !== (ev.branch || "")) continue;
      if (
        query &&
        ![ev.title, ev.summary, ev.tags, ev.chapter, ev.branch]
          .join(" ")
          .toLocaleLowerCase("pt-BR")
          .includes(query)
      )
        continue;
      if (
        link &&
        !ev.linkedNpcIds?.some((id) => "npc:" + id === link) &&
        !ev.linkedLocationIds?.some((id) => "loc:" + id === link)
      )
        continue;
      const era = ev.era?.trim() || "Era Atual";
      if (eraFilter !== "all" && era !== eraFilter) continue;
      if (typeFilter !== "all" && typeFilter !== ev.eventType) continue;
      const end =
        typeof ev.endOrderIndex === "number" && ev.endOrderIndex >= ev.orderIndex
          ? ev.endOrderIndex
          : ev.orderIndex;
      out.push({
        id: `event:${ev.id}`,
        kind: "event",
        title: ev.title,
        era,
        startIndex: ev.orderIndex,
        endIndex: end,
        isVisible: ev.isVisible,
        event: ev,
      });
    }
    for (const s of sessions) {
      if (
        (branch !== null && branch !== "") ||
        (link && !s.linkedNpcIds?.some((id) => "npc:" + id === link)) ||
        (query && ![s.title, s.summary].join(" ").toLocaleLowerCase("pt-BR").includes(query))
      )
        continue;
      const era = s.era?.trim() || "Sessões da Mesa";
      if (eraFilter !== "all" && era !== eraFilter) continue;
      if (typeFilter !== "all" && typeFilter !== "session") continue;
      const idx = s.sessionNumber * 10;
      out.push({
        id: `session:${s.id}`,
        kind: "session",
        title: `#${s.sessionNumber} · ${s.title}`,
        era,
        startIndex: idx,
        endIndex: idx,
        isVisible: s.isPublished,
        session: s,
      });
    }
    return out;
  }, [events, sessions, eraFilter, typeFilter, search, link, branch]);

  const datedItems = useMemo(
    () =>
      ordered.flatMap((item) => {
        const date = eventDate(worldCalendar, item.kind === "event" ? item.event : item.session);
        if (!date) return [];
        const start =
          getAbsoluteDay(worldCalendar, date) +
          (hourly && item.kind === "event" ? Math.min(hours - 1, item.event.hour ?? 0) / hours : 0);
        return [
          {
            ...item,
            startIndex: start,
            endIndex: start + (item.kind === "event" ? (item.event.durationDays ?? 0) : 0),
          },
        ];
      }),
    [ordered, worldCalendar, hourly, hours],
  );
  const ruler = useMemo(
    () =>
      scale === "auto"
        ? dateRuler(worldCalendar, datedItems)
        : timeWindow(worldCalendar, center ?? todayIndex, scale),
    [worldCalendar, datedItems, center, scale, todayIndex],
  );
  const items = dated
    ? datedItems
        .filter(
          (item) =>
            (scale === "auto" ? item.startIndex <= ruler.maxIndex : item.startIndex < ruler.maxIndex) &&
            item.endIndex >= ruler.minIndex,
        )
        .map((item) => ({
          ...item,
          startIndex: Math.max(ruler.minIndex, item.startIndex),
          endIndex: Math.min(ruler.maxIndex, item.endIndex),
        }))
    : ordered;
  const pxPerUnit = 8 * zoom;
  const axisPixels = Math.round(930 * zoom);
  const { minIndex, maxIndex } = dated ? ruler : packTimelineTracks(items, 23);
  const span = Math.max(1, maxIndex - minIndex);
  const axisWidth = dated ? axisPixels : Math.max(axisPixels, Math.round(span * pxPerUnit));
  const clusters = new Map<string, number>();
  const hidden = new Set<string>();
  if (!expanded && !multiple && laneMode === "all" && !connections) {
    const points = items
      .filter((i) => i.endIndex === i.startIndex)
      .sort((a, b) => a.startIndex - b.startIndex);
    for (let i = 0; i < points.length;) {
      let j = i + 1;
      while (j < points.length && ((points[j].startIndex - points[i].startIndex) * axisWidth) / span < 44)
        j++;
      if (j - i >= 3 && !points.slice(i, j).some((point) => point.id === selectedId)) {
        clusters.set(points[i].id, j - i);
        for (let k = i + 1; k < j; k++) hidden.add(points[k].id);
      }
      i = j;
    }
  }
  const { packed, laneCount, labels, paths } = timelineLanes<TimelineNodeItem>(
    items.filter((i) => !hidden.has(i.id)),
    laneMode,
    (184 * span) / axisWidth,
    npcs,
    factions,
    connections,
  );
  const firstMarker = new Map<string, number>();
  packed.forEach(({ item }, index) => {
    if (!firstMarker.has(item.id)) firstMarker.set(item.id, index);
  });
  if (connections)
    for (const [id, to] of firstMarker) {
      const item = packed[to].item;
      if (item.kind !== "event" || !item.event.causeId) continue;
      const from = firstMarker.get("event:" + item.event.causeId);
      if (from == null || id === packed[from].item.id) continue;
      const existing = paths.find((p) => p.from === from && p.to === to);
      if (existing) existing.label = "Causa → consequência";
      else paths.push({ from, to, label: "Causa → consequência" });
    }
  const exporting = items.filter(
    (item) => (!multiple || checked.includes(item.id)) && !(item.kind === "event" && item.event.recipientUid),
  );
  function projectedRows() {
    return [...exporting]
      .sort((a, b) => a.startIndex - b.startIndex)
      .flatMap((item) => {
        if (!isStoryteller && !item.isVisible) return [];
        const source = item.kind === "event" ? item.event : item.session;
        const date = eventDate(worldCalendar, source);
        return [
          {
            tipo: item.kind === "session" ? "Sessão" : TYPE_LABELS[item.event.eventType],
            titulo: item.title,
            era: item.era,
            resumo: source.summary,
            data: date ? formatWorldDate(worldCalendar, date) : source.inGameDate,
            ordem: item.kind === "event" ? item.event.orderIndex : item.session.sessionNumber,
            ...(item.kind === "event" && {
              fim: item.event.endOrderIndex,
              diasAdicionais: item.event.durationDays,
              repeticao: item.event.repeat,
              etiquetas: item.event.tags,
            }),
            visivel: item.isVisible,
          },
        ];
      });
  }
  async function download(format: "json" | "png" | "pdf") {
    setFileError("");
    setRendering(true);
    try {
      const rows = projectedRows();
      if (format === "json")
        downloadFile(
          new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" }),
          "cronologia.json",
        );
      else await exportTimeline(rows, format, worldCalendar.name);
      closeDockPanel();
    } catch (err) {
      setFileError(
        err instanceof Error && err.message.startsWith("Selecione")
          ? err.message
          : "Não foi possível exportar. Tente selecionar menos marcos.",
      );
    } finally {
      setRendering(false);
    }
  }
  const selectedItem = items.find((item) => item.id === selectedId);
  const event = selectedItem?.kind === "event" ? selectedItem.event : null;
  const selectedDate =
    selectedItem &&
    eventDate(worldCalendar, selectedItem.kind === "event" ? selectedItem.event : selectedItem.session);
  const banner = worldCalendar.banners?.find((b) => b.id === event?.bannerId);

  useEffect(() => {
    if (!focusEvent) return;
    stopSelecting();
    setLaneMode("all");
    setSearch("");
    setLink("");
    setDated(false);
    setBranch(null);
    setScale("auto");
    setEraFilter("all");
    setTypeFilter("all");
    setPlacement(null);
    setSelectedId(`${focusEvent.session ? "session" : "event"}:${focusEvent.id}`);
  }, [focusEvent]);

  useEffect(() => {
    if (
      visible &&
      focusEvent &&
      selectedId === `${focusEvent.session ? "session" : "event"}:${focusEvent.id}`
    ) {
      const marker = selectedMarkerRef.current;
      marker?.focus();
      if (marker && scrollerRef.current) {
        setAnchor(
          marker.getBoundingClientRect().left +
            marker.offsetWidth / 2 -
            scrollerRef.current.getBoundingClientRect().left,
        );
      }
    }
  }, [focusEvent, selectedId, visible]);

  const laneHeight = 54;
  const trackHeight = Math.max(128, Math.ceil(laneCount * laneHeight) + 24);
  const point = (index: number) => ({
    x: (1000 * (packed[index].item.startIndex - minIndex)) / span,
    y: trackHeight - packed[index].lane * laneHeight - 40,
  });
  const position = (index: number) => `${((index - minIndex) / span) * 100}%`;
  const tickStep = Math.max(1, Math.ceil(span / 5));
  const rulerTicks = dated
    ? ruler.ticks
    : Array.from({ length: Math.floor(span / tickStep) + 1 }, (_, i) => minIndex + i * tickStep);

  function rulerPoint(ratio: number) {
    const value = minIndex + Math.max(0, Math.min(1, ratio)) * span;
    const index = dated && scale !== "auto" ? Math.floor(value) : Math.round(value);
    return {
      position: dated ? ruler.snap(index) : Math.max(0, Math.min(MAX_EVENT_ORDER, index)),
      hour: hourly ? Math.min(hours - 1, Math.floor(ratio * hours)) : 0,
    };
  }

  function openRulerMenu(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const keyboard = e.detail === 0 && e.clientX === 0;
    const ratio = keyboard ? 0 : Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const point = rulerPoint(ratio);
    setHour(point.hour);
    setSelectedId(null);
    setAnchor(keyboard ? 160 : e.clientX - scrollerRef.current!.getBoundingClientRect().left);
    setPlacement(point.position);
  }

  function addAt(kind: "event" | "period" | "comment") {
    if (placement === null) return;
    const date = dated ? dateFromDay(worldCalendar, placement) : undefined;
    const age =
      date &&
      worldCalendar.eras.filter((e) => e.startYear <= date.year).sort((a, b) => b.startYear - a.startYear)[0];
    const period = kind === "period";
    onCreateEvent({
      era: eraFilter === "all" ? age?.name : eraFilter,
      comment: kind === "comment",
      hour,
      branch: branch ?? undefined,
      ...(date
        ? { date, durationDays: period ? 1 : 0 }
        : {
            start: placement,
            end: period ? Math.min(MAX_EVENT_ORDER, placement + tickStep) : undefined,
          }),
    });
    setPlacement(null);
  }

  const filterEra = (era: string) => {
    setEraFilter(era);
    setSelectedId(null);
    setPlacement(null);
    if (scrollerRef.current) scrollerRef.current.scrollLeft = 0;
  };

  const npcMap = useMemo(() => new Map(npcs.map((n) => [n.id, n])), [npcs]);
  const birth =
    link.startsWith("npc:") &&
    ordered.find((item) => item.kind === "event" && item.event.significance === "birth");
  const birthday = birth && birth.kind === "event" && eventDate(worldCalendar, birth.event);
  const age = birthday ? ageAt(birthday, todayOf(worldCalendar)) : null;
  const branches = [...new Set(events.flatMap((e) => (e.branch ? [e.branch] : [])))];
  const factionMap = useMemo(() => new Map(factions.map((f) => [f.id, f])), [factions]);
  const locationMap = useMemo(() => new Map(locations.map((l) => [l.id, l])), [locations]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (interactionMode !== "pan" || e.pointerType !== "mouse" || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button, a")) return;
    if (!scrollerRef.current) return;
    setDragging(true);
    dragOrigin.current = {
      x: e.clientX,
      scrollLeft: scrollerRef.current.scrollLeft,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragOrigin.current || !scrollerRef.current) return;
    const dx = e.clientX - dragOrigin.current.x;
    scrollerRef.current.scrollLeft = dragOrigin.current.scrollLeft - dx;
  };

  const stopDragging = () => {
    setDragging(false);
    dragOrigin.current = null;
  };

  return (
    <div
      className="vvd-timeline-stage"
      data-tone={tone}
      data-texture={texture}
      style={{ "--chrono-intensity": intensity + "%" } as CSSProperties}
      onKeyDown={(e) => {
        const target = e.target as HTMLElement;
        if (e.key === "Escape" && dockPanel && target.closest(".vvd-timeline-dock")) {
          e.stopPropagation();
          closeDockPanel();
          return;
        }
        if ((e.target as HTMLElement).closest("input,select,textarea,[contenteditable=true],[role=dialog]"))
          return;
        const mod = e.metaKey || e.ctrlKey;
        if (mod && isStoryteller && (e.key.toLowerCase() === "z" || e.key.toLowerCase() === "y")) {
          e.preventDefault();
          if (!edits.busy) void (e.shiftKey || e.key.toLowerCase() === "y" ? edits.redo : edits.undo)?.();
          return;
        }
        if (mod || e.altKey) return;
        if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(2.75, z + 0.25));
        if (e.key === "-") setZoom((z) => Math.max(0.5, z - 0.25));
        if (e.key === "0") setZoom(1);
        if (e.key === "Escape" && multiple) {
          e.stopPropagation();
          stopSelecting();
          return;
        }
        if (e.key !== "Escape" || (!selectedItem && placement === null)) return;
        e.stopPropagation();
        (selectedMarkerRef.current ?? axisRef.current)?.focus();
        setSelectedId(null);
        setPlacement(null);
      }}
    >
      {visible && show && (
        <TimelinePresentation
          rows={projectedRows().filter((row) => row.visivel)}
          close={() => setShow(false)}
        />
      )}
      {historyOpen && isStoryteller && (
        <TimelineHistory campaignId={campaignId} events={events} close={() => setHistoryOpen(false)} />
      )}
      {effectError && <p role="alert">Confira os agendamentos. Uma ação não pôde ser sincronizada.</p>}
      {link.startsWith("npc:") && (
        <div className="chrono-range">
          {npcMap.get(link.slice(4))?.name} · {ordered.length} registros{" "}
          {age !== null && (age < 0 ? "· Ainda não nasceu" : "· " + age + " anos")}
        </div>
      )}
      <MiniMap
        scroller={scrollerRef}
        width={axisWidth}
        visible={visible}
        positions={items.map((i) => position(i.startIndex))}
      />
      <div
        className="vvd-timeline-grid"
        data-lanes={laneMode}
        data-texture={texture}
        onClick={(e) => {
          if ((e.target as Element).closest("button, .vvd-timeline-detail, a")) return;
          setPlacement(null);
          setSelectedId(null);
        }}
      >
        <div
          ref={scrollerRef}
          tabIndex={0}
          role="region"
          aria-label="Régua de sequência da campanha"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDragging}
          onPointerCancel={stopDragging}
          onPointerLeave={stopDragging}
          className={cn(
            "chronicle-scroll vvd-timeline-scroll overflow-x-auto select-none",
            interactionMode === "pan" ? (dragging ? "cursor-grabbing" : "cursor-grab") : "cursor-default",
          )}
        >
          <div className="vvd-timeline-track" style={{ minWidth: axisWidth + 184 }}>
            <div className="relative" style={{ height: trackHeight }}>
              {labels.map((label) => (
                <div
                  key={label.group}
                  className="chrono-band"
                  style={{ bottom: label.lane * laneHeight + 8 }}
                >
                  <span>{label.label}</span>
                </div>
              ))}
              {paths.length > 0 && (
                <svg
                  className="chrono-links"
                  aria-hidden
                  viewBox={`0 0 1000 ${trackHeight}`}
                  preserveAspectRatio="none"
                >
                  {paths.map(({ from, to, label }) => {
                    const destination = packed[to].item;
                    const color =
                      destination.kind === "event"
                        ? Object.keys(TYPE_LABELS).indexOf(destination.event.eventType) + 1
                        : 1;
                    const a = point(from),
                      b = point(to);
                    const bend = Math.min(a.y, b.y) - Math.min(85, 36 + Math.abs(b.x - a.x) / 12);
                    const equal = Math.abs(a.x - b.x) < 3;
                    return (
                      <path
                        key={from + "-" + to}
                        stroke={"var(--vvd-era-" + color + ")"}
                        strokeDasharray={label.includes("→") ? "none" : undefined}
                        vectorEffect="non-scaling-stroke"
                        data-active={
                          packed[from].item.id === selectedId ||
                          packed[to].item.id === selectedId ||
                          undefined
                        }
                        d={
                          equal
                            ? `M${a.x} ${a.y} C${a.x + 145} ${a.y} ${b.x + 145} ${b.y} ${b.x} ${b.y}`
                            : `M${a.x} ${a.y} C${a.x} ${bend} ${b.x} ${bend} ${b.x} ${b.y}`
                        }
                      >
                        <title>{label}</title>
                      </path>
                    );
                  })}
                </svg>
              )}
              {items.length === 0 ? (
                <p className="vvd-timeline-empty text-sm text-[var(--text-secondary)]">
                  {events.length || sessions.length
                    ? dated
                      ? "Nenhum evento datado neste intervalo."
                      : "Nenhum marco com esses filtros."
                    : "A linha do tempo ainda não tem marcos."}
                </p>
              ) : null}
              {packed.map(({ item, lane, group }, index) => {
                const count = clusters.get(item.id);
                const draggable =
                  (!multiple || checked.includes(item.id)) &&
                  !hourly &&
                  !count &&
                  isStoryteller &&
                  item.kind === "event" &&
                  interactionMode === "select";
                const selected = multiple ? checked.includes(item.id) : selectedId === item.id;
                const custom = item.kind === "event" ? item.event.markerIcon : undefined;
                const Icon =
                  item.kind === "session"
                    ? Calendar
                    : ((custom && custom !== "auto"
                        ? markerIcons[custom]
                        : TYPE_ICONS[item.event.eventType]) ?? Sparkles);
                const thumb =
                  item.kind === "event" &&
                  (item.event.coverUrl || npcMap.get(item.event.linkedNpcIds?.[0] ?? "")?.avatarUrl);
                const bottom = lane * laneHeight + 18;
                const flag =
                  item.kind === "event" && worldCalendar.banners?.find((b) => b.id === item.event.bannerId);
                const duration = item.endIndex - item.startIndex;

                return (
                  <div
                    key={group + ":" + item.id}
                    className="vvd-timeline-marker"
                    data-event={item.kind === "event" ? item.event.id : undefined}
                    data-selected={selected || undefined}
                    style={{
                      left: position(item.startIndex),
                      width: position(minIndex + duration),
                      height: bottom,
                    }}
                  >
                    {duration > 0 ? <span aria-hidden className="vvd-timeline-duration" /> : null}
                    <button
                      {...(item.kind === "event" && !count ? markerProps(item.event) : {})}
                      ref={selected && firstMarker.get(item.id) === index ? selectedMarkerRef : undefined}
                      type="button"
                      data-event={item.kind === "event" ? item.event.id : undefined}
                      data-selected={selected || undefined}
                      data-draggable={draggable || undefined}
                      onPointerDown={(e) => {
                        edits.moved.current = false;
                        if (draggable && item.kind === "event")
                          edits.start(
                            e,
                            item.event,
                            false,
                            span,
                            dated ? ruler.snap : undefined,
                            multiple
                              ? items.flatMap((row) =>
                                  row.id !== item.id && checked.includes(row.id) && row.kind === "event"
                                    ? [row.event]
                                    : [],
                                )
                              : [],
                          );
                      }}
                      aria-pressed={selected}
                      onClick={(e) => {
                        if (e.detail && edits.moved.current) return;
                        if (count) {
                          setExpanded(true);
                          return;
                        }
                        if (multiple || e.shiftKey || e.metaKey || e.ctrlKey) {
                          setInteractionMode("select");
                          setMultiple(true);
                          setSelectedId(null);
                          setPlacement(null);
                          setChecked((list) =>
                            list.includes(item.id) ? list.filter((id) => id !== item.id) : [...list, item.id],
                          );
                          return;
                        }
                        setAnchor(
                          e.currentTarget.getBoundingClientRect().left +
                            e.currentTarget.offsetWidth / 2 -
                            scrollerRef.current!.getBoundingClientRect().left,
                        );
                        setPlacement(null);
                        setSelectedId(selected ? null : item.id);
                      }}
                      title={count ? "Expandir marcos" : item.title}
                      className={cn(
                        "vvd-event-pill absolute flex min-h-11 items-center gap-2 px-2.5 py-1.5 text-left",
                        !item.isVisible && "border-dashed",
                      )}
                    >
                      {count ? (
                        <>
                          <Layers size={16} />
                          {count} marcos
                        </>
                      ) : (
                        <>
                          {flag && <Banner banner={flag} />}
                          {thumb ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              className="chrono-thumb"
                              src={thumb}
                              loading="lazy"
                              alt=""
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                          )}
                          <span className="min-w-0 flex-1 truncate text-xs font-semibold">{item.title}</span>
                          {!item.isVisible ? <Lock className="h-3 w-3 shrink-0" aria-label="Oculto" /> : null}
                        </>
                      )}
                    </button>
                    {draggable && !multiple && duration > 0 && item.kind === "event" && (
                      <button
                        type="button"
                        className="chrono-resize"
                        aria-label={"Ajustar fim de " + item.title}
                        onPointerDown={(e) =>
                          edits.start(e, item.event, true, span, dated ? ruler.snap : undefined)
                        }
                        onClick={(e) => {
                          if (!e.detail || !edits.moved.current) onEditEvent(item.event);
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div
              className="vvd-timeline-ruler font-mono-num"
              style={{ "--timeline-tick-gap": position(minIndex + tickStep / 5) } as CSSProperties}
            >
              {isStoryteller ? (
                <button
                  ref={axisRef}
                  type="button"
                  className="vvd-timeline-axis-target"
                  aria-label="Adicionar à régua"
                  aria-expanded={placement !== null}
                  onContextMenu={openRulerMenu}
                  onClick={openRulerMenu}
                  onPointerMove={(event) => {
                    const left = event.clientX - event.currentTarget.getBoundingClientRect().left;
                    const point = rulerPoint(left / event.currentTarget.offsetWidth);
                    event.currentTarget.dataset.hint = hourly
                      ? point.hour + "h"
                      : dated
                        ? formatWorldDate(worldCalendar, dateFromDay(worldCalendar, point.position))
                        : "#" + point.position;
                    event.currentTarget.style.setProperty("--axis-pointer", `${left}px`);
                  }}
                >
                  <Plus className="vvd-timeline-axis-cursor" aria-hidden />
                </button>
              ) : null}
              {rulerTicks.map((tick) => (
                <span
                  key={tick}
                  className="vvd-timeline-ruler-tick"
                  style={{ left: position(tick) }}
                  aria-hidden
                >
                  {dated ? ruler.label(tick) : "#" + tick}
                </span>
              ))}
              {placement !== null ? (
                <span
                  className="vvd-timeline-placement"
                  style={{ left: position(placement + (hourly ? hour / hours : 0)) }}
                  aria-hidden
                />
              ) : null}
            </div>
          </div>
        </div>
        <div className="vvd-timeline-zoom-rail" role="group" aria-label="Zoom da linha do tempo">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.75, Number((z + 0.25).toFixed(2))))}
            disabled={zoom >= 2.75}
            aria-label="Ampliar zoom da linha do tempo"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-primary)] hover:border-[var(--vvd-accent)] disabled:opacity-45"
          >
            <Plus className="h-4 w-4" />
          </button>
          <span className="font-mono-num min-w-[44px] text-center text-xs text-[var(--text-secondary)]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
            disabled={zoom <= 0.5}
            aria-label="Reduzir zoom da linha do tempo"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-primary)] hover:border-[var(--vvd-accent)] disabled:opacity-45"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              if (!keepSelectedInView() && scrollerRef.current) scrollerRef.current.scrollLeft = 0;
            }}
            title="Resetar enquadramento"
            aria-label="Resetar enquadramento"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-secondary)] hover:border-[var(--vvd-accent)] disabled:opacity-45"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
        {placement !== null && isStoryteller ? (
          <div
            style={{ "--anchor": anchor + "px" } as CSSProperties}
            className="vvd-popover-card vvd-timeline-detail chrono-menu p-3"
            role="group"
            aria-label={`Adicionar na posição ${placement}`}
          >
            <span className="font-mono-num px-2 text-xs text-[var(--text-secondary)]">
              {dated
                ? formatWorldDate(worldCalendar, dateFromDay(worldCalendar, placement)) +
                  (hourly ? " · " + hour + "h" : "")
                : "#" + placement}
            </span>
            <button
              type="button"
              className="btn-ghost-glass inline-flex min-h-11 items-center gap-2 px-3 text-xs"
              onClick={() => addAt("event")}
            >
              <Plus className="h-4 w-4" aria-hidden /> Adicionar evento
            </button>
            <button
              type="button"
              disabled={!dated && placement >= MAX_EVENT_ORDER}
              className="btn-ghost-glass inline-flex min-h-11 items-center gap-2 px-3 text-xs disabled:opacity-50"
              onClick={() => addAt("period")}
            >
              <CalendarRange className="h-4 w-4" aria-hidden /> Adicionar período
            </button>
            <button
              type="button"
              className="btn-ghost-glass inline-flex min-h-11 items-center gap-2 px-3 text-xs"
              onClick={() => addAt("comment")}
            >
              <MessageCircle className="h-4 w-4" aria-hidden /> Comentar aqui
            </button>
            <button
              type="button"
              className="btn-ghost-glass inline-grid size-11 place-items-center"
              aria-label="Fechar opções da régua"
              onClick={() => {
                setPlacement(null);
                axisRef.current?.focus();
              }}
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
        ) : null}

        {/* Selected Event / Session Preview Card */}
        {selectedItem ? (
          <article
            style={{ "--anchor": anchor + "px" } as CSSProperties}
            key={selectedItem.id}
            className="vvd-popover-card vvd-timeline-detail chrono-preview"
          >
            <div className="chrono-preview-head">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  <span>{selectedItem.era}</span>
                  <span>·</span>
                  <span>
                    {selectedItem.kind === "session" ? "Sessão" : TYPE_LABELS[selectedItem.event.eventType]}
                  </span>
                  {!selectedItem.isVisible ? (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-950/60 px-1.5 py-0.5 text-amber-200">
                      <Lock className="h-3 w-3" /> {event?.recipientUid ? "Individual" : "Só Mestre"}
                    </span>
                  ) : null}
                </div>
                <h4 title={selectedItem.title} className="chrono-preview-title font-display">
                  {selectedItem.title}
                </h4>
                <p className="text-xs text-[var(--text-secondary)]">
                  {selectedItem.kind === "session"
                    ? selectedItem.session.inGameDate || selectedItem.session.realDate || "Sem data"
                    : selectedItem.event.inGameDate ||
                      (selectedDate
                        ? formatWorldDate(worldCalendar, selectedDate)
                        : `Marco #${selectedItem.startIndex}`)}
                </p>
                {selectedItem.endIndex > selectedItem.startIndex ? (
                  <p className="font-mono-num text-xs text-[var(--text-secondary)]">
                    {dated
                      ? "Até " +
                        formatWorldDate(worldCalendar, dateFromDay(worldCalendar, selectedItem.endIndex))
                      : "#" + selectedItem.startIndex + " a #" + selectedItem.endIndex}
                  </p>
                ) : null}
              </div>

              {selectedDate && (
                <button
                  type="button"
                  title="Ver no calendário"
                  aria-label="Ver no calendário"
                  onClick={() => onViewDate(selectedDate)}
                  className="btn-ghost-glass inline-grid size-11 shrink-0 place-items-center"
                >
                  <Calendar className="size-4" aria-hidden />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  selectedMarkerRef.current?.focus();
                  setSelectedId(null);
                }}
                aria-label="Fechar prévia do marco"
                className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] text-[var(--text-muted)] hover:border-[var(--vvd-accent)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div
              className="chrono-preview-body chronicle-scroll"
              tabIndex={0}
              role="region"
              aria-label="Detalhes do marco"
            >
              <div className="min-w-0 space-y-2.5">
                {banner && <Banner banner={banner} />}

                {selectedItem.kind === "event" && selectedItem.event.coverUrl ? (
                  <div className="h-40 w-full shrink-0 overflow-hidden rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] sm:h-32">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedItem.event.coverUrl}
                      alt={selectedItem.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}

                <p className="rpg-prose max-w-prose whitespace-pre-wrap text-sm text-[var(--text-secondary)]">
                  {event?.summary?.startsWith(`/c/${campaignId}/map?pin=`) ? (
                    <Link href={event.summary.split(/\s/)[0]} className="timeline-chip">
                      <MapPin size={14} /> Abrir no mapa
                    </Link>
                  ) : null}
                  {selectedItem.kind === "session"
                    ? selectedItem.session.summary || "Sem resumo registrado."
                    : event?.summary?.startsWith(`/c/${campaignId}/map?pin=`)
                      ? event.summary.replace(/^\S+/, "")
                      : selectedItem.event.summary || "Sem descrição registrada."}
                </p>

                {event && (
                  <EventNotes
                    member={member}
                    key={event.id}
                    event={event}
                    campaignId={campaignId}
                    editable={isStoryteller}
                    onEdit={(title, summary) =>
                      edits.save({
                        id: event.id,
                        before: { title: event.title, summary: event.summary },
                        after: { title, summary },
                      })
                    }
                  />
                )}
                {event && (
                  <div className="story-context">
                    {[
                      event.branch,
                      event.chapter,
                      event.significance === "holiday" ? "Feriado" : null,
                      event.hour != null && selectedDate ? event.hour + "h" : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                    {items.map((other) =>
                      other.kind === "event" &&
                      (other.event.id === event.causeId || other.event.causeId === event.id) ? (
                        <button type="button" key={other.id} onClick={() => setSelectedId(other.id)}>
                          {other.event.id === event.causeId ? "Causa" : "Consequência"} · {other.title}
                        </button>
                      ) : null,
                    )}
                  </div>
                )}
                {isStoryteller && event && (
                  <EffectControl
                    key={"effect:" + event.id}
                    campaignId={campaignId}
                    event={event}
                    calendar={worldCalendar}
                    plan={plans[event.id]}
                    targets={{ npcs, locations, factions }}
                  />
                )}
                {selectedItem.kind === "session" && selectedItem.session.isPublished && (
                  <SessionRecord
                    key={selectedItem.session.id}
                    campaignId={campaignId}
                    id={selectedItem.session.id}
                  />
                )}
                {/* Linked Wiki Chips */}
                {selectedItem.kind === "event" ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(selectedItem.event.linkedNpcIds ?? []).map((id) => {
                      const npc = npcMap.get(id);
                      if (!npc) return null;
                      return (
                        <Link
                          key={`npc-${id}`}
                          href={`/c/${campaignId}/npcs?selected=${encodeURIComponent(id)}`}
                          className="timeline-chip"
                        >
                          <Users className="h-3 w-3 text-[var(--vvd-accent)]" />
                          {npc.name}
                        </Link>
                      );
                    })}
                    {(selectedItem.event.linkedFactionIds ?? []).map((id) => {
                      const f = factionMap.get(id);
                      if (!f) return null;
                      return (
                        <Link
                          key={`fac-${id}`}
                          href={`/c/${campaignId}/factions?selected=${encodeURIComponent(id)}`}
                          className="timeline-chip"
                        >
                          <Building2 className="h-3 w-3 text-[var(--vvd-accent)]" />
                          {f.name}
                        </Link>
                      );
                    })}
                    {(selectedItem.event.linkedLocationIds ?? []).map((id) => {
                      const loc = locationMap.get(id);
                      if (!loc) return null;
                      return (
                        <Link
                          key={`loc-${id}`}
                          href={`/c/${campaignId}/locations?selected=${encodeURIComponent(id)}`}
                          className="timeline-chip"
                        >
                          <MapPin className="h-3 w-3 text-[var(--vvd-accent)]" />
                          {loc.name}
                        </Link>
                      );
                    })}
                  </div>
                ) : null}

                {/* Storyteller Actions */}
                {isStoryteller ? (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {selectedItem.kind === "event" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onEditEvent(selectedItem.event)}
                          className="btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3 text-xs font-medium"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Editar
                        </button>
                        <button
                          type="button"
                          hidden={!!selectedItem.event.recipientUid}
                          onClick={() => onToggleEventVisibility(selectedItem.event)}
                          className="btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3 text-xs font-medium"
                        >
                          {selectedItem.event.isVisible ? (
                            <>
                              <EyeOff className="h-3.5 w-3.5" /> Ocultar
                            </>
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5" /> Revelar
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteEvent(selectedItem.event)}
                          className="btn-danger inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3 text-xs font-medium"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Excluir
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onEditSession(selectedItem.session)}
                        className="btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3 text-xs font-medium"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Editar Sessão
                      </button>
                    )}
                  </div>
                ) : null}
              </div>
            </div>
          </article>
        ) : null}
      </div>
      {/* Floating Bottom Spatial Dock */}
      <div className="vvd-timeline-dock" role="group" aria-label="Ferramentas da linha do tempo">
        {dockPanel === "tools" && (
          <div
            ref={dockPanelRef}
            className="chrono-extra-tools"
            role="group"
            aria-label="Mais ferramentas da régua"
          >
            <button
              type="button"
              title="Apresentar aos jogadores"
              aria-label="Apresentar aos jogadores"
              disabled={!exporting.some((item) => item.isVisible)}
              onClick={() => {
                closeDockPanel();
                setShow(true);
              }}
            >
              <Presentation size={16} /> Apresentar
            </button>
            <button
              type="button"
              title="Exportar cronologia"
              aria-label="Exportar cronologia"
              disabled={!exporting.length}
              onClick={(e) => {
                focusDockPanel.current = e.detail === 0;
                setFileError("");
                setDockPanel("export");
              }}
            >
              <Download size={16} /> Exportar
            </button>
            {isStoryteller && (
              <button
                type="button"
                title="Histórico"
                onClick={() => {
                  closeDockPanel();
                  setHistoryOpen(true);
                }}
              >
                <History size={16} /> Histórico
              </button>
            )}
            {isStoryteller && (
              <>
                <button
                  type="button"
                  title="Desfazer na régua"
                  disabled={!edits.undo || edits.busy}
                  onClick={edits.undo}
                >
                  <Undo2 size={16} /> Desfazer
                </button>
                <button
                  type="button"
                  title="Refazer na régua"
                  disabled={!edits.redo || edits.busy}
                  onClick={edits.redo}
                >
                  <Redo2 size={16} /> Refazer
                </button>
              </>
            )}
          </div>
        )}
        {organizing && (
          <div ref={dockPanelRef} className="chrono-toolbar" role="group" aria-label="Organizar a régua">
            <div className="chrono-controls">
              <select
                aria-label="Escala da régua"
                className="input-dark min-h-11 text-xs"
                value={dated ? "date" : "order"}
                onChange={(e) => {
                  setDated(e.target.value === "date");
                  filterEra(eraFilter);
                }}
              >
                <option value="date">Datas do mundo</option>
                <option value="order">Ordem narrativa</option>
              </select>
              {dated && (
                <RulerNavigator
                  calendar={worldCalendar}
                  center={center ?? todayIndex}
                  scale={scale}
                  change={(s) => {
                    setScale(s);
                    filterEra(eraFilter);
                  }}
                  move={(day) => {
                    setCenter(day);
                    filterEra(eraFilter);
                  }}
                />
              )}
              {branches.length > 0 && (
                <select
                  aria-label="Realidade"
                  className="input-dark min-h-11 text-xs"
                  value={branch === null ? "all" : "branch:" + branch}
                  onChange={(e) => {
                    setBranch(e.target.value === "all" ? null : e.target.value.slice(7));
                    filterEra(eraFilter);
                  }}
                >
                  <option value="all">Todas as realidades</option>
                  <option value="branch:">Principal</option>
                  {branches.map((b) => (
                    <option key={b} value={"branch:" + b}>
                      {b}
                    </option>
                  ))}
                </select>
              )}
              <select
                aria-label="Faixas paralelas"
                className="input-dark min-h-11 text-xs"
                value={laneMode}
                onChange={(e) => {
                  setLaneMode(e.target.value as LaneMode);
                  filterEra(eraFilter);
                }}
              >
                <option value="all">Faixa única</option>
                <option value="chapter">Por capítulo</option>
                <option value="npc">Por personagem</option>
                <option value="faction">Por facção</option>
              </select>
              <button
                type="button"
                className="chrono-tool"
                title="Conectar marcos com personagens ou facções em comum"
                aria-pressed={connections}
                onClick={() => setConnections(!connections)}
              >
                <Waypoints size={16} /> Conexões
              </button>
              {eraSpans.length > 0 && (
                <select
                  aria-label="Filtrar por era"
                  className="input-dark min-h-11 text-xs"
                  value={eraFilter}
                  onChange={(e) => filterEra(e.target.value)}
                >
                  <option value="all">Todas as eras</option>
                  {eraSpans.map(({ era }) => (
                    <option key={era} value={era}>
                      {era}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        )}
        {dockPanel === "export" && (
          <div ref={dockPanelRef} role="group" aria-label="Formatos de exportação" className="chrono-formats">
            <span>
              {exporting.length} {exporting.length === 1 ? "registro" : "registros"} ·{" "}
              {isStoryteller && exporting.some((i) => !i.isVisible)
                ? "inclui conteúdo do Mestre"
                : "conteúdo visível"}
            </span>
            {(["json", "png", "pdf"] as const).map((f) => (
              <button
                type="button"
                className="chrono-tool"
                key={f}
                title={"Exportar " + f.toUpperCase()}
                disabled={rendering || !exporting.length}
                onClick={() => void download(f)}
              >
                {f.toUpperCase()}
              </button>
            ))}
            <small>PDF e PNG resumidos · JSON com descrições completas</small>
            {fileError && <span role="alert">{fileError}</span>}
          </div>
        )}
        {edits.error && (
          <p role="alert" className="w-full text-xs">
            {edits.error}
          </p>
        )}
        {filterOpen ? (
          <div
            ref={dockPanelRef}
            className="chrono-filter flex w-full flex-wrap items-center justify-center gap-1 border-b border-[var(--vvd-border-subtle)] pb-2"
          >
            <input
              type="search"
              className="input-dark min-h-11 max-w-full text-xs"
              aria-label="Buscar marcos"
              placeholder="Título, resumo ou #etiqueta"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                filterEra(eraFilter);
              }}
            />
            <select
              className="input-dark min-h-11 max-w-full text-xs"
              aria-label="Personagem ou local"
              value={link}
              onChange={(e) => {
                setLink(e.target.value);
                filterEra(eraFilter);
              }}
            >
              <option value="">Personagens e locais</option>
              <optgroup label="Personagens">
                {npcs.map((n) => (
                  <option key={n.id} value={"npc:" + n.id}>
                    {n.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Locais">
                {locations.map((l) => (
                  <option key={l.id} value={"loc:" + l.id}>
                    {l.name}
                  </option>
                ))}
              </optgroup>
            </select>
            <select
              className="input-dark min-h-11 text-xs"
              aria-label="Fundo"
              value={tone}
              onChange={(e) => appearance({ tone: e.target.value })}
            >
              <option value="theme">Fundo do tema</option>
              <option value="soft">Suave</option>
              <option value="deep">Escuro</option>
            </select>
            <select
              className="input-dark min-h-11 text-xs"
              aria-label="Textura"
              value={texture}
              onChange={(e) => appearance({ texture: e.target.value })}
            >
              <option value="dots">Pontos</option>
              <option value="grid">Grade</option>
              <option value="none">Liso</option>
            </select>
            {texture !== "none" && (
              <label className="flex min-h-11 items-center gap-2 text-xs">
                Intensidade
                <input
                  type="range"
                  min="0"
                  max="60"
                  value={intensity}
                  onChange={(e) => appearance({ intensity: +e.target.value })}
                />
              </label>
            )}
            <div className="basis-full" />
            {(
              [
                { id: "all", label: "Todos" },
                { id: "session", label: "Sessões" },
                { id: "milestone", label: "Marcos" },
                { id: "mystery", label: "Mistérios" },
                { id: "combat", label: "Confrontos" },
                { id: "political", label: "Política" },
                { id: "lore", label: "Lore" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={typeFilter === f.id}
                onClick={() => {
                  setTypeFilter(f.id);
                  setPlacement(null);
                  setSelectedId(null);
                  if (scrollerRef.current) scrollerRef.current.scrollLeft = 0;
                }}
                className={cn(
                  "min-h-11 rounded-[var(--vvd-radius-sm)] px-2 text-[11px] font-semibold transition",
                  typeFilter === f.id
                    ? "bg-[var(--vvd-accent)] text-[var(--vvd-accent-ink)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        ) : null}

        <div className="flex items-center gap-1 rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/70 p-0.5">
          <button
            type="button"
            title="Selecionar e arrastar marcos"
            onClick={() => setInteractionMode("select")}
            aria-pressed={interactionMode === "select"}
            className={cn(
              "inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-2.5 text-xs font-semibold transition",
              interactionMode === "select"
                ? "bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
            )}
          >
            <MousePointer2 className="h-3.5 w-3.5" aria-hidden />
            <span className="sr-only">Selecionar</span>
          </button>
          <button
            type="button"
            title="Mover a régua"
            onClick={() => setInteractionMode("pan")}
            aria-pressed={interactionMode === "pan"}
            className={cn(
              "inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-2.5 text-xs font-semibold transition",
              interactionMode === "pan"
                ? "bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
            )}
          >
            <Hand className="h-3.5 w-3.5" aria-hidden />
            <span className="sr-only">Mover</span>
          </button>
        </div>

        <button
          type="button"
          title="Organizar"
          aria-label="Organizar"
          aria-expanded={organizing}
          aria-pressed={
            organizing || dated || laneMode !== "all" || eraFilter !== "all" || connections || branch !== null
          }
          onClick={(e) => toggleDockPanel(e, "organize")}
        >
          <Layers size={17} />
        </button>
        <button
          type="button"
          aria-expanded={filterOpen}
          title="Filtros e aparência"
          onClick={(e) => toggleDockPanel(e, "filter")}
          className={cn(
            "inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] border px-2.5 text-xs font-semibold transition",
            typeFilter !== "all" || search || link || filterOpen
              ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
              : "border-[var(--vvd-border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
          )}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
          <span className="sr-only">Filtrar</span>
        </button>

        <button
          type="button"
          title="Seleção múltipla"
          aria-pressed={multiple}
          onClick={() => {
            if (multiple) stopSelecting();
            else {
              setSelectedId(null);
              setPlacement(null);
              setInteractionMode("select");
              setMultiple(true);
            }
          }}
        >
          <ListChecks size={17} />
        </button>
        {multiple && (
          <button
            type="button"
            className="min-h-11 px-2 text-xs"
            onClick={() => setChecked(items.map((item) => item.id))}
          >
            Marcar todos
          </button>
        )}
        <button
          type="button"
          title="Mais ferramentas"
          aria-label="Mais ferramentas"
          aria-expanded={dockPanel === "tools" || dockPanel === "export"}
          onClick={(e) => toggleDockPanel(e, dockPanel === "export" ? "export" : "tools")}
        >
          <Ellipsis size={18} />
        </button>
        {filterOpen && (
          <p className="w-full text-center text-xs">
            + / − zoom · 0 restaurar · Shift + clique para selecionar · Esc para sair
            {isStoryteller && " · Ctrl Z / Ctrl Y para desfazer e refazer"}
          </p>
        )}
        {!multiple && !connections && laneMode === "all" && (expanded || clusters.size > 0) && (
          <button
            type="button"
            className="btn-ghost-glass min-h-11 px-2 text-xs"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "Agrupar" : "Expandir"}
          </button>
        )}
        <span className="chrono-count font-mono-num px-2 text-xs text-[var(--text-secondary)]">
          {multiple
            ? exporting.length + " de " + items.length
            : items.length + (items.length === 1 ? " marco" : " marcos")}
        </span>

        {isStoryteller ? (
          <button
            type="button"
            onClick={() => {
              const today = getAbsoluteDay(worldCalendar, {
                year: worldCalendar.currentYear,
                monthIndex: worldCalendar.currentMonth,
                day: worldCalendar.currentDay,
              });
              onCreateEvent({
                branch: branch ?? undefined,
                era: eraFilter === "all" ? undefined : eraFilter,
                date: dated
                  ? dateFromDay(worldCalendar, ruler.snap(Math.max(minIndex, Math.min(maxIndex, today))))
                  : undefined,
              });
            }}
            className="chrono-new-marker btn-accent inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden />
            Novo Marco
          </button>
        ) : null}
        {viewSwitch}
      </div>
    </div>
  );
}
