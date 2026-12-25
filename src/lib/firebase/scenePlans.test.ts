import { expect, it } from "vitest";
import { assertDue, calendarToday, deadline, sceneProjection, type ScenePlan } from "./scenePlans";
import { getDefaultWorldCalendar } from "@/lib/diary/worldCalendar";

const plan: ScenePlan = {
  id:"private", title:"private", clue:"private", conditions:"private", encounterId:"private",
  scenario:"Praça", body:"À noite", imageUrl:null, trackUrl:"https://example.org/demo.ogg",
  order:1, npcIds:["private"], hook:"private", delay:3, basis:"clock", sessionNumber:1,
  status:"pending", startedDay:1, dueDay:4, dueCalendar:null, revision:2,
};

it("restringe a apresentação ao cenário e à trilha, inclusive sem áudio", () => {
  const view = sceneProjection(plan, "gm");
  expect(JSON.stringify(view)).not.toContain("private");
  expect(view.spotlight.title).toBe("Praça");
  expect(view.soundtrack.playing).toBe(true);
  expect(sceneProjection({...plan,trackUrl:""}, "gm").soundtrack.playing).toBe(false);
  expect(() => sceneProjection({...plan,trackUrl:"http://example.org"}, "gm")).toThrow();
});

it("cobra só pendências vencidas e adia a partir do dia da decisão", () => {
  expect(deadline("clock", 1, 3)).toEqual({dueDay:4,dueCalendar:null});
  expect(() => assertDue(plan,3)).toThrow();
  assertDue(plan,4);
  expect(() => assertDue({...plan,status:"confirmed"},5)).toThrow();
  expect(() => assertDue({...plan,...deadline("clock",7,1)},7)).toThrow();
  expect(() => deadline("clock",9999,1)).toThrow();
});

it("conta noites pelo calendário da campanha inclusive entre meses", () => {
  const config = getDefaultWorldCalendar("vtm_v5");
  const day = (month:number, date:number) => calendarToday({system:"vtm_v5",worldCalendar:{...config,currentMonth:month,currentDay:date}}).day;
  const scheduled = {...plan,basis:"calendar" as const,...deadline("calendar", day(0,30),3)};
  expect(() => assertDue(scheduled,day(1,1))).toThrow();
  assertDue(scheduled,day(1,2));
});
