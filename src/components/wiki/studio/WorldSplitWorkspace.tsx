"use client";

import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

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
  return (
    <div className="@container min-w-0">
      <div className="grid gap-5 @[54rem]:grid-cols-[minmax(14rem,28%)_minmax(0,1fr)]">
        {/* Left Pane: always visible on desktop; visible on mobile only when nothing is selected */}
        <aside
          className={`${
            hasSelection ? "hidden @[54rem]:block" : "block"
          } chronicle-scroll min-w-0 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]/80 p-3 @[54rem]:sticky @[54rem]:top-4 @[54rem]:max-h-[calc(100dvh-10rem)] @[54rem]:self-start @[54rem]:overflow-y-auto`}
        >
          {sidebar}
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
