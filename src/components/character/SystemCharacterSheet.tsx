"use client";

import dynamic from "next/dynamic";
import { CharacterTreeShortcut } from "@/components/character/CharacterTreeShortcut";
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
const BeyondersCharacterSheet = dynamic(
  () => import("./BeyondersCharacterSheet").then((m) => m.BeyondersCharacterSheet),
  { ssr: false, loading: () => <SheetLoadingSkeleton /> }
);
const V20CharacterSheet = dynamic(
  () => import("@/components/character/V20CharacterSheet").then((m) => m.V20CharacterSheet),
  { loading: () => <SheetLoadingSkeleton /> }
);
const OrdemCharacterSheet = dynamic(
  () => import("@/components/character/OrdemCharacterSheet").then((m) => m.OrdemCharacterSheet),
  { loading: () => <SheetLoadingSkeleton /> }
);
const AssimilacaoCharacterSheet = dynamic(
  () =>
    import("@/components/character/AssimilacaoCharacterSheet").then(
      (m) => m.AssimilacaoCharacterSheet
    ),
  { loading: () => <SheetLoadingSkeleton /> }
);
const EtmosSheet = dynamic(() => import("./etmos/Sheet"), {loading: SheetLoadingSkeleton});
const GenericCharacterSheet = dynamic(
  () => import("@/components/character/GenericCharacterSheet").then((m) => m.GenericCharacterSheet),
  { loading: () => <SheetLoadingSkeleton /> }
);

export function SystemCharacterSheet({ characterId }: { characterId: string }) {
  const { campaign, member, isStoryteller } = useCampaign();
  const scope = JSON.stringify([campaign.id, campaign.system, characterId, member.uid, isStoryteller]);
  return <ScopedSheet key={scope} characterId={characterId} />;
}

function ScopedSheet({characterId}:{characterId:string}) {
  const {campaign} = useCampaign();
  const system = campaign.system ?? "vtm_v5";

  if (system === "beyonders") {
    return <BeyondersCharacterSheet key={campaign.id + "/" + characterId} characterId={characterId} />;
  }

  if (system === "etmos") return <EtmosSheet key={campaign.id + characterId} characterId={characterId} />;
  const sheet =
    system === "ordem_paranormal" ? (
      <OrdemCharacterSheet characterId={characterId} />
    ) : system === "assimilacao" ? (
      <AssimilacaoCharacterSheet characterId={characterId} />
    ) : system === "vtm_v20" ? (
      <V20CharacterSheet characterId={characterId} />
    ) : system === "generic" ? (
      <GenericCharacterSheet characterId={characterId} />
    ) : (
      <CharacterSheet characterId={characterId} />
    );

  const usesCockpit =
    system !== "vtm_v20" && system !== "generic";

  return (
    <>
      {!usesCockpit ? <CharacterTreeShortcut characterId={characterId} /> : null}
      {sheet}
    </>
  );
}
