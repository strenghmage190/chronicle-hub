"use client";

import { LoadFailure } from "@/components/layout/SectionLoading";
import { SheetScope } from "./shared/SheetTabs";
import { WorkspaceTitle } from "../layout/WorkspaceTabsBar";
import { useContext, useEffect, useState } from "react";
import { VisibilityProvider } from "./shared/SheetVisibility";
import { subscribeCharacter, setCharacterPrivacy } from "@/lib/firebase/characterSubscriptions";
import { useToast } from "@/components/ui/ToastProvider";
import type { CharacterData } from "@/lib/v5/types";
import dynamic from "next/dynamic";
import { CharacterTreeShortcut } from "@/components/character/CharacterTreeShortcut";
import { useCampaign } from "@/components/providers/CampaignProvider";

function SheetLoadingSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
      <div className="h-32 animate-pulse rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]/70" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="h-64 animate-pulse rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]/70" />
        <div className="h-64 animate-pulse rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]/70 lg:col-span-2" />
      </div>
    </div>
  );
}

const loadSheet = {
  vtm_v5: () => import("./CharacterSheet").then((m) => m.CharacterSheet),
  beyonders: () => import("./BeyondersCharacterSheet").then((m) => m.BeyondersCharacterSheet),
  vtm_v20: () => import("./V20CharacterSheet").then((m) => m.V20CharacterSheet),
  ordem_paranormal: () => import("./OrdemCharacterSheet").then((m) => m.OrdemCharacterSheet),
  assimilacao: () => import("./AssimilacaoCharacterSheet").then((m) => m.AssimilacaoCharacterSheet),
  etmos: () => import("./etmos/Sheet"),
  generic: () => import("./GenericCharacterSheet").then((m) => m.GenericCharacterSheet),
};

const loading = SheetLoadingSkeleton;
const CharacterSheet = dynamic(loadSheet.vtm_v5, { loading });
const BeyondersCharacterSheet = dynamic(loadSheet.beyonders, { ssr: false, loading });
const V20CharacterSheet = dynamic(loadSheet.vtm_v20, { loading });
const OrdemCharacterSheet = dynamic(loadSheet.ordem_paranormal, { loading });
const AssimilacaoCharacterSheet = dynamic(loadSheet.assimilacao, { loading });
const EtmosSheet = dynamic(loadSheet.etmos, { loading });
const GenericCharacterSheet = dynamic(loadSheet.generic, { loading });

export function SystemCharacterSheet({ characterId }: { characterId: string }) {
  const { campaign, member, isStoryteller } = useCampaign();
  const scope = JSON.stringify([campaign.id, campaign.system, characterId, member.uid, isStoryteller]);
  return <SheetScope.Provider key={scope} value={scope}><ScopedSheet characterId={characterId} /></SheetScope.Provider>;
}

function ScopedSheet({characterId}:{characterId:string}) {
  const { campaign, member, isStoryteller } = useCampaign();
  const { pushToast } = useToast();
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const [sheet, setSheet] = useState<CharacterData | null>();
  const [saving, setSaving] = useState(false);
  const system = campaign.system ?? "vtm_v5";
  useEffect(() => {
    // Start downloading the sheet code while Firestore confirms access.
    const load = Object.hasOwn(loadSheet, system) ? loadSheet[system] : loadSheet.vtm_v5;
    void load().catch(() => {});
    setFailed(false);
    setSheet(undefined);
    return subscribeCharacter(campaign.id, characterId, setSheet, err => {
      if ((err as {code?: string}).code !== "permission-denied") setFailed(true);
    });
  }, [campaign.id, characterId, system, attempt]);

  const reportName = useContext(WorkspaceTitle);
  const name = sheet?.name;
  useEffect(() => reportName(characterId, name ?? ""), [characterId, name, reportName]);

  if (failed) return <LoadFailure message="Não foi possível abrir a ficha." retry={() => retry(n => n + 1)} />;
  if (sheet === undefined) return <SheetLoadingSkeleton />;
  if (!sheet) return <p role="status" className="p-6">Ficha indisponível ou sem permissão de acesso.</p>;
  const beyonders = campaign.system === "beyonders";
  const owner = sheet.userId === member.uid;
  async function change(value: boolean) {
    if (saving) return;
    setSaving(true);
    try {
      await setCharacterPrivacy(campaign.id, characterId, value);
    } catch {
      pushToast({ title: "Não foi possível alterar a privacidade da ficha.", variant: "error" });
    } finally {
      setSaving(false);
    }
  }
  const canManagePrivacy = !sheet.assimilationMemorialAt && (owner || isStoryteller);
  if (campaign.system === "etmos") {
    return <EtmosSheet characterId={characterId} privacy={canManagePrivacy ? {
      checked: sheet.isPrivate === true, onChange: change, disabled: saving,
    } : undefined} />;
  }
  return (
    <VisibilityProvider allowed={canManagePrivacy} checked={sheet.isPrivate === true}
      onChange={change} disabled={saving} beyonders={beyonders}>
      <SheetContent characterId={characterId} />
    </VisibilityProvider>
  );
}

function SheetContent({characterId}:{characterId:string}) {
  const {campaign} = useCampaign();
  const system = campaign.system ?? "vtm_v5";

  if (system === "beyonders") {
    return <BeyondersCharacterSheet key={campaign.id + "/" + characterId} characterId={characterId} />;
  }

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
