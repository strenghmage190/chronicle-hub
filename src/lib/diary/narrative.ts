import {
  dateFromDay,
  eventDate,
  getAbsoluteDay,
  monthLength,
  skyForDate,
  type WorldDateInput,
} from "./worldCalendar";
import type { TimelineEvent, WorldCalendarConfig } from "@/lib/v5/types";

export const todayOf = (c: WorldCalendarConfig) => ({
  year: c.currentYear,
  monthIndex: c.currentMonth,
  day: c.currentDay,
});
export function ageAt(birth: WorldDateInput, date: WorldDateInput) {
  return (
    date.year -
    birth.year -
    Number(
      date.monthIndex < birth.monthIndex || (date.monthIndex === birth.monthIndex && date.day < birth.day),
    )
  );
}
export function stepHour(c: WorldCalendarConfig) {
  const hour = (c.currentHour ?? 0) + 1;
  const midnight = hour >= (c.hoursPerDay ?? 24);
  const day = getAbsoluteDay(c, todayOf(c)) + Number(midnight);
  const next = dateFromDay(c, day);
  if (getAbsoluteDay(c, next) !== day) throw Error("Fim do calendário");
  return {
    currentYear: next.year,
    currentMonth: next.monthIndex,
    currentDay: next.day,
    currentHour: midnight ? 0 : hour,
  };
}
export function nextOccurrence(
  c: WorldCalendarConfig,
  event: Pick<TimelineEvent, "calendarYear" | "calendarMonth" | "calendarDay" | "repeat">,
  today: number,
) {
  const date = eventDate(c, event);
  if (!date) return null;
  const first = getAbsoluteDay(c, date);
  if (first >= today) return first;
  const size = c.months.length;
  const interval = event.repeat === "yearly" ? size : event.repeat === "monthly" ? 1 : 0;
  if (!interval) return null;
  const now = dateFromDay(c, today);
  const start = date.year * size + date.monthIndex;
  let i = start + Math.floor((now.year * size + now.monthIndex - start) / interval) * interval;
  for (let attempt = 0; attempt < 2; attempt++, i += interval) {
    const year = Math.floor(i / size);
    if (year > 100000) return null;
    const next = getAbsoluteDay(c, { year, monthIndex: i - size * year, day: date.day });
    if (next >= today) return next;
  }
  return null;
}
export function forecast(c: WorldCalendarConfig, day: number) {
  const date = dateFromDay(c, day);
  const start = getAbsoluteDay(c, { year: date.year, monthIndex: 0, day: 1 });
  const end = getAbsoluteDay(c, { year: date.year + 1, monthIndex: 0, day: 1 });
  const offset = ["spring", "summer", "autumn", "winter"].indexOf(c.firstSeason ?? "off");
  const year = (day - start) / (end - start);
  const heat = offset < 0 ? 0 : Math.sin(2 * Math.PI * (year + offset / 4 - 0.125));
  const hours = c.hoursPerDay ?? 24;
  const sunrise = Math.round(hours * (0.25 - 0.08 * heat));
  const roll = Math.abs(Math.imul(day + 987, 1664525) + 1013904223) % 101;
  const climate = c.climate ?? "temperate";
  const temperature = Math.round(
    { temperate: 16, tropical: 26, polar: -8, desert: 31 }[climate] + heat * 10 + (roll % 9) - 4,
  );
  const wet = roll < { temperate: 30, tropical: 48, polar: 20, desert: 6 }[climate];
  const weather = wet
    ? temperature < 1
      ? "Neve"
      : roll < 5
        ? "Tempestade"
        : "Chuva"
    : roll > 80
      ? "Névoa"
      : roll > 58
        ? "Nublado"
        : "Céu limpo";
  return {
    weather,
    temperature,
    sunrise,
    sunset: Math.min(hours - 1, hours - sunrise),
    ...skyForDate(c, date),
  };
}

export type TimeScale = "century" | "year" | "month" | "day";
export function timeWindow(c: WorldCalendarConfig, center: number, scale: TimeScale) {
  const date = dateFromDay(c, center);
  const year = scale === "century" ? Math.min(99901, Math.max(-100000, date.year - 50)) : date.year;
  const monthIndex = scale === "month" ? date.monthIndex : 0;
  const minIndex = scale === "day" ? center : getAbsoluteDay(c, { year, monthIndex, day: 1 });
  const span =
    scale === "day"
      ? 1
      : scale === "month"
        ? monthLength(c, year, monthIndex)
        : getAbsoluteDay(c, { year: year + (scale === "century" ? 100 : 1), monthIndex: 0, day: 1 }) -
          minIndex;
  const ticks: number[] = [];
  const count =
    scale === "day"
      ? (c.hoursPerDay ?? 24)
      : scale === "year"
        ? c.months.length
        : scale === "month"
          ? span
          : 100;
  for (let i = 0; i < count; i += Math.ceil(count / 6)) {
    ticks.push(
      scale === "century"
        ? getAbsoluteDay(c, { year: year + i, monthIndex: 0, day: 1 })
        : scale === "year"
          ? getAbsoluteDay(c, { year, monthIndex: i, day: 1 })
          : minIndex + (span * i) / count,
    );
  }
  function label(value: number) {
    const d = dateFromDay(c, Math.floor(value));
    return scale === "day"
      ? Math.round((value - minIndex) * count) + "h"
      : scale === "century"
        ? String(d.year)
        : scale === "year"
          ? c.months[d.monthIndex].name.slice(0, 4)
          : String(d.day);
  }
  return {
    minIndex,
    maxIndex: minIndex + span,
    span,
    ticks,
    label,
    snap: (v: number) => Math.min(minIndex + span - 1, Math.max(minIndex, Math.floor(v))),
  };
}
