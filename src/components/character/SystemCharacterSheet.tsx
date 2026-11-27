"use client";

import dynamic from "next/dynamic";
import { useCampaign } from "@/components/providers/CampaignProvider";

function SheetLoadingSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
      <div className="h-32 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/70" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="h-64 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/70" />
        <div className="h-64 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/70 lg:col-span-2" />
      </div>
    </div>
  );
}

const CharacterSheet = dynamic(
  () => import("@/components/character/CharacterSheet").then((m) => m.CharacterSheet),
  { loading: () => <SheetLoadingSkeleton /> }
);
const V20CharacterSheet = dynamic(
  () => import("@/components/character/V20CharacterSheet").then((m) => m.V20CharacterSheet),
  { loading: () => <SheetLoadingSkeleton /> }
);
const OrdemCharacterSheet = dynamic(
  () => import("@/components/character/OrdemCharacterSheet").then((m) => m.OrdemCharacterSheet),
  { loading: () => <SheetLoadingSkeleton /> }
);
const GenericCharacterSheet = dynamic(
  () => import("@/components/character/GenericCharacterSheet").then((m) => m.GenericCharacterSheet),
  { loading: () => <SheetLoadingSkeleton /> }
);

export function SystemCharacterSheet({ characterId }: { characterId: string }) {
  const { campaign } = useCampaign();
  const system = campaign.system ?? "vtm_v5";

  if (system === "ordem_paranormal") {
    return <OrdemCharacterSheet characterId={characterId} />;
  }

  if (system === "vtm_v20") {
    return <V20CharacterSheet characterId={characterId} />;
  }

  if (system === "generic") {
    return <GenericCharacterSheet characterId={characterId} />;
  }

  return <CharacterSheet characterId={characterId} />;
}
