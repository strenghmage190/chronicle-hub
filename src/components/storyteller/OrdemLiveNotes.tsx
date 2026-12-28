"use client";

import { useEffect, useState } from "react";
import { watchMasterPages, writeMasterPage } from "@/lib/firebase/ordemNotes";
import { useCampaign } from "../providers/CampaignProvider";
import { useToast } from "../ui/ToastProvider";
import { SecretNotesPanel } from "../character/SecretNotesPanel";
import { MasterNotes } from "../devkit/OrdemMasterNotes";
import type { MasterNote } from "../devkit/ordemShield";
import { useOrdemPanel } from "./useOrdemPanel";
import "../devkit/ordem-clues.css";

export default function OrdemLiveNotes() {
  const { campaign, member } = useCampaign();
  const { pushToast } = useToast();
  const { stage, skin } = useOrdemPanel();
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [pages, receive] = useState<MasterNote[]>();
  const [scratch, setScratch] = useState("");
  const [failed, fail] = useState(false);
  const [busy, wait] = useState(false);
  useEffect(() => watchMasterPages(campaign.id, receive, () => fail(true)), [campaign.id]);
  return <>
    <div ref={setHost} inert={busy}/>
    <div {...skin} inert={busy}>
      <div className="osh">
        {failed ? <p role="alert">Não foi possível ler o caderno.</p> : !pages ? <p role="status">Abrindo caderno…</p> :
          <MasterNotes context={{ host, skin, stage }} notes={{ pages, scratch }} update={next => setScratch(next.scratch)}
            persist={async (before, next) => {
              wait(true);
              try {
                await writeMasterPage(campaign.id, member.uid, before, next);
                return true;
              } catch (e) {
                pushToast({ variant: "error", title: e instanceof Error && !("code" in e) ? e.message : "Não foi possível salvar a nota." });
                return false;
              } finally { wait(false); }
            }}/>}
      </div>
    </div>
    <details>
      <summary className="cursor-pointer p-2 text-sm">Rascunho da sessão · notas anteriores</summary>
      <SecretNotesPanel campaignId={campaign.id} entityType="campaign" entityId="shield" entityTitle="Rascunho da sessão"/>
    </details>
  </>;
}
