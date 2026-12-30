"use client";

import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";

// Lives only as long as this account, role, campaign and system are active.
// Store filters, IDs and scroll positions here, never the records themselves.
const ReadingContext = createContext<Map<string, unknown> | null>(null);

export function ReadingMemory({ children }: { children: ReactNode }) {
  const [memory] = useState(() => new Map<string, unknown>());
  return <ReadingContext.Provider value={memory}>{children}</ReadingContext.Provider>;
}

export function useReadingState<T>(key: string, initial: T) {
  const memory = useContext(ReadingContext);
  const state = useState<T>(() => memory?.has(key) ? memory.get(key) as T : initial);
  const [value] = state;
  useLayoutEffect(() => {
    memory?.set(key, value);
  }, [memory, key, value]);
  return state;
}

export function useReadingScroll<T extends HTMLElement>(key: string, ready: boolean) {
  const memory = useContext(ReadingContext);
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!memory || !element || !ready) return;
    const top = memory.get(key);
    if (typeof top === "number") element.scrollTop = top;
    return () => {
      memory.set(key, element.scrollTop);
    };
  }, [memory, key, ready]);
  return ref;
}
