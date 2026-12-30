import { useLayoutEffect, useRef, useState } from "react";

import type { CampaignSystem } from "@/lib/systems/types";

export function creationDraftKey(system: CampaignSystem, campaignId: string, userId: string) {
  return "chronicle:creation:v1:" + JSON.stringify([system, campaignId, userId]);
}

export function draftStep(value: number, set: (step: number) => void, count: number, first = 0) {
  return draftField(value, saved => {
    if (Number.isInteger(saved) && saved >= first && saved < first + count) set(saved);
  });
}

export function draftField<T>(value: T, restore: (value: T) => void) {
  return {
    value,
    restore(saved: unknown) {
      const matches = value === null
        ? saved === null || typeof saved === "string"
        : value === undefined
          ? Boolean(saved && typeof saved === "object" && !Array.isArray(saved))
          : typeof value === "object"
            ? Boolean(saved && typeof saved === "object" && Array.isArray(value) === Array.isArray(saved))
            : typeof value === typeof saved;
      if (matches) restore(saved as T);
    },
  };
}

type DraftFields = Record<string, ReturnType<typeof draftField>>;

function serialize(fields: DraftFields) {
  return JSON.stringify(Object.fromEntries(
    Object.entries(fields).map(([name, field]) => [name, field.value]),
  ));
}

export function useRitualDraft(key: string | null, fields: DraftFields) {
  const [status, setStatus] = useState<"saved" | "restored" | "unavailable">();
  const defaults = useRef(fields);
  const last = useRef<string | null>(null);
  const complete = useRef(false);
  const phase = useRef<"initial" | "restoring" | "ready">("initial");
  const snapshot = key ? serialize(fields) : null;

  useLayoutEffect(() => {
    if (!key || complete.current) return;
    try {
      if (phase.current === "initial") {
        phase.current = "ready";
        last.current = snapshot;
        const saved = localStorage.getItem(key);
        if (saved) {
          const values: unknown = JSON.parse(saved);
          if (values && typeof values === "object" && !Array.isArray(values)) {
            for (const [name, field] of Object.entries(fields)) {
              if (Object.hasOwn(values, name)) field.restore((values as Record<string, unknown>)[name]);
            }
            phase.current = "restoring";
            setStatus("restored");
          }
        }
        return;
      }
      // StrictMode can replay the effect before restored fields have rendered.
      if (phase.current === "restoring") {
        if (status === "restored") {
          last.current = snapshot;
          phase.current = "ready";
        }
        return;
      }
      if (last.current === snapshot || !snapshot) return;
      localStorage.setItem(key, snapshot);
      last.current = snapshot;
      setStatus("saved");
    } catch {
      setStatus("unavailable");
    }
  }, [key, fields, snapshot, status]);

  return {
    status,
    reset() {
      if (!key || complete.current) return;
      try {
        localStorage.removeItem(key);
        const initial = defaults.current;
        last.current = serialize(initial);
        for (const field of Object.values(initial)) field.restore(field.value);
        setStatus(undefined);
      } catch {
        setStatus("unavailable");
      }
    },
    clear() {
      if (!key) return;
      complete.current = true;
      try {
        localStorage.removeItem(key);
      } catch {
        // Creating a character can still succeed when storage is unavailable.
      }
    },
  };
}
