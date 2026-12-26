"use client";

import {
  BookOpen,
  Building2,
  Calendar,
  Compass,
  Edit3,
  Eye,
  EyeOff,
  Hand,
  Lock,
  MapPin,
  Maximize2,
  Minus,
  MousePointer2,
  Plus,
  Sparkles,
  Swords,
  Trash2,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState, type CSSProperties } from "react";
import {
  computeEraSpans,
  formatWorldDate,
  packTimelineTracks,
  type HorizontalTimelineInput,
} from "@/lib/diary/worldCalendar";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
  SessionEntry,
  TimelineEvent,
  TimelineEventType,
  WorldCalendarConfig,
} from "@/lib/v5/types";

interface HorizontalTimelineCanvasProps {
  campaignId: string;
  sessions: SessionEntry[];
  events: TimelineEvent[];
  npcs: NpcComposite[];
  factions: CampaignFaction[];
  locations: CampaignLocation[];
  worldCalendar: WorldCalendarConfig;
  isStoryteller: boolean;
  onCreateEvent: () => void;
  onEditEvent: (event: TimelineEvent) => void;
  onDeleteEvent: (event: TimelineEvent) => void;
  onToggleEventVisibility: (event: TimelineEvent) => void;
  onEditSession: (session: SessionEntry) => void;
  onSwitchToCalendar?: () => void;
}

