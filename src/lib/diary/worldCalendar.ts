import type { CampaignSystem } from "@/lib/systems/types";
import type {
  TimelineEvent,
  CalendarBanner,
  WorldCalendarConfig,
  WorldCalendarEra,
  WorldCalendarMonth,
} from "@/lib/v5/types";

export interface WorldDateInput {
  year: number;
  monthIndex: number;
  day: number;
}

export interface MoonPhaseInfo {
  index: number;
  label: string;
  illumination: number;
}

export interface TimelineEraSpan {
  era: string;
  color: string | null;
  colorIndex: number;
  minIndex: number;
  maxIndex: number;
  count: number;
}

export interface HorizontalTimelineInput {
  id: string;
  kind: "session" | "event";
  title: string;
  era: string;
  startIndex: number;
  endIndex: number;
  isVisible: boolean;
}

export interface PackedTimelineItem<T extends HorizontalTimelineInput> {
  item: T;
  lane: number;
}

const GREGORIAN_MONTHS: WorldCalendarMonth[] = [
  { name: "Janeiro", days: 31 },
  { name: "Fevereiro", days: 28 },
  { name: "Março", days: 31 },
  { name: "Abril", days: 30 },
  { name: "Maio", days: 31 },
  { name: "Junho", days: 30 },
  { name: "Julho", days: 31 },
  { name: "Agosto", days: 31 },
  { name: "Setembro", days: 30 },
  { name: "Outubro", days: 31 },
  { name: "Novembro", days: 30 },
  { name: "Dezembro", days: 31 },
];

const PT_WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function getDefaultWorldCalendar(system?: CampaignSystem): WorldCalendarConfig {
  if (system === "vtm_v5" || system === "vtm_v20") {
    return {
      name: "Calendário das Noites",
      currentYear: 2026,
      currentMonth: 9,
      currentDay: 14,
      weekDays: [...PT_WEEKDAYS],
      months: GREGORIAN_MONTHS.map((m) => ({ ...m })),
      eras: [
        { id: "era-antiga", name: "Noites Antigas", startYear: 1400 },
        { id: "era-moderna", name: "Noites Modernas", startYear: 1990 },
      ],
      moonCycleDays: 28,
      moonName: "Ciclo Lunar",
    };
  }

  if (system === "ordem_paranormal") {
    return {
      name: "Calendário Operacional",
      currentYear: 2026,
      currentMonth: 0,
      currentDay: 1,
      weekDays: [...PT_WEEKDAYS],
      months: GREGORIAN_MONTHS.map((m) => ({ ...m })),
      eras: [{ id: "era-ordo", name: "Arquivo Ativo", startYear: 2020 }],
      moonCycleDays: null,
      moonName: "",
    };
  }

  if (system === "beyonders") {
    return {
      name: "Calendário da Quinta Época",
      currentYear: 1349,
      currentMonth: 5,
      currentDay: 28,
      weekDays: [...PT_WEEKDAYS],
      months: GREGORIAN_MONTHS.map((m) => ({ ...m })),
      eras: [
        { id: "era-4", name: "Quarta Época", startYear: 0 },
        { id: "era-5", name: "Quinta Época", startYear: 1 },
      ],
      moonCycleDays: 28,
      moonName: "Lua Carmesim",
    };
  }

  if (system === "assimilacao") {
    return {
      name: "Ciclo Pós-Colapso",
      currentYear: 12,
      currentMonth: 0,
      currentDay: 1,
      weekDays: ["Dia 1", "Dia 2", "Dia 3", "Dia 4", "Dia 5", "Dia 6", "Dia 7"],
      months: [
        { name: "Brotamento", days: 30 },
        { name: "Seca Rubra", days: 30 },
        { name: "Esporos", days: 30 },
        { name: "Inverno Cinzento", days: 30 },
      ],
      eras: [
        { id: "era-colapso", name: "Colapso", startYear: 0 },
        { id: "era-refugios", name: "Era dos Refúgios", startYear: 5 },
      ],
      moonCycleDays: 28,
      moonName: "Ciclo de Maré",
    };
  }

  if (system === "etmos") {
    return {
      name: "Calendário de Brasilis",
      currentYear: 2026,
      currentMonth: 0,
      currentDay: 1,
      weekDays: [...PT_WEEKDAYS],
      months: GREGORIAN_MONTHS.map((m) => ({ ...m })),
      eras: [{ id: "era-brasilis", name: "Crônica Atual", startYear: 2024 }],
      moonCycleDays: 28,
      moonName: "Lua & Maré",
    };
  }

  return {
    name: "Calendário do Mundo",
    currentYear: 1,
    currentMonth: 0,
    currentDay: 1,
    weekDays: [...PT_WEEKDAYS],
    months: GREGORIAN_MONTHS.map((m) => ({ ...m })),
    eras: [{ id: "era-1", name: "Era Atual", startYear: 1 }],
    moonCycleDays: 28,
    moonName: "Ciclo Lunar",
  };
}

