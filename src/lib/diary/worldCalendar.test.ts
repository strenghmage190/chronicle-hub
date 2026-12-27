import { dateRuler } from "./dateRuler";
import { describe, expect, it } from "vitest";
import type { TimelineEvent } from "@/lib/v5/types";
import {
  skyForDate, computeEraSpans, occurrenceDays,
  formatWorldDate,
  getAbsoluteDay,
  dateFromDay,
  monthLength,
  getDefaultWorldCalendar,
  getMoonPhase,
  normalizeWorldCalendar,
  packTimelineTracks,
} from "./worldCalendar";

function makeEvent(partial: Partial<TimelineEvent>): TimelineEvent {
  return {
    id: partial.id ?? "ev-1",
    campaignId: "c-1",
    era: partial.era ?? "Era Atual",
    orderIndex: partial.orderIndex ?? 10,
    endOrderIndex: partial.endOrderIndex ?? null,
    eraColor: partial.eraColor ?? null,
    inGameDate: partial.inGameDate ?? "",
    title: partial.title ?? "Evento",
    eventType: partial.eventType ?? "milestone",
    summary: partial.summary ?? "",
    linkedNpcIds: [],
    linkedLocationIds: [],
    linkedFactionIds: [],
    isVisible: partial.isVisible ?? true,
  };
}

describe("worldCalendar", () => {
  it("preserva dias, anos negativos, ano zero e intercalação nas duas direções", () => {
    const cal = normalizeWorldCalendar({
      leapEvery: 4, leapMonth: 1, currentYear: 0, currentMonth: 1, currentDay: 29,
      months: [{ name: "A", days: 31 }, { name: "B", days: 28 }],
      resetWeek: false, moons: [], moonCycleDays: null,
    });
    expect(cal.currentDay).toBe(29);
    expect(cal.moons).toEqual([]);
    for (const year of [-100000, -4, -1, 0, 1, 4, 100000]) {
      const date = { year, monthIndex: 1, day: year % 4 === 0 ? 29 : 28 };
      expect(monthLength(cal, year, 1)).toBe(date.day);
      expect(dateFromDay(cal, getAbsoluteDay(cal, date))).toEqual(date);
    }
  });
  it("alinha a régua aos limites e à precisão configurada", () => {
    const cal = normalizeWorldCalendar({ startYear: -2, endYear: 2, precision: "year" });
    const ruler = dateRuler(cal, []);
    expect(dateFromDay(cal, ruler.minIndex).year).toBe(-2);
    expect(dateFromDay(cal, ruler.maxIndex).year).toBe(2);
    expect(ruler.snap(17)).toBe(0);
    expect(ruler.ticks.map(ruler.label)).toContain("Ano 0");
  });

  it("fornece presets coerentes e fallback seguro para campanhas antigas", () => {
    const assim = getDefaultWorldCalendar("assimilacao");
    expect(assim.months).toHaveLength(4);
    expect(normalizeWorldCalendar(undefined, "vtm_v5").name).toBe("Calendário das Noites");
    expect(normalizeWorldCalendar({ currentDay: 999 }, "etmos").currentDay).toBeLessThanOrEqual(31);
  });

  it("calcula dia absoluto, fase lunar e formatação pt-BR", () => {
    const cal = getDefaultWorldCalendar("beyonders");
    const day0 = getAbsoluteDay(cal, { year: 1349, monthIndex: 0, day: 1 });
    const day14 = getAbsoluteDay(cal, { year: 1349, monthIndex: 0, day: 15 });

    expect(day14 - day0).toBe(14);
    expect(getMoonPhase(cal, 0)?.label).toBe("Lua Nova");
    expect(getMoonPhase(cal, 14)?.label).toBe("Lua Cheia");
    expect(formatWorldDate(cal, { year: 1349, monthIndex: 5, day: 28 })).toBe(
      "28 de Junho · Ano 1349"
    );
  });

  it("agrupa faixas de eras corretamente e respeita endOrderIndex", () => {
    const spans = computeEraSpans([
      makeEvent({ id: "1", era: "Gênese", orderIndex: 0, endOrderIndex: 15 }),
      makeEvent({ id: "2", era: "Gênese", orderIndex: 10 }),
      makeEvent({ id: "3", era: "Queda", orderIndex: 30, eraColor: "#9e1b32" }),
    ]);

    expect(spans).toHaveLength(2);
    expect(spans[0]).toMatchObject({ era: "Gênese", minIndex: 0, maxIndex: 15, count: 2 });
    expect(spans[1]).toMatchObject({ era: "Queda", color: "#9e1b32", minIndex: 30 });
  });

  it("empilha pílulas sem colisão horizontal em packTimelineTracks", () => {
    const { packed, laneCount } = packTimelineTracks(
      [
        { id: "a", kind: "event", title: "A", era: "E1", startIndex: 10, endIndex: 15, isVisible: true },
        { id: "b", kind: "event", title: "B", era: "E1", startIndex: 12, endIndex: 14, isVisible: true },
        { id: "c", kind: "session", title: "C", era: "E1", startIndex: 30, endIndex: 30, isVisible: true },
      ],
      8
    );

    expect(laneCount).toBe(2);
    expect(packed.find((p) => p.item.id === "a")?.lane).toBe(0);
    expect(packed.find((p) => p.item.id === "b")?.lane).toBe(1);
    expect(packed.find((p) => p.item.id === "c")?.lane).toBe(0);
  });

  it("retorna vazio seguro quando não há itens", () => {
    expect(packTimelineTracks([])).toEqual({
      packed: [],
      laneCount: 0,
      minIndex: 0,
      maxIndex: 100,
    });
  });
});

