import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import "./shield-navigation.css";

export function ShieldActions({ children, label = "Ações" }: { children: ReactNode; label?: string }) {
  const id = useId();
  const panel = useRef<HTMLElement>(null);
  return (
    <>
      <button
        type="button"
        className="btn-ghost-glass shield-more"
        popoverTarget={id}
        aria-label={label}
        onClick={(event) => {
          const trigger = event.currentTarget;
          const box = trigger.getBoundingClientRect();
          const controls = trigger.closest(".ns-controls")?.getBoundingClientRect();
          const menu = panel.current!;
          menu.style.setProperty("--menu-end", Math.max(8, innerWidth - box.right) + "px");
          menu.style.setProperty("--menu-top", Math.max(8, (controls?.bottom ?? box.bottom) + 6) + "px");
        }}
      >
        <SlidersHorizontal size={16} aria-hidden />
        Ações
        <ChevronDown size={14} aria-hidden />
      </button>
      <section
        id={id}
        ref={panel}
        popover="auto"
        className="shield-menu chronicle-scroll"
        aria-label={label}
        role="group"
        onClickCapture={(event) => {
          if ((event.target as Element).closest("[data-shield-actions] > button"))
            event.currentTarget.hidePopover();
        }}
      >
        {children}
      </section>
    </>
  );
}

export function navigateShieldTabs(event: KeyboardEvent<HTMLElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(":scope > button:enabled"));
  const index = tabs.indexOf(event.target as HTMLButtonElement);
  if (index < 0) return;
  const next =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? tabs.length - 1
        : event.key === "ArrowRight"
          ? (index + 1) % tabs.length
          : event.key === "ArrowLeft"
            ? (index + tabs.length - 1) % tabs.length
            : undefined;
  if (next === undefined) return;
  event.preventDefault();
  tabs[next].focus();
}