export function normalizeWorldCalendar(
  raw: Partial<WorldCalendarConfig> | null | undefined,
  system?: CampaignSystem
): WorldCalendarConfig {
  const fallback = getDefaultWorldCalendar(system);
  if (!raw || typeof raw !== "object") return fallback;

  const months =
    Array.isArray(raw.months) && raw.months.length > 0
      ? raw.months.slice(0, 24).map((m, idx) => ({
          name: String(m?.name || `Mês ${idx + 1}`).trim().slice(0, 40) || `Mês ${idx + 1}`,
          days: Math.max(1, Math.min(100, Math.trunc(Number(m?.days) || 30))),
        }))
      : fallback.months;

  const weekDays =
    Array.isArray(raw.weekDays) && raw.weekDays.length > 0
      ? raw.weekDays
          .slice(0, 14)
          .map((d, idx) => String(d || `D${idx + 1}`).trim().slice(0, 16) || `D${idx + 1}`)
      : fallback.weekDays;

  const eras: WorldCalendarEra[] = Array.isArray(raw.eras)
    ? raw.eras.slice(0, 20).map((e, idx) => ({
        id: String(e?.id || `era-${idx + 1}`).trim().slice(0, 40) || `era-${idx + 1}`,
        name: String(e?.name || `Era ${idx + 1}`).trim().slice(0, 60) || `Era ${idx + 1}`,
        startYear: Math.max(-100000, Math.min(100000, Math.trunc(Number(e?.startYear) || 0))),
        ...(typeof e?.color === "string" && e.color.trim()
          ? { color: e.color.trim().slice(0, 32) }
          : {}),
      }))
    : fallback.eras;

  const currentMonth = Math.max(
    0,
    Math.min(months.length - 1, Math.trunc(Number(raw.currentMonth ?? fallback.currentMonth)))
  );
  const currentYear = bounded(raw.currentYear ?? fallback.currentYear, -100000, 100000);
  const leapEvery = bounded(raw.leapEvery, 0, 1000);
  const leapMonth = bounded(raw.leapMonth, 0, months.length - 1);
  const maxDay = monthLength({ months, leapEvery, leapMonth }, currentYear, currentMonth);
  const currentDay = bounded(raw.currentDay ?? fallback.currentDay, 1, maxDay);
  const startYear = raw.startYear == null ? null : bounded(raw.startYear, -100000, 100000);
  const endYear = raw.endYear == null ? null : bounded(raw.endYear, startYear ?? -100000, 100000);
  const moons = Array.isArray(raw.moons) ? raw.moons.slice(0, 8).map(m => ({
    name: String(m?.name || "Lua").trim().slice(0, 60),
    cycle: Math.max(1, Math.min(365, Number(m?.cycle) || 28)),
    shift: bounded(m?.shift, -365, 365),
    fullOnly: m?.fullOnly === true,
  })) : undefined;
  return {
    name: String(raw.name || fallback.name).trim().slice(0, 100) || fallback.name,
    currentYear, leapEvery, leapMonth, startYear, endYear,
    firstSeason: raw.firstSeason && ["winter","spring","summer","autumn"].includes(raw.firstSeason) ? raw.firstSeason : "off",
    eclipseEvery: bounded(raw.eclipseEvery,0,1000),
    beforeZero: String(raw.beforeZero ?? "").slice(0, 30),
    afterZero: String(raw.afterZero ?? "").slice(0, 30),
    hoursPerDay: bounded(raw.hoursPerDay ?? 24, 1, 100),
    currentHour: bounded(raw.currentHour,0,bounded(raw.hoursPerDay??24,1,100)-1),
    climate: raw.climate && ["polar","desert","tropical"].includes(raw.climate)?raw.climate:"temperate",
    seasonNames: Array.isArray(raw.seasonNames)?raw.seasonNames.slice(0,4).map(s=>String(s??"").trim().slice(0,30)):[],
    resetWeek: raw.resetWeek === true,
    precision: raw.precision === "year" || raw.precision === "month" ? raw.precision : "day",
    banners: Array.isArray(raw.banners) ? raw.banners.slice(0, 20).map(cleanBanner) : [],
    ...(moons && { moons }),
    currentMonth,
    currentDay,
    weekDays,
    months,
    eras,
    moonCycleDays:
      raw.moonCycleDays === null
        ? null
        : typeof raw.moonCycleDays === "number" && Number.isFinite(raw.moonCycleDays)
          ? Math.max(1, Math.min(365, Math.trunc(raw.moonCycleDays)))
          : fallback.moonCycleDays ?? null,
    moonName:
      typeof raw.moonName === "string"
        ? raw.moonName.trim().slice(0, 60)
        : fallback.moonName ?? "",
  };
}

