import { useRef, useState } from "react";
import { applySheetFields } from "@/lib/systems/sheetPatch";
import type { GroupSheetData } from "@/lib/systems/groupSheet";

// Only overlay counters. Keep unrelated incoming fields (especially access) live.
export function useGroupCounters(sheet: GroupSheetData) {
  const [preview, setPreview] = useState<Record<string, unknown>>({});
  const waiting = useRef(new Map<string, { value: unknown; tail: Promise<void> }>());
  function adjust<T>(path: string, initial: T, step: (current: T) => T, write: () => Promise<void>) {
    const previous = waiting.current.get(path);
    const value = step(previous ? (previous.value as T) : initial);
    const tail = (previous?.tail ?? Promise.resolve()).then(write);
    const entry = { value, tail: tail.catch(() => {}) };
    waiting.current.set(path, entry);
    setPreview((current) => ({ ...current, [path]: value }));
    return tail.finally(() => {
      if (waiting.current.get(path) !== entry) return;
      waiting.current.delete(path);
      setPreview((current) => {
        const next = { ...current };
        delete next[path];
        return next;
      });
    });
  }
  return {
    adjust,
    pending: !!Object.keys(preview).length,
    sheet: applySheetFields(sheet, preview) as unknown as GroupSheetData,
  };
}
