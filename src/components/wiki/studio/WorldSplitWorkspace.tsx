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
    <div className="grid gap-5 lg:grid-cols-[330px_minmax(0,1fr)] lg:items-start">
      {/* Left Pane: always visible on desktop; visible on mobile only when nothing is selected */}
      <aside
        className={`${
          hasSelection ? "hidden lg:block" : "block"
        } rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/80 p-3 lg:sticky lg:top-4 lg:max-h-[calc(100vh-140px)] lg:overflow-y-auto`}
      >
        {sidebar}
      </aside>

      {/* Right Pane: always visible on desktop; visible on mobile when something is selected */}
      <section
        className={`${
          hasSelection ? "block" : "hidden lg:block"
        } min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/80 p-4 sm:p-6`}
      >
        {hasSelection && (
          <div className="mb-4 flex items-center lg:hidden">
            <button
              type="button"
              onClick={onClearSelection}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-raised)] px-3 text-xs font-semibold text-[var(--text-primary)]"
            >
              <ArrowLeft className="h-4 w-4" />
              {backLabel}
            </button>
          </div>
        )}
        {detail}
      </section>
    </div>
  );
}
