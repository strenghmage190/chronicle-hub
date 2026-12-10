import { useLayoutEffect, useRef, useState } from "react";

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

export function useRitualDraft(key: string | null, fields: Record<string, ReturnType<typeof draftField>>) {
  const [status, setStatus] = useState<"saved" | "unavailable">();
  const last = useRef<string | null>(null);
  const complete = useRef(false);
  const restored = useRef(false);
  const snapshot = key ? JSON.stringify(Object.fromEntries(
    Object.entries(fields).map(([name, field]) => [name, field.value]),
  )) : null;

  useLayoutEffect(() => {
    if (!key || complete.current) return;
    try {
      if (!restored.current) {
        restored.current = true;
        last.current = snapshot;
        const saved = localStorage.getItem(key);
        if (saved) {
          const values: unknown = JSON.parse(saved);
          if (values && typeof values === "object") {
            for (const [name, field] of Object.entries(fields)) {
              if (Object.hasOwn(values, name)) field.restore((values as Record<string, unknown>)[name]);
            }
            setStatus("saved");
          }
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
  }, [key, fields, snapshot]);

  return {
    status,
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
