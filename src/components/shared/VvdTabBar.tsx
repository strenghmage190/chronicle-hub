"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface VvdTabOption<T extends string> {
  id: T;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
}

interface VvdTabBarProps<T extends string> {
  ariaLabel: string;
  tabs: ReadonlyArray<VvdTabOption<T>>;
  activeId: T;
  onChange: (id: T) => void;
  rightSlot?: ReactNode;
  className?: string;
}

export function VvdTabBar<T extends string>({
  ariaLabel,
  tabs,
  activeId,
  onChange,
  rightSlot,
  className,
}: VvdTabBarProps<T>) {
  return (
    <div className={cn("vvd-tab-bar", className)}>
      <div role="tablist" aria-label={ariaLabel} className="vvd-tab-list">
        {tabs.map((tab) => {
          const active = tab.id === activeId;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-active={active ? "true" : undefined}
              onClick={() => onChange(tab.id)}
              className="vvd-tab-item"
            >
              {tab.icon ? <span className="shrink-0">{tab.icon}</span> : null}
              <span>{tab.label}</span>
              {tab.badge !== undefined ? (
                <span className="rounded-full border border-current/25 px-1.5 py-0.5 text-[10px] leading-none opacity-85">
                  {tab.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {rightSlot ? (
        <div className="flex flex-wrap items-center gap-2 pr-1">{rightSlot}</div>
      ) : null}
    </div>
  );
}
