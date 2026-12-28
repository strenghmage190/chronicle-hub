"use client";

import { CalendarClock, CalendarOverview } from "./CalendarExtras";
import { markerProps, markerIcons } from "./MarkerStyle";
import { Eclipse, Calendar, ChevronDown, ChevronLeft, ChevronRight, Moon, Plus, Trash2 } from "lucide-react";
import { useRulerEdits } from "./useRulerEdits";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { CalendarOptions, Banner } from "./CalendarOptions";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import {
  dateFromDay,
  skyForDate,
  calendarMoons,
  monthLength,
  normalizeWorldCalendar,
  yearLabel,
  occurrenceDays,
  formatWorldDate,
  getAbsoluteDay,
  getDefaultWorldCalendar,
  getMoonPhase,
} from "@/lib/diary/worldCalendar";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { updateCampaignSettings } from "@/lib/firebase/campaigns";
import type { CampaignSystem } from "@/lib/systems/types";
import type { SessionEntry, TimelineEvent, WorldCalendarConfig } from "@/lib/v5/types";

interface WorldCalendarPanelProps {
  visible?: boolean;
  campaignId: string;
  system?: CampaignSystem;
  calendar: WorldCalendarConfig;
  events: TimelineEvent[];
  sessions?: SessionEntry[];
  onSelectSession?: (session: SessionEntry) => void;
  isStoryteller: boolean;
  initialDate?: { year: number; monthIndex: number; day: number };
  onCreateEventForDate: (date: { year: number; monthIndex: number; day: number; label: string }) => void;
  onSelectEvent: (event: TimelineEvent) => void;
}