export function getYearLengthDays(config: WorldCalendarConfig): number {
  return config.months.reduce((sum, m) => sum + Math.max(1, m.days), 0);
}

function bounded(value: unknown, min: number, max: number) {
  return Math.max(min, Math.min(max, Math.trunc(Number(value) || 0)));
}

function cleanBanner(b: CalendarBanner, index: number): CalendarBanner {
  return {
    id: String(b?.id || index).slice(0, 40),
    name: String(b?.name || "Faixa").slice(0, 60),
    color: /^#[0-9a-f]{6}$/i.test(b?.color) ? b.color : "#b48347",
    shape: ["plain", "pennant", "scallop", "ribbon"].includes(b?.shape) ? b.shape : "plain",
    pattern: ["stripes", "dots", "cross", "grid", "checker", "image"].includes(b?.pattern) ? b.pattern : "plain",
    image: typeof b?.image === "string" && /^(https:\/\/|\/images\/)/.test(b.image) ? b.image.slice(0, 1500) : "",
  };
}

export function calendarMoons(config: WorldCalendarConfig) {
  return config.moons ?? (config.moonCycleDays
    ? [{ name: config.moonName || "Lua", cycle: config.moonCycleDays, shift: 0, fullOnly: false }]
    : []);
}

export function monthLength(config: Pick<WorldCalendarConfig, "months" | "leapEvery" | "leapMonth">, year: number, month: number) {
  const leap = config.leapEvery && year % config.leapEvery === 0 && month === config.leapMonth;
  return Math.min(100, (config.months[month]?.days ?? 30) + (leap ? 1 : 0));
}

export function getAbsoluteDay(config: WorldCalendarConfig, date: WorldDateInput): number {
  // Count leap days before the year, including year zero when moving forward.
  const leaps = config.leapEvery && config.months[config.leapMonth ?? 0]?.days < 100 ? Math.ceil(date.year / config.leapEvery) : 0;
  let days = date.year * getYearLengthDays(config) + leaps;
  const month = bounded(date.monthIndex, 0, config.months.length - 1);
  for (let i = 0; i < month; i++) days += monthLength(config, date.year, i);
  return days + bounded(date.day, 1, monthLength(config, date.year, month)) - 1;
}

