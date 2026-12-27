import { useRef, useState, type PointerEvent } from "react";
import { applyRulerChange, type RulerPatch } from "@/lib/firebase/timeline";
import { dateFromDay, eventDate, formatWorldDate, getAbsoluteDay } from "@/lib/diary/worldCalendar";
import type { TimelineEvent, WorldCalendarConfig } from "@/lib/v5/types";

type Change = { id: string; before: RulerPatch; after: RulerPatch };

export function useRulerEdits(campaignId: string, calendar: WorldCalendarConfig) {
  const [past, setPast] = useState<Change[]>([]);
  const [future, setFuture] = useState<Change[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const moved = useRef(false);

  async function save(change: Change, action: "edit" | "undo" | "redo" = "edit") {
    if (pending.current) throw new Error("Gravação em andamento");
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const { id, before, after } = change;
      const undo = action === "undo";
      await applyRulerChange(campaignId, id, undo ? after : before, undo ? before : after);
      setPast((list) => (undo ? list.slice(0, -1) : [...list.slice(-29), change]));
      setFuture((list) => (undo ? [...list, change] : action === "redo" ? list.slice(0, -1) : []));
    } catch (err) {
      setError("Não foi possível salvar. Confira o marco antes de tentar novamente.");
      throw err;
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function moveDate(event: TimelineEvent, next: ReturnType<typeof dateFromDay>) {
    const date = eventDate(calendar, event);
    if (!date) return Promise.reject(new Error("Data inválida"));
    return save({
      id: event.id,
      before: {
        calendarYear: date.year,
        calendarMonth: date.monthIndex,
        calendarDay: date.day,
        inGameDate: event.inGameDate,
      },
      after: {
        calendarYear: next.year,
        calendarMonth: next.monthIndex,
        calendarDay: next.day,
        inGameDate:
          event.inGameDate === formatWorldDate(calendar, date)
            ? formatWorldDate(calendar, next).slice(0, 120)
            : event.inGameDate,
      },
    });
  }

  function start(
    e: PointerEvent<HTMLButtonElement>,
    event: TimelineEvent,
    resize: boolean,
    span: number,
    snap?: (day: number) => number,
  ) {
    if (pending.current || !e.isPrimary || e.button !== 0) return;
    const button = e.currentTarget;
    const marker = button.parentElement!;
    const scale = span / marker.parentElement!.getBoundingClientRect().width;
    const date = snap && eventDate(calendar, event);
    const from = date ? getAbsoluteDay(calendar, date) : event.orderIndex;
    const duration = date ? (event.durationDays ?? 0) : Math.max(0, (event.endOrderIndex ?? from) - from);
    const origin = from + (resize ? duration : 0);
    const x = e.clientX;
    let target = origin;
    moved.current = false;
    button.setPointerCapture(e.pointerId);
    const preview = resize ? button : marker;
    function move(ev: globalThis.PointerEvent) {
      if (Math.abs(ev.clientX - x) < 4 && !moved.current) return;
      moved.current = true;
      const value = origin + Math.round((ev.clientX - x) * scale);
      if (snap) {
        target = snap(value);
        if (resize) target = Math.max(from, Math.min(from + 100000, target));
      } else {
        target = Math.max(resize ? from : 0, Math.min(100000 - (resize ? 0 : duration), value));
      }
      preview.style.transform = "translateX(" + (target - origin) / scale + "px)";
      preview.dataset.preview = date
        ? formatWorldDate(calendar, dateFromDay(calendar, target))
        : "#" + target;
    }
    function finish(ev: globalThis.PointerEvent) {
      button.removeEventListener("pointermove", move);
      button.removeEventListener("pointerup", finish);
      button.removeEventListener("lostpointercapture", finish);
      preview.style.removeProperty("transform");
      delete preview.dataset.preview;
      if (ev.type !== "pointerup" || target === origin) return;
      let before: RulerPatch;
      let after: RulerPatch;
      if (date && resize) {
        before = { durationDays: duration };
        after = { durationDays: target - from };
      } else if (date) {
        void moveDate(event, dateFromDay(calendar, target)).catch(() => {});
        return;
      } else {
        before = { orderIndex: from, endOrderIndex: event.endOrderIndex ?? null };
        after = {
          orderIndex: resize ? from : target,
          endOrderIndex: resize ? target : event.endOrderIndex == null ? null : target + duration,
        };
      }
      void save({ id: event.id, before, after }).catch(() => {});
    }
    button.addEventListener("pointermove", move);
    button.addEventListener("pointerup", finish);
    button.addEventListener("lostpointercapture", finish);
  }

  return {
    moveDate,
    busy,
    error,
    start,
    moved,
    save,
    undo: past.length ? () => save(past[past.length - 1], "undo").catch(() => {}) : undefined,
    redo: future.length ? () => save(future[future.length - 1], "redo").catch(() => {}) : undefined,
  };
}
