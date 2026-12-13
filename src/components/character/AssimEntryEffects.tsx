import { useSyncExternalStore } from "react";
import { Sprout } from "lucide-react";
import "./assim-entry.css";

const preference = "chronicle:assim:entry-effects";
const listeners = new Set<() => void>();
let enabled = true;
try {
  if (typeof window !== "undefined") enabled = localStorage.getItem(preference) !== "off";
} catch {
  // Private browsing can restrict storage. Keep the setting for this page.
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function toggle() {
  enabled = !enabled;
  try {
    localStorage.setItem(preference, enabled ? "on" : "off");
  } catch {
    /* Keep the in-memory setting. */
  }
  listeners.forEach((listener) => listener());
}

export function useEntryEffects() {
  const on = useSyncExternalStore(
    subscribe,
    () => enabled,
    () => true,
  );
  return {
    fx: on ? "on" : "off",
    control: (
      <button
        type="button"
        className="ae-effects"
        aria-label="Efeitos visuais"
        aria-pressed={on}
        title={on ? "Desativar efeitos visuais" : "Ativar efeitos visuais"}
        onClick={toggle}
      >
        <Sprout size={17} aria-hidden />
        <span>Efeitos</span>
      </button>
    ),
  };
}