export function dateFromDay(config: WorldCalendarConfig, day: number): WorldDateInput {
  let low = -100000;
  let high = 100001;
  while (high - low > 1) {
    const year = Math.floor((low + high) / 2);
    if (getAbsoluteDay(config, { year, monthIndex: 0, day: 1 }) <= day) low = year;
    else high = year;
  }
  let remaining = day - getAbsoluteDay(config, { year: low, monthIndex: 0, day: 1 });
  let monthIndex = 0;
  while (monthIndex < config.months.length - 1 && remaining >= monthLength(config, low, monthIndex)) {
    remaining -= monthLength(config, low, monthIndex++);
  }
  return { year: low, monthIndex, day: bounded(remaining + 1, 1, monthLength(config, low, monthIndex)) };
}

export function eventDate(config: WorldCalendarConfig, event: Pick<TimelineEvent, "calendarYear" | "calendarMonth" | "calendarDay">) {
  const { calendarYear: year, calendarMonth: monthIndex, calendarDay: day } = event;
  if (year == null || monthIndex == null || day == null || !config.months[monthIndex] ||
      day < 1 || day > monthLength(config, year, monthIndex)) return null;
  return { year, monthIndex, day };
}

export function yearLabel(config: WorldCalendarConfig, year: number) {
  const suffix = year < 0 ? config.beforeZero : config.afterZero;
  return suffix ? Math.abs(year) + " " + suffix : "Ano " + year;
}

export function getMoonPhase(config: WorldCalendarConfig, absoluteDay: number): MoonPhaseInfo | null {
  if (!config.moonCycleDays || config.moonCycleDays <= 0) return null;
  const cycle = config.moonCycleDays;
  const mod = ((absoluteDay % cycle) + cycle) % cycle;
  const ratio = mod / cycle;
  if (ratio < 0.125 || ratio >= 0.875) {
    return { index: 0, label: "Lua Nova", illumination: 0.05 };
  }
  if (ratio < 0.375) {
    return { index: 1, label: "Quarto Crescente", illumination: 0.5 };
  }
  if (ratio < 0.625) {
    return { index: 2, label: "Lua Cheia", illumination: 1 };
  }
  return { index: 3, label: "Quarto Minguante", illumination: 0.5 };
}

export function formatWorldDate(config: WorldCalendarConfig, date: WorldDateInput): string {
  const month = config.months[date.monthIndex];
  const monthName = month?.name ?? `Mês ${date.monthIndex + 1}`;
  return `${date.day} de ${monthName} · ${yearLabel(config, date.year)}`;
}

export function computeEraSpans(events: TimelineEvent[]): TimelineEraSpan[] {
  if (events.length === 0) return [];
  const sorted = [...events].sort((a, b) => a.orderIndex - b.orderIndex);
  const byEra = new Map<string, TimelineEraSpan>();
  let colorCursor = 0;

  for (const ev of sorted) {
    const eraName = ev.era.trim() || "Era Atual";
    const end =
      typeof ev.endOrderIndex === "number" && ev.endOrderIndex >= ev.orderIndex
        ? ev.endOrderIndex
        : ev.orderIndex;
    const existing = byEra.get(eraName);
    if (!existing) {
      byEra.set(eraName, {
        era: eraName,
        color: ev.eraColor?.trim() || null,
        colorIndex: (colorCursor % 5) + 1,
        minIndex: ev.orderIndex,
        maxIndex: end,
        count: 1,
      });
      colorCursor += 1;
    } else {
      existing.minIndex = Math.min(existing.minIndex, ev.orderIndex);
      existing.maxIndex = Math.max(existing.maxIndex, end);
      existing.count += 1;
      if (!existing.color && ev.eraColor?.trim()) {
        existing.color = ev.eraColor.trim();
      }
    }
  }

  return Array.from(byEra.values()).sort((a, b) => a.minIndex - b.minIndex);
}

