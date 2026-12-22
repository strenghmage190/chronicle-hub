"use client";

import { FileSearch, LayoutGrid } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { VvdStageFrame } from "@/components/shared/VvdStageFrame";
import { VvdTabBar } from "@/components/shared/VvdTabBar";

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
    <div className="mx-auto max-w-[1520px] space-y-4 px-4 py-5 pb-24 sm:px-6">
      <VvdTabBar
        ariaLabel="Modo do Quadro"
        activeId={tab}
        onChange={setTab}
        tabs={[
          { id: "moodboard", label: "Moodboard Infinito", icon: <LayoutGrid className="h-3.5 w-3.5" /> },
          { id: "ecdise", label: "Arquivo-Ecdise", icon: <FileSearch className="h-3.5 w-3.5" /> },
        ]}
        rightSlot={
          <span className="hidden text-xs text-[var(--text-muted)] lg:inline">
            Mural infinito de pistas, conexões e referências visuais
          </span>
        }
      />

      {tab === "moodboard" ? (
        <VvdStageFrame
          title="Moodboard Infinito"
          subtitle="Arraste cartões, conecte pistas e organize múltiplos quadros da campanha."
          icon={<LayoutGrid className="h-4 w-4" />}
        >
          <CampaignMoodboardCanvas />
        </VvdStageFrame>
      ) : (
        <EcdiseBoardBridge />
      )}
    </div>
  );
}
