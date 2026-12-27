"use client";

import {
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
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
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
  onCreateEvent: (placement?: { start: number; end?: number; era?: string }) => void;
  onEditEvent: (event: TimelineEvent) => void;
  onDeleteEvent: (event: TimelineEvent) => void;
  onToggleEventVisibility: (event: TimelineEvent) => void;
  onEditSession: (session: SessionEntry) => void;
  focusEvent?: { id: string } | null;
  visible: boolean;
  onViewDate: (date: { year: number; monthIndex: number; day: number }) => void;
}

type TimelineNodeItem = HorizontalTimelineInput &
  (
    | { kind: "event"; event: TimelineEvent }
    | { kind: "session"; session: SessionEntry }
  );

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
}: HorizontalTimelineCanvasProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [eraFilter, setEraFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<TimelineEventType | "session" | "all">("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [placement, setPlacement] = useState<number | null>(null);
  const axisRef = useRef<HTMLButtonElement>(null);
  const selectedMarkerRef = useRef<HTMLButtonElement>(null);
  const [interactionMode, setInteractionMode] = useState<"select" | "pan">("pan");
  const [dragging, setDragging] = useState(false);
  const dragOrigin = useRef<{ x: number; scrollLeft: number } | null>(null);

  const eraSpans = useMemo(() => computeEraSpans(events), [events]);

  const items = useMemo<TimelineNodeItem[]>(() => {
    const out: TimelineNodeItem[] = [];
    for (const ev of events) {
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

  const pxPerUnit = 8 * zoom;
  const { packed, laneCount, minIndex, maxIndex } = useMemo(
    () => packTimelineTracks(items, Math.ceil(184 / pxPerUnit)),
    [items, pxPerUnit]
  );

  const selectedItem = items.find((item) => item.id === selectedId);
  const event = selectedItem?.kind === "event" ? selectedItem.event : null;
  const selectedDate =
    event && typeof event.calendarYear === "number" &&
    typeof event.calendarMonth === "number" && typeof event.calendarDay === "number"
      ? { year: event.calendarYear, monthIndex: event.calendarMonth, day: event.calendarDay }
      : null;

  useEffect(() => {
    if (!focusEvent) return;
    setEraFilter("all");
    setTypeFilter("all");
    setPlacement(null);
    setSelectedId(`event:${focusEvent.id}`);
  }, [focusEvent]);

  useEffect(() => {
    if (visible && focusEvent && selectedId === `event:${focusEvent.id}`) {
      selectedMarkerRef.current?.focus();
    }
  }, [focusEvent, selectedId, visible]);
  const span = maxIndex - minIndex;
  const axisWidth = Math.max(300, Math.round(span * pxPerUnit));
  const laneHeight = 58;
  const position = (index: number) => `${((index - minIndex) / span) * 100}%`;
  const tickStep = Math.max(1, Math.ceil(span / 5));
  const rulerTicks = Array.from(
    { length: Math.floor(span / tickStep) + 1 },
    (_, i) => minIndex + i * tickStep
  );

  const filterEra = (era: string) => {
    setEraFilter(era);
    setSelectedId(null);
    setPlacement(null);
    if (scrollerRef.current) scrollerRef.current.scrollLeft = 0;
  };

  const npcMap = useMemo(() => new Map(npcs.map((n) => [n.id, n])), [npcs]);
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
    <div className="vvd-timeline-stage">
      {/* Top Controls: Era Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--vvd-border-subtle)] bg-[var(--vvd-surface)] px-3 py-2.5">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => filterEra("all")}
            aria-pressed={eraFilter === "all"}
            className={cn(
              "min-h-11 rounded-[var(--vvd-radius-sm)] border px-2.5 text-xs font-semibold transition",
              eraFilter === "all"
                ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                : "border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)] text-[var(--text-secondary)]"
            )}
          >
            Todas as eras
          </button>
          {eraSpans.map((span) => {
            const color = span.color || `var(--vvd-era-${span.colorIndex})`;
            const active = eraFilter === span.era;
            return (
              <button
                key={span.era}
                type="button"
                onClick={() => filterEra(active ? "all" : span.era)}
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

      <div className="vvd-timeline-grid">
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
            interactionMode === "pan"
              ? dragging
                ? "cursor-grabbing"
                : "cursor-grab"
              : "cursor-default"
          )}
        >
          <div className="vvd-timeline-track" style={{ minWidth: axisWidth + 184 }}>
            <div className="relative" style={{ height: Math.max(128, laneCount * laneHeight + 16) }}>
              {items.length === 0 ? (
                <p className="vvd-timeline-empty text-sm text-[var(--text-secondary)]">
                  {events.length || sessions.length
                    ? "Nenhum marco com esses filtros."
                    : "A linha do tempo ainda não tem marcos."}
                </p>
              ) : null}
              {packed.map(({ item, lane }) => {
                const selected = selectedId === item.id;
                const Icon = item.kind === "session" ? Calendar : TYPE_ICONS[item.event.eventType] ?? Sparkles;
                const bottom = lane * laneHeight + 18;
                const duration = item.endIndex - item.startIndex;

                return (
                  <div key={item.id} className="vvd-timeline-marker" data-selected={selected || undefined}
                    style={{ left: position(item.startIndex), width: position(minIndex + duration), height: bottom }}>
                    {duration > 0 ? (
                      <span
                        aria-hidden
                        className="vvd-timeline-duration"
                      />
                    ) : null}
                    <button
                      ref={selected ? selectedMarkerRef : undefined}
                      type="button"
                      data-selected={selected || undefined}
                      aria-pressed={selected}
                      onClick={() => {
                        setPlacement(null);
                        setSelectedId(selected ? null : item.id);
                      }}
                      title={item.title}
                      className={cn(
                        "vvd-event-pill absolute flex min-h-11 items-center gap-2 px-2.5 py-1.5 text-left",
                        !item.isVisible && "border-dashed"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      <span className="min-w-0 flex-1 truncate text-xs font-semibold">{item.title}</span>
                      {!item.isVisible ? <Lock className="h-3 w-3 shrink-0" aria-label="Oculto" /> : null}
                    </button>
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
                  onClick={(event) => {
                    const rect = event.currentTarget.getBoundingClientRect();
                    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
                    setSelectedId(null);
                    const index = event.detail === 0 ? minIndex : Math.round(minIndex + ratio * span);
                    setPlacement(Math.max(0, Math.min(MAX_EVENT_ORDER, index)));
                  }}
                  onPointerMove={(event) => {
                    const left = event.clientX - event.currentTarget.getBoundingClientRect().left;
                    event.currentTarget.style.setProperty("--axis-pointer", `${left}px`);
                  }}
                >
                  <Plus className="vvd-timeline-axis-cursor" aria-hidden />
                </button>
              ) : null}
              {rulerTicks.map((tick) => (
                <span key={tick} className="vvd-timeline-ruler-tick" style={{ left: position(tick) }} aria-hidden>
                  #{tick}
                </span>
              ))}
              {placement !== null ? (
                <span className="vvd-timeline-placement" style={{ left: position(placement) }} aria-hidden />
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
              if (scrollerRef.current) scrollerRef.current.scrollLeft = 0;
            }}
            title="Resetar enquadramento"
            aria-label="Resetar enquadramento"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-secondary)] hover:border-[var(--vvd-accent)] disabled:opacity-45"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {placement !== null && isStoryteller ? (
        <div className="vvd-popover-card vvd-timeline-detail flex flex-wrap items-center gap-2 p-3"
          role="group" aria-label={`Adicionar na posição ${placement}`}>
          <span className="font-mono-num px-2 text-xs text-[var(--text-secondary)]">#{placement}</span>
          <button type="button" className="btn-ghost-glass inline-flex min-h-11 items-center gap-2 px-3 text-xs"
            onClick={() => {
              setPlacement(null);
              onCreateEvent({ start: placement, era: eraFilter === "all" ? undefined : eraFilter });
            }}>
            <Plus className="h-4 w-4" aria-hidden /> Adicionar evento
          </button>
          <button
            type="button"
            disabled={placement >= MAX_EVENT_ORDER}
            className="btn-ghost-glass inline-flex min-h-11 items-center gap-2 px-3 text-xs disabled:opacity-50"
            onClick={() => {
              setPlacement(null);
              onCreateEvent({
                start: placement,
                end: Math.min(MAX_EVENT_ORDER, placement + tickStep),
                era: eraFilter === "all" ? undefined : eraFilter,
              });
            }}
          >
            <CalendarRange className="h-4 w-4" aria-hidden /> Adicionar período
          </button>
          <button type="button" className="btn-ghost-glass inline-grid size-11 place-items-center" aria-label="Fechar opções da régua"
            onClick={() => {
              setPlacement(null);
              axisRef.current?.focus();
            }}>
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      ) : null}

      {/* Selected Event / Session Preview Card */}
      {selectedItem ? (
        <article className="vvd-popover-card vvd-timeline-detail overflow-hidden p-4 [overflow-wrap:anywhere] sm:p-5">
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
                  <p className="text-xs text-[var(--text-secondary)]">
                    {selectedItem.kind === "session"
                      ? selectedItem.session.inGameDate || selectedItem.session.realDate || "Sem data"
                      : selectedItem.event.inGameDate ||
                        (selectedDate ? formatWorldDate(worldCalendar, selectedDate) : `Marco #${selectedItem.startIndex}`)}
                  </p>
                  {selectedItem.endIndex > selectedItem.startIndex ? (
                    <p className="font-mono-num text-xs text-[var(--text-secondary)]">
                      #{selectedItem.startIndex} a #{selectedItem.endIndex}
                    </p>
                  ) : null}
                </div>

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

              {selectedDate ? (
                <button
                  type="button"
                  onClick={() => onViewDate(selectedDate)}
                  className="btn-ghost-glass inline-flex min-h-11 items-center gap-2 px-3 text-xs"
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden /> Ver no calendário
                </button>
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
      {/* Floating Bottom Spatial Dock */}
      <div className="vvd-timeline-dock" role="group" aria-label="Ferramentas da linha do tempo">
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
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
          Filtrar{typeFilter !== "all" ? " •" : ""}
        </button>

        <span className="font-mono-num px-2 text-xs text-[var(--text-secondary)]">
          {items.length} {items.length === 1 ? "marco" : "marcos"}
        </span>

        {isStoryteller ? (
          <button
            type="button"
            onClick={() => onCreateEvent()}
            className="btn-accent inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden />
            Novo Marco
          </button>
        ) : null}
      </div>
    </div>
  );
}
