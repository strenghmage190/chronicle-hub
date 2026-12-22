"use client";

import { FileSearch, LayoutGrid } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { cn } from "@/lib/utils";

const CampaignMoodboardCanvas = dynamic(
  () => import("./CampaignMoodboardCanvas").then((m) => m.CampaignMoodboardCanvas),
  { ssr: false }
);
const EcdiseBoardBridge = dynamic(
  () => import("./EcdiseBoardBridge").then((m) => m.EcdiseBoardBridge),
  { ssr: false }
);

export function BoardWorkspaceHub() {
  const [tab, setTab] = useState<"moodboard" | "ecdise">("moodboard");

  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-6 pb-24 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Quadro &amp; Moodboard
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Mural infinito de pistas, referências visuais e integração externa com o Arquivo-Ecdise.
          </p>
        </div>

        <div className="flex gap-2" role="tablist" aria-label="Modo do Quadro">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "moodboard"}
            onClick={() => setTab("moodboard")}
            className={cn(
              "inline-flex min-h-[44px] items-center gap-2 rounded-[var(--vvd-radius-sm)] border px-3.5 text-xs font-semibold transition",
              tab === "moodboard"
                ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            )}
          >
            <LayoutGrid className="h-4 w-4 text-[var(--vvd-accent)]" />
            Moodboard
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "ecdise"}
            onClick={() => setTab("ecdise")}
            className={cn(
              "inline-flex min-h-[44px] items-center gap-2 rounded-[var(--vvd-radius-sm)] border px-3.5 text-xs font-semibold transition",
              tab === "ecdise"
                ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            )}
          >
            <FileSearch className="h-4 w-4 text-[var(--vvd-accent)]" />
            Arquivo-Ecdise
          </button>
        </div>
      </div>

      {tab === "moodboard" ? <CampaignMoodboardCanvas /> : <EcdiseBoardBridge />}
    </div>
  );
}
