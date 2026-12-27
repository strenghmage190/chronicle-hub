import { dateFromDay, getAbsoluteDay, yearLabel, type HorizontalTimelineInput } from "./worldCalendar";
import type { WorldCalendarConfig } from "@/lib/v5/types";

export function dateRuler(calendar: WorldCalendarConfig, items: HorizontalTimelineInput[]) {
  const first = (year: number) => getAbsoluteDay(calendar, { year, monthIndex: 0, day: 1 });
  const today = getAbsoluteDay(calendar, {
    year: calendar.currentYear,
    monthIndex: calendar.currentMonth,
    day: calendar.currentDay,
  });
  const earliest = items.length ? Math.min(...items.map((item) => item.startIndex)) : today;
  const latest = items.length ? Math.max(...items.map((item) => item.endIndex)) : today;
  const minIndex = first(
    calendar.startYear ?? Math.min(dateFromDay(calendar, earliest).year, calendar.endYear ?? 100000),
  );
  const maxIndex =
    first(
      1 + (calendar.endYear ?? Math.max(dateFromDay(calendar, latest).year, calendar.startYear ?? -100000)),
    ) - 1;
  const span = Math.max(1, maxIndex - minIndex);
  const start = dateFromDay(calendar, minIndex);
  const end = dateFromDay(calendar, maxIndex);
  const years = end.year - start.year + 1;
  const months = years * calendar.months.length;
  const precision = calendar.precision ?? "day";
  const ticks: number[] = [];
  if (years > 2 || precision === "year") {
    const step = Math.max(1, Math.ceil((years - 1) / 5));
    for (let year = start.year; year <= end.year; year += step) ticks.push(first(year));
  } else if (span > 60 || precision === "month") {
    const step = Math.max(1, Math.ceil(months / 6));
    for (let i = 0; i < months; i += step)
      ticks.push(
        getAbsoluteDay(calendar, {
          year: start.year + Math.floor(i / calendar.months.length),
          monthIndex: i % calendar.months.length,
          day: 1,
        }),
      );
  } else {
    for (let i = minIndex; i <= maxIndex; i += Math.ceil(span / 5)) ticks.push(i);
  }
  function snap(index: number) {
    const date = dateFromDay(calendar, index);
    if (precision !== "day") date.day = 1;
    if (precision === "year") date.monthIndex = 0;
    return getAbsoluteDay(calendar, date);
  }
  function label(index: number) {
    const date = dateFromDay(calendar, index);
    if (years > 2 || precision === "year") return yearLabel(calendar, date.year);
    const month = calendar.months[date.monthIndex].name.slice(0, 3);
    return span > 60 || precision === "month" ? month + " " + date.year : date.day + " " + month;
  }
  return { minIndex, maxIndex, span, ticks, snap, label };
}
