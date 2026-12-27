import { useState, useEffect, useCallback } from "react";
import { Clock3, Sunrise, Sunset } from "lucide-react";
import { advanceHour } from "@/lib/firebase/narrative";
import { forecast, nextOccurrence, todayOf } from "@/lib/diary/narrative";
import { getAbsoluteDay, dateFromDay, occurrenceDays, formatWorldDate } from "@/lib/diary/worldCalendar";
import type { TimelineEvent, SessionEntry, WorldCalendarConfig } from "@/lib/v5/types";

type Props = { calendar: WorldCalendarConfig; day: number; events: TimelineEvent[] };
export function CalendarClock({
  calendar,
  day,
  events,
  campaignId,
  gm,
  select,
}: Props & { campaignId: string; gm: boolean; select: (e: TimelineEvent) => void }) {
  const [running, run] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, fail] = useState(false);
  const advance = useCallback(async () => {
    setBusy(true);
    fail(false);
    try {
      await advanceHour(campaignId, calendar);
    } catch {
      run(false);
      fail(true);
    } finally {
      setBusy(false);
    }
  }, [campaignId, calendar]);
  useEffect(() => {
    if (!running || busy || !gm) return;
    const timer = window.setTimeout(() => {
      if (document.visibilityState === "visible") void advance();
      else run(false);
    }, 60000);
    return () => window.clearTimeout(timer);
  }, [running, busy, gm, advance]);
  const sky = forecast(calendar, day);
  const today = getAbsoluteDay(calendar, todayOf(calendar));
  const next = events
    .flatMap((event) => {
      const date = nextOccurrence(calendar, event, today);
      return date == null || event.branch ? [] : [{ event, days: date - today }];
    })
    .sort((a, b) => a.days - b.days)[0];
  return (
    <div className="chrono-weather">
      <div>
        <strong>
          {sky.weather} · {sky.temperature} °C
        </strong>
        <span title="Nascer do sol">
          <Sunrise size={16} />
          {sky.sunrise}h
        </span>
        <span title="Pôr do sol">
          <Sunset size={16} />
          {sky.sunset}h
        </span>
      </div>
      <div>
        <Clock3 size={16} /> Agora · {calendar.currentHour ?? 0}h
        {gm && (
          <>
            <button type="button" disabled={busy} onClick={advance}>
              +1 h
            </button>
            <button type="button" aria-pressed={running} onClick={() => run(!running)}>
              {running ? "Pausar" : "1 h/min"}
            </button>
          </>
        )}
      </div>
      {error && <p role="alert">O relógio parou. Confira as permissões da mesa.</p>}
      {next && (
        <button className="w-full text-left" type="button" onClick={() => select(next.event)}>
          {next.days ? "Em " + next.days + (next.days === 1 ? " dia" : " dias") : "Hoje"} · {next.event.title}
        </button>
      )}
    </div>
  );
}

export function CalendarOverview({
  calendar,
  day,
  events,
  sessions,
  yearly,
  choose,
}: Props & {
  sessions: SessionEntry[];
  yearly: boolean;
  choose: (date: ReturnType<typeof dateFromDay>) => void;
}) {
  const date = dateFromDay(calendar, day);
  const week = calendar.weekDays.length;
  const start = day - ((((calendar.resetWeek ? date.day - 1 : day) % week) + week) % week);
  return (
    <div className="chrono-overview">
      {Array.from({ length: yearly ? calendar.months.length : week }, (_, i) => {
        const target = yearly ? { year: date.year, monthIndex: i, day: 1 } : dateFromDay(calendar, start + i);
        if (
          !yearly &&
          (getAbsoluteDay(calendar, target) !== start + i ||
            (calendar.resetWeek && target.monthIndex !== date.monthIndex))
        )
          return null;
        const found = [...events, ...sessions].filter((e) => {
          const days = occurrenceDays(calendar, e, target.year, target.monthIndex);
          return yearly ? days.length > 0 : days.includes(target.day);
        });
        return (
          <button
            key={i}
            type="button"
            aria-pressed={yearly ? date.monthIndex === i : day === start + i}
            onClick={() => choose(target)}
          >
            <strong>
              {yearly
                ? calendar.months[i].name
                : calendar.weekDays[i] + " · " + formatWorldDate(calendar, target)}
            </strong>
            {found.slice(0, 3).map((e) => (
              <span key={e.id}>
                {"significance" in e && e.significance === "holiday" ? "✦ " : ""}
                {e.title}
              </span>
            ))}
            {found.length > 3 && <small>+{found.length - 3} marcos</small>}
          </button>
        );
      })}
    </div>
  );
}