type TimelineNodeItem = HorizontalTimelineInput &
  (
    | { kind: "event"; event: TimelineEvent }
    | { kind: "session"; session: SessionEntry }
  );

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
  onSwitchToCalendar,
}: HorizontalTimelineCanvasProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [eraFilter, setEraFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<TimelineEventType | "session" | "all">("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [interactionMode, setInteractionMode] = useState<"select" | "pan">("pan");
  const [dragging, setDragging] = useState(false);
  const dragOrigin = useRef<{ x: number; scrollLeft: number } | null>(null);

  const eraSpans = useMemo(() => computeEraSpans(events), [events]);

  const items = useMemo<TimelineNodeItem[]>(() => {
    const out: TimelineNodeItem[] = [];
    for (const ev of events) {
      if (eraFilter !== "all" && ev.era !== eraFilter) continue;
      if (typeFilter !== "all" && typeFilter !== ev.eventType) continue;
      const end =
        typeof ev.endOrderIndex === "number" && ev.endOrderIndex >= ev.orderIndex
          ? ev.endOrderIndex
          : ev.orderIndex;
      out.push({
        id: `event:${ev.id}`,
        kind: "event",
        title: ev.title,
        era: ev.era || "Era Atual",
        startIndex: ev.orderIndex,
        endIndex: end,
        isVisible: ev.isVisible,
        event: ev,
      });
    }
    for (const s of sessions) {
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
  }, [events, sessions, eraFilter, typeFilter]);

  const { packed, laneCount, minIndex, maxIndex } = useMemo(
    () => packTimelineTracks(items, 12),
    [items]
  );

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedId) ?? null,
    [items, selectedId]
  );

  const spanRange = Math.max(20, maxIndex - minIndex + 16);
  const pxPerUnit = 14 * zoom;
  const canvasWidth = Math.max(760, Math.round(spanRange * pxPerUnit) + 180);
  const laneHeight = 52;
  const trackAreaHeight = Math.max(180, laneCount * laneHeight + 48);
  const rulerTicks = useMemo(() => {
    const count = 6;
    const step = (maxIndex - minIndex) / Math.max(1, count - 1);
    return Array.from({ length: count }, (_, i) => Math.round(minIndex + step * i));
  }, [minIndex, maxIndex]);

  const npcMap = useMemo(() => new Map(npcs.map((n) => [n.id, n])), [npcs]);
  const factionMap = useMemo(() => new Map(factions.map((f) => [f.id, f])), [factions]);
  const locationMap = useMemo(() => new Map(locations.map((l) => [l.id, l])), [locations]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (interactionMode !== "pan") return;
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

  if (items.length === 0) {
    return (
      <div className="vvd-timeline-stage flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <Calendar className="h-9 w-9 text-[var(--vvd-accent)]" />
        <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          Nenhum marco na linha do tempo horizontal
        </h3>
        <p className="max-w-md text-sm text-[var(--text-secondary)]">
          Adicione eventos históricos ou sessões para visualizar as eras, durações e conexões em sequência horizontal.
        </p>
        {isStoryteller ? (
          <button
            type="button"
            onClick={onCreateEvent}
            className="btn-accent mt-2 inline-flex min-h-[44px] items-center gap-2 rounded-[var(--vvd-radius-sm)] px-4 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" />
            Criar primeiro marco
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="vvd-timeline-stage">
        {/* Top Controls: Era Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--vvd-border-subtle)] bg-[var(--vvd-surface)] px-3 py-2.5">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setEraFilter("all")}
              aria-pressed={eraFilter === "all"}
              className={cn(
                "min-h-11 rounded-[var(--vvd-radius-sm)] border px-2.5 text-xs font-semibold transition",
                eraFilter === "all"
                  ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                  : "border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)] text-[var(--text-secondary)]"
              )}
            >
              Todas as Eras ({items.length})
            </button>
            {eraSpans.map((span) => {
              const color = span.color || `var(--vvd-era-${span.colorIndex})`;
              const active = eraFilter === span.era;
              return (
                <button
                  key={span.era}
                  type="button"
                  onClick={() => setEraFilter(active ? "all" : span.era)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] border px-2.5 text-xs font-medium transition",
                    active
                      ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                      : "border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)] text-[var(--text-secondary)]"
                  )}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: color }}
                    aria-hidden
                  />
                  <span className="max-w-[140px] truncate">{span.era}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Floating Vertical Zoom Rail (right side on sm+) */}
        <div className="vvd-timeline-zoom-rail mx-3 mt-2 w-fit sm:m-0" role="group" aria-label="Zoom da linha do tempo">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.75, Number((z + 0.25).toFixed(2))))}
            aria-label="Ampliar zoom da linha do tempo"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-primary)] hover:border-[var(--vvd-accent)]"
          >
            <Plus className="h-4 w-4" />
          </button>
          <span className="font-mono-num min-w-[44px] text-center text-xs text-[var(--text-secondary)]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
            aria-label="Reduzir zoom da linha do tempo"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-primary)] hover:border-[var(--vvd-accent)]"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              if (scrollerRef.current) scrollerRef.current.scrollLeft = 0;
            }}
            title="Resetar enquadramento"
            aria-label="Resetar enquadramento"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-secondary)] hover:border-[var(--vvd-accent)]"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Horizontal Canvas */}
        <div
          ref={scrollerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDragging}
          onPointerLeave={stopDragging}
          className={cn(
            "chronicle-scroll vvd-timeline-grid relative overflow-x-auto select-none sm:pr-16",
            interactionMode === "pan"
              ? dragging
                ? "cursor-grabbing"
                : "cursor-grab"
              : "cursor-default"
          )}
        >
          <div className="relative px-8 py-6" style={{ width: `${canvasWidth}px` }}>
            {/* Pills Area */}
            <div className="relative" style={{ height: `${trackAreaHeight}px` }}>
              {packed.map(({ item, lane }) => {
                const left = (item.startIndex - minIndex) * pxPerUnit + 12;
                const rawSpan = Math.max(0, item.endIndex - item.startIndex) * pxPerUnit;
                const width = Math.max(168, rawSpan + 120);
                const top = lane * laneHeight;
                const selected = selectedId === item.id;
                const Icon =
                  item.kind === "session"
                    ? Calendar
                    : TYPE_ICONS[item.event.eventType] ?? Sparkles;

                return (
                  <button
                    key={item.id}
                    type="button"
                    data-selected={selected || undefined}
                    aria-pressed={selected}
                    onClick={() => setSelectedId(selected ? null : item.id)}
                    style={{
                      left: `${left}px`,
                      top: `${top}px`,
                      width: `${width}px`,
                    }}
                    className={cn(
                      "vvd-event-pill absolute flex min-h-11 items-center gap-2 px-2.5 py-1.5 text-left",
                      !item.isVisible && "border-dashed opacity-85"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--vvd-accent)]" />
                    <span className="min-w-0 flex-1 truncate text-xs font-semibold">
                      {item.title}
                    </span>
                    {!item.isVisible ? (
                      <Lock className="h-3 w-3 shrink-0 text-amber-400" aria-label="Oculto" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Numeric Axis Ruler */}
            <div className="vvd-timeline-ruler font-mono-num" aria-hidden>
              {rulerTicks.map((tick) => (
                <span key={tick} className="vvd-timeline-ruler-tick">
                  #{tick}
                </span>
              ))}
            </div>

            {/* Era Bands Rail */}
            <div className="relative mt-2 h-16 border-t border-[var(--vvd-border-subtle)] pt-3">
              {eraSpans.length > 0 ? (
                eraSpans.map((span) => {
                  const left = (span.minIndex - minIndex) * pxPerUnit + 12;
                  const width = Math.max(
                    160,
                    (span.maxIndex - span.minIndex) * pxPerUnit + 140
                  );
                  const bg = span.color || `var(--vvd-era-${span.colorIndex})`;
                  return (
                    <button
                      key={span.era}
                      type="button"
                      onClick={() =>
                        setEraFilter((prev) => (prev === span.era ? "all" : span.era))
                      }
                      aria-pressed={eraFilter === span.era}
                      style={{ left, width, "--timeline-era-color": bg } as CSSProperties}
                      className="vvd-era-band absolute top-3 flex min-h-11 items-center justify-between gap-2 px-3 text-xs font-bold"
                    >
                      <span className="truncate">{span.era}</span>
                      <span className="font-mono-num shrink-0 text-xs">
                        {span.count}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="vvd-era-band flex min-h-11 items-center px-3 text-xs font-bold">
                  Linha do Tempo da Campanha
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Floating Bottom Spatial Dock */}
        <div className="vvd-timeline-dock flex-wrap" role="toolbar" aria-label="Ferramentas da linha do tempo">
          {filterOpen ? (
            <div className="flex w-full flex-wrap items-center justify-center gap-1 border-b border-[var(--vvd-border-subtle)] pb-2">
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
                  onClick={() => setTypeFilter(f.id)}
                  className={cn(
                    "min-h-9 rounded-[var(--vvd-radius-sm)] px-2 text-[11px] font-semibold transition",
                    typeFilter === f.id
                      ? "bg-[var(--vvd-accent)] text-[var(--vvd-accent-ink)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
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
              onClick={() => setInteractionMode("select")}
              aria-pressed={interactionMode === "select"}
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-2.5 text-xs font-semibold transition",
                interactionMode === "select"
                  ? "bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              <MousePointer2 className="h-3.5 w-3.5" aria-hidden />
              Selecionar
            </button>
            <button
              type="button"
              onClick={() => setInteractionMode("pan")}
              aria-pressed={interactionMode === "pan"}
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-2.5 text-xs font-semibold transition",
                interactionMode === "pan"
                  ? "bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              <Hand className="h-3.5 w-3.5" aria-hidden />
              Mover
            </button>
          </div>

          <button
            type="button"
            aria-expanded={filterOpen}
            onClick={() => setFilterOpen((v) => !v)}
            className={cn(
              "inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] border px-2.5 text-xs font-semibold transition",
              typeFilter !== "all" || filterOpen
                ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                : "border-[var(--vvd-border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            Filtrar{typeFilter !== "all" ? " •" : ""}
          </button>

          <span className="font-mono-num px-2 text-xs text-[var(--text-secondary)]">
            {items.length} {items.length === 1 ? "marco" : "marcos"}
          </span>

          {onSwitchToCalendar ? (
            <div
              role="radiogroup"
              aria-label="Visualização"
              className="flex items-center gap-0.5 rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/70 p-0.5"
            >
              <button
                type="button"
                role="radio"
                aria-checked={true}
                className="min-h-10 rounded-[var(--vvd-radius-sm)] bg-[var(--vvd-accent-soft)] px-2.5 text-xs font-semibold text-[var(--text-primary)]"
              >
                Linha do tempo
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={false}
                onClick={onSwitchToCalendar}
                className="inline-flex min-h-10 items-center gap-1 rounded-[var(--vvd-radius-sm)] px-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden />
                Calendário
              </button>
            </div>
          ) : null}

          {isStoryteller ? (
            <button
              type="button"
              onClick={onCreateEvent}
              className="btn-accent inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden />
              Novo Marco
            </button>
          ) : null}
        </div>
      </div>

      {/* Selected Event / Session Preview Card */}
      {selectedItem ? (
        <article className="vvd-popover-card overflow-hidden p-4 [overflow-wrap:anywhere] sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row">
            {selectedItem.kind === "event" && selectedItem.event.coverUrl ? (
              <div className="h-40 w-full shrink-0 overflow-hidden rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] sm:h-36 sm:w-52">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedItem.event.coverUrl}
                  alt={selectedItem.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : null}

            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    <span>{selectedItem.era}</span>
                    <span>·</span>
                    <span>
                      {selectedItem.kind === "session"
                        ? "Sessão"
                        : TYPE_LABELS[selectedItem.event.eventType]}
                    </span>
                    {!selectedItem.isVisible ? (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-950/60 px-1.5 py-0.5 text-amber-200">
                        <Lock className="h-3 w-3" /> Só Mestre
                      </span>
                    ) : null}
                  </div>
                  <h4 className="font-display mt-1 text-lg font-bold text-[var(--text-primary)]">
                    {selectedItem.title}
                  </h4>
                  <p className="text-xs text-[var(--vvd-accent)]">
                    {selectedItem.kind === "session"
                      ? selectedItem.session.inGameDate || selectedItem.session.realDate || "Sem data"
                      : selectedItem.event.inGameDate ||
                        (typeof selectedItem.event.calendarYear === "number" &&
                        typeof selectedItem.event.calendarMonth === "number" &&
                        typeof selectedItem.event.calendarDay === "number"
                          ? formatWorldDate(worldCalendar, {
                              year: selectedItem.event.calendarYear,
                              monthIndex: selectedItem.event.calendarMonth,
                              day: selectedItem.event.calendarDay,
                            })
                          : `Marco #${selectedItem.event.orderIndex}`)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Fechar prévia do marco"
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] text-[var(--text-muted)] hover:border-[var(--vvd-accent)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="rpg-prose max-w-prose whitespace-pre-wrap text-sm text-[var(--text-secondary)]">
                {selectedItem.kind === "session"
                  ? selectedItem.session.summary || "Sem resumo registrado."
                  : selectedItem.event.summary || "Sem descrição registrada."}
              </p>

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
  );
}
