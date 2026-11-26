"use client";

import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface DetailDrawerTab {
  id: string;
  label: string;
}

interface DetailDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  coverUrl?: string | null;
  coverFallbackIcon?: ReactNode;
  badges?: ReactNode;
  headerActions?: ReactNode;
  tabs?: DetailDrawerTab[];
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  children: ReactNode;
}

export function DetailDrawer({
  open,
  onClose,
  title,
  subtitle,
  coverUrl,
  coverFallbackIcon,
  badges,
  headerActions,
  tabs,
  activeTab,
  onTabChange,
  children,
}: DetailDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="flex h-full w-full max-w-xl flex-col border-l border-white/[0.1] bg-[var(--bg-surface)]/95 shadow-2xl backdrop-blur-2xl">
        {/* Atmospheric 16:9 Cover Header */}
        <div
          className="relative h-44 shrink-0 overflow-hidden border-b border-white/[0.08] sm:h-48"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 90% 80% at 75% 15%, var(--accent-soft), transparent 70%), linear-gradient(135deg, var(--bg-surface-elevated), var(--bg-base))",
          }}
        >
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center opacity-35">
              {coverFallbackIcon}
            </div>
          )}

          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(var(--bg-base-rgb), 0.96) 0%, rgba(var(--bg-base-rgb), 0.45) 55%, rgba(var(--bg-base-rgb), 0.28) 100%)",
            }}
          />

          <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">{badges}</div>
            <div className="flex items-center gap-1.5">
              {headerActions}
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar detalhes"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.12] bg-black/55 text-zinc-200 backdrop-blur-md transition hover:bg-black/80 hover:text-white"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div className="absolute right-5 bottom-3.5 left-5">
            <h2 className="font-display truncate text-2xl font-semibold text-white">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 truncate text-xs text-zinc-300">{subtitle}</p>
            ) : null}
          </div>
        </div>

        {/* Optional Tabs */}
        {tabs && tabs.length > 0 && onTabChange ? (
          <div className="flex shrink-0 gap-1 border-b border-white/[0.08] bg-[var(--bg-base)]/50 px-5 py-2">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-medium transition",
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--text-primary)]"
                      : "text-[var(--text-muted)] hover:bg-white/[0.04] hover:text-[var(--text-primary)]"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
          {children}
        </div>
      </aside>
    </div>
  );
}
