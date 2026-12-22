import type { CampaignSystem } from "@/lib/systems/types";
import type {
  TimelineEvent,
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
  const maxDay = months[currentMonth]?.days ?? 30;
  const currentDay = Math.max(
    1,
    Math.min(maxDay, Math.trunc(Number(raw.currentDay ?? fallback.currentDay) || 1))
  );

  return {
    name: String(raw.name || fallback.name).trim().slice(0, 100) || fallback.name,
    currentYear: Math.max(
      -100000,
      Math.min(100000, Math.trunc(Number(raw.currentYear ?? fallback.currentYear)))
    ),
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

export function getAbsoluteDay(config: WorldCalendarConfig, date: WorldDateInput): number {
  const yearDays = getYearLengthDays(config);
  const monthIdx = Math.max(0, Math.min(config.months.length - 1, date.monthIndex));
  let daysBeforeMonth = 0;
  for (let i = 0; i < monthIdx; i += 1) {
    daysBeforeMonth += config.months[i]?.days ?? 30;
  }
  const dayInMonth = Math.max(1, Math.min(config.months[monthIdx]?.days ?? 30, date.day));
  return date.year * yearDays + daysBeforeMonth + (dayInMonth - 1);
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
  return `${date.day} de ${monthName} · Ano ${date.year}`;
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