it("preserva o limite de 100 dias e a virada do ano em um mês bissexto cheio", () => {
  const calendar = normalizeWorldCalendar({
    ...getDefaultWorldCalendar(), months: [{name: "Sol", days: 100}], leapEvery: 4, leapMonth: 0,
  });
  expect(monthLength(calendar, 0, 0)).toBe(100);
  expect(dateFromDay(calendar, 100)).toEqual({year: 1, monthIndex: 0, day: 1});
});

it("projeta festas sem duplicar marcos em meses curtos e respeita o início", () => {
  const c = normalizeWorldCalendar({...getDefaultWorldCalendar(), months:[{name:"A",days:30},{name:"B",days:20}]});
  const ev = makeEvent({});
  Object.assign(ev,{calendarYear:0,calendarMonth:0,calendarDay:30,durationDays:2,repeat:"monthly"});
  expect(occurrenceDays(c,ev,-1,1)).toEqual([]);
  expect(occurrenceDays(c,ev,0,1)).toEqual([1,2,20]);
  ev.repeat="yearly";
  expect(occurrenceDays(c,ev,2,0)).toEqual([30]);
  ev.repeat="none";
  expect(occurrenceDays(c,ev,2,0)).toEqual([]);
});

it("calcula estações por fração do ano e eclipses ficcionais no ciclo da primeira lua", () => {
  const c = normalizeWorldCalendar({...getDefaultWorldCalendar(), months:[{name:"Sol",days:40}],
    firstSeason:"winter", eclipseEvery:2, moons:[{name:"Lua", cycle:10,shift:1,fullOnly:false}]});
  const sky=(year:number,day:number)=>skyForDate(c,{year,monthIndex:0,day});
  expect(sky(0,2)).toEqual({season:"Inverno",eclipse:"Eclipse solar"});
  expect(sky(0,7).eclipse).toBe("Eclipse lunar");
  expect(sky(0,12)).toEqual({season:"Primavera",eclipse:null});
  expect(sky(-1,22)).toEqual({season:"Verão",eclipse:"Eclipse solar"});
  expect(skyForDate({...c,moons:[],firstSeason:"off"},{year:0,monthIndex:0,day:2})).toEqual({season:null,eclipse:null});
});
