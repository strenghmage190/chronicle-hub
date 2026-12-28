import { it, expect } from "vitest";
import { normalizeWorldCalendar } from "./worldCalendar";
import { ageAt, forecast, nextOccurrence, stepHour, timeWindow } from "./narrative";
const cal = normalizeWorldCalendar({
  months: [
    { name: "A", days: 12 },
    { name: "B", days: 8 },
  ],
  currentYear: 0,
  currentMonth: 1,
  currentDay: 8,
  hoursPerDay: 10,
});
it("vira o ano em dias de dez horas e calcula idade no aniversário", () => {
  expect(stepHour({ ...cal, currentHour: 9 })).toEqual({
    currentYear: 1,
    currentMonth: 0,
    currentDay: 1,
    currentHour: 0,
  });
  expect(ageAt({ year: -2, monthIndex: 1, day: 8 }, { year: 0, monthIndex: 1, day: 7 })).toBe(1);
  expect(ageAt({ year: -2, monthIndex: 1, day: 8 }, { year: 0, monthIndex: 1, day: 8 })).toBe(2);
});
it("repete feriados e mantém clima determinístico inclusive em anos negativos", () => {
  expect(
    nextOccurrence(cal, { calendarYear: -1, calendarMonth: 0, calendarDay: 10, repeat: "yearly" }, 19),
  ).toBe(29);
  expect(
    nextOccurrence(cal, { calendarYear: -1, calendarMonth: 0, calendarDay: 10, repeat: "monthly" }, 19),
  ).toBe(19);
  expect(forecast(cal, -100)).toEqual(forecast(cal, -100));
  expect(timeWindow(cal, 19, "day").span).toBe(1);
});

it("respeita a duração do mês, intervalo de horas e as estações da mesa", () => {
  const month = timeWindow(cal, 19, "month");
  expect([month.minIndex, month.maxIndex]).toEqual([12, 20]);
  const hours = timeWindow(cal, 19, "day");
  expect(hours.label(19.8)).toBe("8h");
  expect(forecast({ ...cal, firstSeason: "spring", seasonNames: ["Bruma"] }, 0).season).toBe("Bruma");
});
