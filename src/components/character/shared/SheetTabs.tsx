"use client";

import { flushSync } from "react-dom";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

// SystemCharacterSheet remounts this scope on character, member and role changes.
export const SheetScope = createContext("");

export function useSheetTab<T extends string>(
  name: string,
  initial: T,
  allowed: readonly T[],
  preferInitial = false,
) {
  const scope = useContext(SheetScope);
  const key = "sheet-tab:" + scope + ":" + name;
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = !preferInitial && scope && sessionStorage.getItem(key);
      return allowed.find((item) => item === saved) ?? initial;
    } catch {
      return initial;
    }
  });
  function select(next: T) {
    setValue(next);
    try {
      if (scope) sessionStorage.setItem(key, next);
    } catch {
      // Storage is optional in private browsing.
    }
  }
  return [allowed.includes(value) ? value : initial, select] as const;
}

type Page = { id: string; label: string; count?: number; content: ReactNode };

export function SheetTabs({ name, pages }: { name: string; pages: Page[] }) {
  const [active, select] = useSheetTab(
    name,
    pages[0].id,
    pages.map((p) => p.id),
  );
  return (
    <div className="min-w-0 space-y-3">
      <nav
        aria-label={name}
        className="sheet-index no-print flex flex-wrap gap-1 border-b border-[var(--border)] pb-1"
      >
        {pages.map(({ id, label, count }) => (
          <button
            type="button"
            key={id}
            aria-pressed={active === id}
            onClick={() => select(id)}
            className={`sheet-index-tab min-h-11 min-w-11 flex-auto rounded-[var(--radius-control)] border-b-2 px-2 text-sm font-semibold focus-visible:outline-2 ${
              active === id
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                : "border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)]"
            }`}
          >
            {label}
            {count !== undefined && <span className="font-mono-num ml-1 text-xs">{count}</span>}
          </button>
        ))}
      </nav>
      {pages.map((p) => (
        <div key={p.id} className={p.id === active ? "min-w-0" : "hidden print:block"}>
          <h3 className="hidden print:block">{p.label}</h3>
          {p.content}
        </div>
      ))}
    </div>
  );
}

// Prepare browser print preview without changing the player's selected page or filters.
export function useSheetPrinting() {
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    const before = () => flushSync(() => setPrinting(true));
    const after = () => setPrinting(false);
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
  return printing;
}
