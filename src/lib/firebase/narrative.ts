import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import type { TimelineEvent, WorldCalendarConfig } from "@/lib/v5/types";
import { getAbsoluteDay, normalizeWorldCalendar, eventDate } from "@/lib/diary/worldCalendar";
import { todayOf, stepHour } from "@/lib/diary/narrative";
import { requireFirebaseDb } from "./config";

const campaign = (id: string) => doc(requireFirebaseDb(), "campaigns", id);

export async function advanceHour(id: string, expected: WorldCalendarConfig) {
  const ref = campaign(id);
  await runTransaction(ref.firestore, async (tx) => {
    const snap = await tx.get(ref);
    const calendar = normalizeWorldCalendar(snap.get("worldCalendar"), snap.get("system"));
    if (
      calendar.currentHour !== expected.currentHour ||
      getAbsoluteDay(calendar, todayOf(calendar)) !== getAbsoluteDay(expected, todayOf(expected))
    )
      return;
    const next = stepHour(calendar);
    const clock = doc(ref, "liveState", "worldClock");
    const previous = await tx.get(clock);
    if (previous.exists())
      tx.update(clock, {
        day: previous.get("day") + Number(next.currentHour === 0),
        clockText: String(next.currentHour).padStart(2, "0") + ":00",
        updatedAt: serverTimestamp(),
      });
    tx.update(ref, { worldCalendar: { ...calendar, ...next }, updatedAt: serverTimestamp() });
  });
}

export type Effect = {
  kind: "npcs" | "locations" | "factions" | "mapPins" | "mapTerritories";
  target: string;
  faction: string;
};
export function watchEffects(
  id: string,
  receive: (effects: Record<string, Effect>) => void,
  fail: () => void,
) {
  return onSnapshot(
    collection(campaign(id), "timelineEffects"),
    (snap) => receive(Object.fromEntries(snap.docs.map((row) => [row.id, row.data() as Effect]))),
    fail,
  );
}
export async function effectTargets(id: string, kind: "mapPins" | "mapTerritories") {
  const rows = await getDocs(collection(campaign(id), kind));
  return rows.docs.map((row) => ({
    id: row.id,
    name: String(row.get("name") || row.get("label") || row.id),
  }));
}
export function setEffect(id: string, eventId: string, value: Effect | null) {
  const ref = doc(campaign(id), "timelineEffects", eventId);
  return value ? setDoc(ref, value) : deleteDoc(ref);
}
export function due(c: WorldCalendarConfig, ev: TimelineEvent) {
  const date = eventDate(c, ev);
  if (!date || ev.branch || ev.recipientUid) return false;
  const delta = getAbsoluteDay(c, todayOf(c)) - getAbsoluteDay(c, date);
  return delta > 0 || (delta === 0 && (ev.hour ?? 0) <= (c.currentHour ?? 0));
}
export async function executeEffect(id: string, eventId: string) {
  const ref = campaign(id);
  const plan = doc(ref, "timelineEffects", eventId);
  await runTransaction(ref.firestore, async (tx) => {
    const action = (await tx.get(plan)).data() as Effect | undefined;
    if (!action) return;
    const event = (await tx.get(doc(ref, "timelineEvents", eventId))).data() as TimelineEvent | undefined;
    const state = await tx.get(ref);
    if (!event || !due(normalizeWorldCalendar(state.get("worldCalendar"), state.get("system")), event))
      return;
    const target = doc(ref, action.kind, action.target);
    const item = await tx.get(target);
    if (!item.exists() || item.get("archived")) throw Error("Destino indisponível");
    if (action.kind === "mapTerritories") {
      const faction = await tx.get(doc(ref, "factions", action.faction));
      if (!faction.exists() || faction.get("archived") || !faction.get("isVisible"))
        throw Error("Facção indisponível");
      tx.update(target, { factionId: action.faction, updatedAt: serverTimestamp() });
    } else {
      tx.update(target, {
        ...(action.kind === "npcs"
          ? { visibilityState: "revealed" }
          : action.kind === "mapPins"
            ? { isVisible: true, isSecret: false, visibilityMode: "always_visible" }
            : { isVisible: true }),
        updatedAt: serverTimestamp(),
      });
      if (action.kind !== "mapPins")
        tx.set(doc(collection(target, "wikiReveals")), {
          summary: "Publicação pela cronologia",
          time: new Date().toISOString(),
          createdAt: serverTimestamp(),
        });
    }
    tx.delete(plan);
  });
}