export function WorldCalendarPanel({
  campaignId,
  visible = true,
  calendar,
  events,
  sessions = [],
  onSelectSession,
  isStoryteller,
  initialDate,
  onCreateEventForDate,
  onSelectEvent,
}: WorldCalendarPanelProps) {
  const [mode, setMode] = useState("month");
  const [width, setWidth] = useState(320);
  const [viewYear, setViewYear] = useState(initialDate?.year ?? calendar.currentYear);
  const [viewMonth, setViewMonth] = useState(
    Math.max(0, Math.min(calendar.months.length - 1, initialDate?.monthIndex ?? calendar.currentMonth)),
  );
  const [selectedDay, setSelectedDay] = useState(initialDate?.day ?? calendar.currentDay);

  const activeMonth = calendar.months[viewMonth] ?? calendar.months[0];
  const monthDays = monthLength(calendar, viewYear, viewMonth);
  const firstDay = getAbsoluteDay(calendar, { year: viewYear, monthIndex: viewMonth, day: 1 });
  const moons = calendarMoons(calendar);
  const columns = calendar.weekDays.length;
  const offset = calendar.resetWeek ? 0 : ((firstDay % columns) + columns) % columns;
  const gridStyle = { gridTemplateColumns: `repeat(${columns}, minmax(44px, 1fr))` };

  const calendarRef = useRef<HTMLDivElement>(null);
  const monthScrollRef = useRef<HTMLDivElement>(null);
  const agendaHeadingRef = useRef<HTMLHeadingElement>(null);
  const agendaId = useId();
  const [todayRequest, setTodayRequest] = useState(0);

  useLayoutEffect(() => {
    if (!todayRequest) return;
    const today = monthScrollRef.current?.querySelector<HTMLButtonElement>('[aria-current="date"]');
    today?.focus({ preventScroll: true });
    today?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
  }, [todayRequest]);
  const [worldOpen, setWorldOpen] = useState(false);
  const [monthEdges, setMonthEdges] = useState({ left: false, right: false });

  useEffect(() => {
    const board = calendarRef.current;
    if (!board || !visible) return;
    let previousWide: boolean | undefined;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry.contentRect.width) return;
      const wide = entry.contentRect.width >= 840;
      if (wide !== previousWide) {
        previousWide = wide;
        setWorldOpen(wide);
      }
    });
    observer.observe(board);
    return () => observer.disconnect();
  }, [visible]);

  function updateMonthEdges() {
    const area = monthScrollRef.current;
    if (!area) return;
    const left = area.scrollLeft > 1;
    const right = area.scrollWidth - area.clientWidth - area.scrollLeft > 1;
    setMonthEdges((previous) =>
      previous.left === left && previous.right === right ? previous : { left, right },
    );
  }

  useEffect(() => {
    const area = monthScrollRef.current;
    if (!area || !visible || mode !== "month") return;
    const observer = new ResizeObserver(updateMonthEdges);
    observer.observe(area);
    return () => observer.disconnect();
  }, [columns, mode, visible]);

  function scrollMonth(direction: number) {
    const area = monthScrollRef.current;
    if (area) area.scrollBy({ left: direction * area.clientWidth * 0.75 });
  }

  const eventsByDay = useMemo(() => {
    const map = new Map<number, (TimelineEvent | SessionEntry)[]>();
    for (const ev of [...events, ...sessions]) {
      for (const day of occurrenceDays(calendar, ev, viewYear, viewMonth)) {
        const list = map.get(day) ?? [];
        list.push(ev);
        map.set(day, list);
      }
    }
    return map;
  }, [calendar, events, sessions, viewYear, viewMonth]);

  const edits = useRulerEdits(campaignId, calendar);
  const [moving, setMoving] = useState<string | null>(null);
  const target = moving && events.find((event) => event.id === moving);
  const moveTo = async (day: number) => {
    setSelectedDay(day);
    setMoving(null);
    if (isStoryteller && target) {
      await edits.moveDate(target, { year: viewYear, monthIndex: viewMonth, day }).catch(() => {});
    }
  };
  const skies = Array.from({ length: monthDays }, (_, i) =>
    skyForDate(calendar, { year: viewYear, monthIndex: viewMonth, day: i + 1 }),
  );
  const sky = skies[Math.min(selectedDay, monthDays) - 1];
  const selectedAbsDay = getAbsoluteDay(calendar, {
    year: viewYear,
    monthIndex: viewMonth,
    day: Math.min(selectedDay, monthDays),
  });

  const selectedEvents = eventsByDay.get(Math.min(selectedDay, monthDays)) ?? [];

  function choose(date: ReturnType<typeof dateFromDay>) {
    setViewYear(date.year);
    setViewMonth(date.monthIndex);
    setSelectedDay(date.day);
  }
  function navigate(direction: number) {
    if (mode === "year") setViewYear((y) => Math.max(-100000, Math.min(100000, y + direction)));
    else if (mode === "week") {
      const date = dateFromDay(calendar, selectedAbsDay + direction * columns);
      if (calendar.resetWeek && (date.monthIndex !== viewMonth || date.year !== viewYear)) {
        choose(dateFromDay(calendar, direction === 1 ? firstDay + monthDays : firstDay - 1));
      } else choose(date);
    } else if (direction === 1) goNextMonth();
    else goPrevMonth();
  }
  const goPrevMonth = () => {
    if (viewMonth > 0) {
      setViewMonth(viewMonth - 1);
    } else {
      setViewYear((y) => y - 1);
      setViewMonth(calendar.months.length - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth < calendar.months.length - 1) {
      setViewMonth(viewMonth + 1);
    } else {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    }
  };

  return (
    <div
      ref={calendarRef}
      className="chrono-calendar"
      style={{ "--panel-size": width + "px" } as React.CSSProperties}
    >
      <section className="vvd-surface chrono-calendar-board">
        {target && (
          <div className="chrono-move" role="status">
            Escolha a nova data de {target.title}
            {target.repeat && target.repeat !== "none" ? " (série inteira)" : ""}.
            <button type="button" className="min-h-11 px-3 underline" onClick={() => setMoving(null)}>
              Cancelar
            </button>
          </div>
        )}
        {edits.error && <p role="alert">{edits.error}</p>}
        {edits.undo && (
          <button type="button" className="min-h-11 underline" disabled={edits.busy} onClick={edits.undo}>
            Desfazer mudança de data
          </button>
        )}
        {edits.redo && (
          <button
            type="button"
            className="min-h-11 px-2 underline"
            disabled={edits.busy}
            onClick={edits.redo}
          >
            Refazer mudança de data
          </button>
        )}
        <header className="chrono-calendar-header">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {calendar.name}
            </p>
            <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
              {mode !== "year" && activeMonth?.name + " · "}
              {yearLabel(calendar, viewYear)}
            </h3>
          </div>

          <div className="chrono-calendar-controls">
            <select
              aria-label="Vista do calendário"
              className="input-dark min-h-11 text-xs"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
            >
              <option value="week">Semana</option>
              <option value="month">Mês</option>
              <option value="year">Ano</option>
            </select>
            <button
              type="button"
              onClick={() => navigate(-1)}
              disabled={
                viewYear <= -100000 &&
                (mode === "year" || (viewMonth === 0 && (mode !== "week" || selectedDay <= columns)))
              }
              aria-label={
                mode === "year" ? "Ano anterior" : mode === "week" ? "Semana anterior" : "Mês anterior"
              }
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-primary)] hover:border-[var(--vvd-accent)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                choose({
                  year: calendar.currentYear,
                  monthIndex: calendar.currentMonth,
                  day: calendar.currentDay,
                });
                setMode("month");
                setTodayRequest((request) => request + 1);
              }}
              className="min-h-[44px] rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] px-3 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--vvd-accent)]"
            >
              Hoje
            </button>
            <button
              type="button"
              onClick={() => navigate(1)}
              disabled={
                viewYear >= 100000 &&
                (mode === "year" ||
                  (viewMonth === calendar.months.length - 1 &&
                    (mode !== "week" || selectedDay + columns > monthDays)))
              }
              aria-label={
                mode === "year" ? "Próximo ano" : mode === "week" ? "Próxima semana" : "Próximo mês"
              }
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-primary)] hover:border-[var(--vvd-accent)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            className="chrono-agenda-shortcut"
            aria-controls={agendaId}
            onClick={() => {
              const heading = agendaHeadingRef.current;
              heading?.focus({ preventScroll: true });
              heading?.scrollIntoView({ block: "start", behavior: "instant" });
            }}
          >
            Ver eventos do dia <ChevronDown size={16} aria-hidden />
          </button>
        </header>

        {mode !== "month" && (
          <CalendarOverview
            calendar={calendar}
            events={events}
            day={selectedAbsDay}
            sessions={sessions}
            yearly={mode === "year"}
            choose={(date) => {
              choose(date);
              setMode("month");
            }}
          />
        )}
        {mode === "month" && (monthEdges.left || monthEdges.right) && (
          <div className="chrono-month-nav" role="group" aria-label="Rolar dias do mês">
            <span>Deslize para ver mais dias</span>
            <button
              type="button"
              aria-label="Ver dias à esquerda"
              disabled={!monthEdges.left}
              onClick={() => scrollMonth(-1)}
            >
              <ChevronLeft size={16} aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Ver dias à direita"
              disabled={!monthEdges.right}
              onClick={() => scrollMonth(1)}
            >
              <ChevronRight size={16} aria-hidden />
            </button>
          </div>
        )}
        <div
          ref={monthScrollRef}
          onScroll={updateMonthEdges}
          hidden={mode !== "month"}
          className="chrono-month-scroll chronicle-scroll"
          role="region"
          aria-label="Dias do mês"
          tabIndex={0}
        >
          {/* Weekdays Header */}
          <div
            style={gridStyle}
            className="vvd-calendar-grid mb-2 text-center text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
          >
            {calendar.weekDays.map((dayLabel, i) => (
              <div key={`${dayLabel}-${i}`} className="truncate py-1" title={dayLabel}>
                <span className="chrono-weekday-full">{dayLabel}</span>
                <abbr className="chrono-weekday-short" aria-hidden="true">
                  {Array.from(dayLabel).slice(0, 3).join("")}
                </abbr>
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div style={gridStyle} className="vvd-calendar-grid">
            {Array.from({ length: monthDays }, (_, index) => {
              const day = index + 1;
              const dayEvents = eventsByDay.get(day) ?? [];
              const isToday =
                viewYear === calendar.currentYear &&
                viewMonth === calendar.currentMonth &&
                day === calendar.currentDay;
              const isSelected = day === Math.min(selectedDay, monthDays);

              return (
                <button
                  key={day}
                  style={day === 1 ? { gridColumnStart: offset + 1 } : undefined}
                  type="button"
                  data-selected={isSelected || undefined}
                  aria-pressed={isSelected}
                  aria-current={isToday ? "date" : undefined}
                  aria-label={
                    dayEvents.length > 0
                      ? `${day} · ${dayEvents.length} ${dayEvents.length === 1 ? "marco" : "marcos"}`
                      : String(day)
                  }
                  data-chrono-day={day}
                  title={[skies[index].season, skies[index].eclipse].filter(Boolean).join(" · ") || undefined}
                  onClick={() => void moveTo(day)}
                  className="vvd-calendar-cell flex min-h-[54px] flex-col items-start justify-between p-1.5 text-left sm:min-h-[68px] sm:p-2"
                >
                  <span className="chrono-day-number font-mono-num">
                    <span>{day}</span>
                    {skies[index].eclipse && (
                      <Eclipse
                        size={14}
                        aria-label={skies[index].eclipse ?? undefined}
                        className="text-[var(--vvd-accent)]"
                      />
                    )}
                  </span>

                  <span className="chrono-day-moons">
                    {moons.map((moon, i) => {
                      const phase = getMoonPhase(
                        { ...calendar, moonCycleDays: moon.cycle },
                        firstDay + index - moon.shift,
                      );
                      if (!phase || (moon.fullOnly && phase.index !== 2)) return null;
                      return (
                        <span
                          key={i}
                          role="img"
                          aria-label={moon.name + " · " + phase.label}
                          title={moon.name + " · " + phase.label}
                          className="text-sm leading-none"
                        >
                          {["○", "◐", "●", "◑"][phase.index]}
                        </span>
                      );
                    })}
                  </span>
                  {dayEvents.length > 0 ? (
                    <span className="chrono-day-events">
                      <span className="chrono-day-count font-mono-num">{dayEvents.length}</span>
                      <span className="chrono-day-event-title">{dayEvents[0].title}</span>
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Selected Day Sidebar */}
      <aside className="vvd-surface chrono-calendar-inspector">
        <div className="space-y-3">
          <input
            type="range"
            className="chrono-inspector-width accent-[var(--vvd-accent)]"
            aria-label="Largura do painel do dia"
            value={width}
            min={270}
            max={470}
            onChange={(e) => setWidth(Number(e.target.value))}
          />
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Dia selecionado
              </p>
              <h4 className="font-display text-lg font-bold text-[var(--text-primary)]">
                {formatWorldDate(calendar, {
                  year: viewYear,
                  monthIndex: viewMonth,
                  day: Math.min(selectedDay, monthDays),
                })}
              </h4>
            </div>
            <Calendar className="h-5 w-5 shrink-0 text-[var(--vvd-accent)]" />
          </div>

          <p className="text-xs text-[var(--text-secondary)]">
            {calendar.weekDays[(offset + Math.min(selectedDay, monthDays) - 1) % columns]} ·{" "}
            {calendar.hoursPerDay ?? 24} h
          </p>
          <div id={agendaId} className="chrono-calendar-agenda space-y-2">
            <h5
              ref={agendaHeadingRef}
              tabIndex={-1}
              className="chrono-agenda-heading text-xs font-semibold text-[var(--text-secondary)]"
            >
              Eventos nesta data ({selectedEvents.length})
            </h5>
            {selectedEvents.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">Nenhum marco registrado neste dia.</p>
            ) : (
              <div className="space-y-2">
                {selectedEvents.map((ev) =>
                  "sessionNumber" in ev ? (
                    <button
                      key={"session:" + ev.id}
                      type="button"
                      className="btn-ghost-glass min-h-11 w-full text-left text-xs"
                      onClick={() => onSelectSession?.(ev)}
                    >
                      Sessão {ev.sessionNumber} · {ev.title}
                    </button>
                  ) : (
                    <div key={ev.id} className="flex items-center gap-1">
                      <button
                        type="button"
                        {...markerProps(ev)}
                        onClick={() => onSelectEvent(ev)}
                        className="min-w-0 w-full rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] p-2.5 text-left transition hover:border-[var(--vvd-accent)]"
                      >
                        {calendar.banners
                          ?.filter((b) => b.id === ev.bannerId)
                          .map((b) => (
                            <Banner key={b.id} banner={b} />
                          ))}
                        <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                          {ev.markerIcon &&
                            ev.markerIcon !== "auto" &&
                            (() => {
                              const Icon = markerIcons[ev.markerIcon];
                              return Icon && <Icon aria-hidden className="mr-1 inline" size={14} />;
                            })()}
                          {ev.title}
                        </p>
                        <p className="truncate text-[11px] text-[var(--text-muted)]">
                          {ev.recipientUid ? "Individual · " : !ev.isVisible ? "Só Mestre · " : ""}
                          {ev.branch && ev.branch + " · "}
                          {ev.significance === "holiday" ? "Feriado · " : ""}
                          {ev.hour != null && ev.hour + "h · "}
                          {ev.era}
                          {ev.repeat === "yearly" ? " · Anual" : ev.repeat === "monthly" ? " · Mensal" : ""}
                        </p>
                      </button>
                      {isStoryteller && (
                        <button
                          type="button"
                          className="chrono-grip"
                          disabled={edits.busy}
                          aria-label={"Mover " + ev.title}
                          title={"Mover " + ev.title}
                          aria-pressed={moving === ev.id}
                          onClick={(e) => {
                            if (!e.detail) setMoving(ev.id);
                          }}
                          onPointerDown={(e) => {
                            if (!e.isPrimary || e.button !== 0) return;
                            e.currentTarget.setPointerCapture(e.pointerId);
                            setMoving(ev.id);
                          }}
                          onPointerMove={(e) => {
                            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                            const hit = document
                              .elementFromPoint(e.clientX, e.clientY)
                              ?.closest<HTMLElement>("[data-chrono-day]");
                            e.currentTarget
                              .closest(".chrono-calendar")
                              ?.querySelector("[data-drop]")
                              ?.removeAttribute("data-drop");
                            if (hit) hit.dataset.drop = "true";
                          }}
                          onLostPointerCapture={(e) =>
                            e.currentTarget
                              .closest(".chrono-calendar")
                              ?.querySelector("[data-drop]")
                              ?.removeAttribute("data-drop")
                          }
                          onPointerCancel={() => setMoving(null)}
                          onPointerUp={(e) => {
                            const hit = document
                              .elementFromPoint(e.clientX, e.clientY)
                              ?.closest<HTMLElement>("[data-chrono-day]");
                            if (hit) void moveTo(Number(hit.dataset.chronoDay));
                          }}
                        >
                          ⠿
                        </button>
                      )}
                    </div>
                  ),
                )}
              </div>
            )}
          </div>
        </div>

        {isStoryteller ? (
          <button
            type="button"
            onClick={() => {
              const safeDay = Math.min(selectedDay, monthDays);
              onCreateEventForDate({
                year: viewYear,
                monthIndex: viewMonth,
                day: safeDay,
                label: formatWorldDate(calendar, {
                  year: viewYear,
                  monthIndex: viewMonth,
                  day: safeDay,
                }),
              });
            }}
            className="btn-accent inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[var(--vvd-radius-sm)] px-4 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" />
            Novo evento nesta data
          </button>
        ) : null}
        <details
          className="chrono-world-details"
          open={worldOpen}
          onToggle={(e) => setWorldOpen(e.currentTarget.open)}
        >
          <summary>Clima, luas e relógio</summary>
          <div className="chrono-world-body space-y-3">
            {(sky.season || sky.eclipse) && (
              <p className="chrono-sky">
                {sky.season}
                {sky.eclipse && (
                  <span>
                    <Eclipse size={15} />
                    {sky.eclipse}
                  </span>
                )}
              </p>
            )}
            {moons.map((moon, index) => {
              const phase = getMoonPhase(
                { ...calendar, moonCycleDays: moon.cycle },
                selectedAbsDay - moon.shift,
              );
              if (!phase || (moon.fullOnly && phase.index !== 2)) return null;
              return (
                <div key={index} className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <Moon className="size-4 shrink-0" aria-hidden />
                  {moon.name} · {phase.label}
                </div>
              );
            })}

            {visible && (
              <CalendarClock
                campaignId={campaignId}
                calendar={calendar}
                events={events}
                day={selectedAbsDay}
                gm={isStoryteller}
                select={onSelectEvent}
              />
            )}
          </div>
        </details>
      </aside>
    </div>
  );
}

export function CalendarSettings({
  campaignId,
  system,
  calendar,
  onCloseConfig,
}: Pick<WorldCalendarPanelProps, "campaignId" | "system" | "calendar"> & { onCloseConfig: () => void }) {
  const { pushToast } = useToast();
  // Config draft state
  const [draft, setDraft] = useState<WorldCalendarConfig>(calendar);
  const [original] = useState(calendar);
  const stale = JSON.stringify(original) !== JSON.stringify(calendar);
  const [saving, setSaving] = useState(false);

  const handleSaveConfig = async (e: FormEvent) => {
    e.preventDefault();
    if (saving || stale) return;
    setSaving(true);
    try {
      const normalized = normalizeWorldCalendar(draft, system);
      await updateCampaignSettings(campaignId, { worldCalendar: normalized });
      onCloseConfig();
      pushToast({ title: "Calendário do mundo salvo!", variant: "success" });
    } catch (err) {
      pushToast({
        title: "Erro ao salvar calendário",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={() => onCloseConfig()}
      title="Configurar Calendário do Mundo"
      bodyClassName="chrono-settings-body"
      maxWidthClass="max-w-lg"
      frameClassName="chrono-drawer"
      footer={
        <div className="chrono-settings-actions">
          {stale && !saving && (
            <p role="alert">O calendário mudou. Reabra as configurações para usar a versão atual.</p>
          )}
          <button
            type="button"
            onClick={() => setDraft(getDefaultWorldCalendar(system))}
            className="btn-ghost-glass min-h-[44px] rounded-[var(--vvd-radius-sm)] px-3 text-xs font-medium"
          >
            Restaurar padrão do sistema
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onCloseConfig()}
              className="btn-ghost-glass min-h-[44px] rounded-[var(--vvd-radius-sm)] px-4 text-xs font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="world-calendar-form"
              disabled={saving || stale || !draft.name.trim()}
              className="btn-accent min-h-[44px] rounded-[var(--vvd-radius-sm)] px-5 text-xs font-semibold disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar Calendário"}
            </button>
          </div>
        </div>
      }
    >
      <form id="world-calendar-form" onSubmit={handleSaveConfig} className="space-y-4">
        <label className="block text-xs">
          Modelo de calendário
          <select
            className="input-dark mt-1 w-full"
            value=""
            onChange={(e) => {
              if (e.target.value) setDraft(getDefaultWorldCalendar(e.target.value as CampaignSystem));
            }}
          >
            <option value="">Escolher modelo…</option>
            <option value="vtm_v5">Vampiro V5 / V20</option>
            <option value="ordem_paranormal">Ordem Paranormal</option>
            <option value="beyonders">Beyonders</option>
            <option value="assimilacao">Assimilação</option>
            <option value="etmos">Etmos</option>
            <option value="generic">Sistema Livre</option>
          </select>
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs text-[var(--text-secondary)]">
            <span>Nome do Calendário</span>
            <input
              type="text"
              required
              maxLength={100}
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="input-dark w-full rounded-[var(--vvd-radius-sm)] px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-xs text-[var(--text-secondary)]">
            <span>Ano Atual da Campanha</span>
            <input
              type="number"
              value={draft.currentYear}
              onChange={(e) => setDraft({ ...draft, currentYear: Math.trunc(Number(e.target.value) || 0) })}
              className="input-dark font-mono-num w-full rounded-[var(--vvd-radius-sm)] px-3 py-2 text-sm"
            />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs text-[var(--text-secondary)]">
            <span>Mês Atual</span>
            <select
              value={draft.currentMonth}
              onChange={(e) => setDraft({ ...draft, currentMonth: Number(e.target.value) || 0 })}
              className="input-dark w-full rounded-[var(--vvd-radius-sm)] px-3 py-2 text-sm"
            >
              {draft.months.map((m, i) => (
                <option key={`${m.name}-${i}`} value={i}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs text-[var(--text-secondary)]">
            <span>Dia Atual</span>
            <input
              type="number"
              min={1}
              max={100}
              value={draft.currentDay}
              onChange={(e) => setDraft({ ...draft, currentDay: Math.max(1, Number(e.target.value) || 1) })}
              className="input-dark font-mono-num w-full rounded-[var(--vvd-radius-sm)] px-3 py-2 text-sm"
            />
          </label>
        </div>
        <CalendarOptions draft={draft} setDraft={setDraft} />

        <div className="chrono-options">
          <details name="chrono-options">
            <summary>Meses · {draft.months.length}/24</summary>
            <div className="flex justify-end">
              <button
                type="button"
                disabled={draft.months.length >= 24}
                onClick={() =>
                  setDraft({
                    ...draft,
                    months: [...draft.months, { name: `Mês ${draft.months.length + 1}`, days: 30 }],
                  })
                }
                className="btn-ghost-glass inline-flex min-h-11 items-center gap-1 rounded-[var(--vvd-radius-sm)] px-2.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar mês
              </button>
            </div>
            <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
              {draft.months.map((m, idx) => (
                <div key={`month-${idx}`} className="flex items-center gap-2">
                  <input
                    type="text"
                    aria-label={"Nome do mês " + (idx + 1)}
                    maxLength={40}
                    value={m.name}
                    onChange={(e) => {
                      const next = [...draft.months];
                      next[idx] = { ...m, name: e.target.value };
                      setDraft({ ...draft, months: next });
                    }}
                    className="input-dark min-w-0 flex-1 rounded-[var(--vvd-radius-sm)] px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    min={1}
                    max={100}
                    aria-label={"Dias de " + m.name}
                    value={m.days}
                    onChange={(e) => {
                      const next = [...draft.months];
                      next[idx] = { ...m, days: Math.max(1, Math.min(100, Number(e.target.value) || 1)) };
                      setDraft({ ...draft, months: next });
                    }}
                    className="input-dark font-mono-num w-20 rounded-[var(--vvd-radius-sm)] px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    disabled={draft.months.length <= 1}
                    onClick={() => {
                      const next = draft.months.filter((_, i) => i !== idx);
                      setDraft({
                        ...draft,
                        months: next,
                        currentMonth: Math.min(draft.currentMonth, next.length - 1),
                        leapMonth: Math.min(draft.leapMonth ?? 0, next.length - 1),
                      });
                    }}
                    aria-label={`Remover mês ${m.name}`}
                    className="flex size-11 shrink-0 items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] text-[var(--text-muted)] hover:text-rose-300 disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </details>
        </div>
      </form>
    </Modal>
  );
}