export function packTimelineTracks<T extends HorizontalTimelineInput>(
  items: T[],
  minSpanWidth = 8
): {
  packed: PackedTimelineItem<T>[];
  laneCount: number;
  minIndex: number;
  maxIndex: number;
} {
  if (items.length === 0) {
    return { packed: [], laneCount: 0, minIndex: 0, maxIndex: 100 };
  }

  const sorted = [...items].sort((a, b) => a.startIndex - b.startIndex);
  const laneEnds: number[] = [];
  const packed: PackedTimelineItem<T>[] = [];
  let minIndex = sorted[0].startIndex;
  let maxIndex = Math.max(sorted[0].endIndex, sorted[0].startIndex + minSpanWidth);

  for (const item of sorted) {
    const effectiveEnd = Math.max(item.endIndex, item.startIndex + minSpanWidth);
    minIndex = Math.min(minIndex, item.startIndex);
    maxIndex = Math.max(maxIndex, effectiveEnd);

    let assignedLane = -1;
    for (let i = 0; i < laneEnds.length; i += 1) {
      if (item.startIndex >= laneEnds[i]) {
        assignedLane = i;
        laneEnds[i] = effectiveEnd;
        break;
      }
    }
    if (assignedLane === -1) {
      assignedLane = laneEnds.length;
      laneEnds.push(effectiveEnd);
    }
    packed.push({ item, lane: assignedLane });
  }

  return {
    packed,
    laneCount: laneEnds.length,
    minIndex,
    maxIndex,
  };
}

// Only the latest start before this month and a start inside it can extend the covered days.
export function occurrenceDays(calendar: WorldCalendarConfig, item: Pick<TimelineEvent,
  "calendarYear" | "calendarMonth" | "calendarDay" | "repeat" | "durationDays">, year: number, monthIndex: number) {
  const date = eventDate(calendar, item);
  if (!date) return [];
  const first = getAbsoluteDay(calendar, { year, monthIndex, day: 1 });
  const length = monthLength(calendar, year, monthIndex);
  const count = calendar.months.length;
  const origin = date.year * count + date.monthIndex;
  const current = year * count + monthIndex;
  if (current < origin) return [];
  const step = item.repeat === "yearly" ? count : item.repeat === "monthly" ? 1 : 0;
  const last = step ? origin + Math.floor((current - origin) / step) * step : origin;
  const days = new Set<number>();
  for (const index of step && last > origin ? [last - step, last] : [last]) {
    const y = Math.floor(index / count);
    const m = index - y * count;
    const start = getAbsoluteDay(calendar, {year:y, monthIndex:m, day:date.day}) - first + 1;
    const end = Math.min(length, start + (item.durationDays ?? 0));
    for (let i = Math.max(1,start); i <= end; i++) days.add(i);
  }
  return [...days];
}

export function skyForDate(calendar: WorldCalendarConfig, date: WorldDateInput) {
  const absolute = getAbsoluteDay(calendar,date);
  const seasons = ["Primavera","Verão","Outono","Inverno"];
  const offset = ["spring","summer","autumn","winter"].indexOf(calendar.firstSeason ?? "off");
  const first = (year:number) => getAbsoluteDay(calendar,{year,monthIndex:0,day:1});
  const day = absolute - first(date.year);
  const quarter = Math.floor(4 * day / (first(date.year+1) - first(date.year)));
  const index=(offset+quarter)%4;
  const season = offset < 0 ? null : calendar.seasonNames?.[index] || seasons[index];
  const moon = calendarMoons(calendar)[0];
  let eclipse: string | null = null;
  // Fictional alignments, anchored at day zero plus the offset of the primary moon.
  if (moon && moon.cycle >= 2 && calendar.eclipseEvery) {
    const elapsed = absolute - moon.shift;
    const period = calendar.eclipseEvery * moon.cycle;
    const aligns = (phase:number) => Math.round(Math.round((elapsed-phase)/period)*period+phase) === elapsed;
    if (aligns(0)) eclipse = "Eclipse solar";
    else if (aligns(moon.cycle/2)) eclipse = "Eclipse lunar";
  }
  return {season,eclipse};
}
