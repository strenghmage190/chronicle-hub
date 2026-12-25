"use client";

import { ArrowLeft, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useState, type ReactNode } from "react";

interface WorldSplitWorkspaceProps {
  hasSelection: boolean;
  onClearSelection: () => void;
  backLabel?: string;
  sidebar: ReactNode;
  detail: ReactNode;
}

export function WorldSplitWorkspace({
  hasSelection,
  onClearSelection,
  backLabel = "Voltar à lista",
  sidebar,
  detail,
}: WorldSplitWorkspaceProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="@container min-w-0">
      <div
        className="vvd-split-grid"
        data-collapsed={sidebarCollapsed ? "true" : undefined}
      >
        {/* Left Pane: collapsible rail on desktop; visible on mobile only when nothing is selected */}
        <aside
          aria-label="Índice da Wiki"
          className={`${
            hasSelection ? "hidden @[54rem]:block" : "block"
          } chronicle-scroll min-w-0 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]/80 ${
            sidebarCollapsed ? "@[54rem]:p-1.5 p-3" : "p-3"
          } @[54rem]:sticky @[54rem]:top-4 @[54rem]:max-h-[calc(100dvh-10rem)] @[54rem]:self-start @[54rem]:overflow-y-auto`}
        >
          <div
            className={`hidden @[54rem]:flex ${
              sidebarCollapsed ? "justify-center" : "mb-2 justify-end"
            }`}
          >
            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              aria-expanded={!sidebarCollapsed}
              aria-label={sidebarCollapsed ? "Expandir índice" : "Recolher índice"}
              title={sidebarCollapsed ? "Expandir índice" : "Recolher índice"}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/70 text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden />
              )}
            </button>
          </div>

          <div className={sidebarCollapsed ? "@[54rem]:hidden" : "block"}>
            {sidebar}
          </div>
        </aside>

        <section
          className="min-w-0 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]/80 p-4 sm:p-6"
        >
          {hasSelection && (
            <div className="mb-4 flex items-center @[54rem]:hidden">
              <button
                type="button"
                onClick={onClearSelection}
                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-raised)] px-3 text-xs font-semibold text-[var(--text-primary)]"
              >
                <ArrowLeft className="h-4 w-4" />
                {backLabel}
              </button>
            </div>
          )}
          {detail}
        </section>
      </div>
    </div>
  );
}
