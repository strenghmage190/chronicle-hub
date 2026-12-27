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
