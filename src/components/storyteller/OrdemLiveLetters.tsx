"use client";

import { useEffect, useState } from "react";
import type { CampaignMember, CampaignPlayerWhisper } from "@/lib/v5/types";
import { markPlayerWhisperRead, sendGmLetter, subscribeGmLetters, type GmLetter } from "@/lib/firebase/live";
import { useCampaign } from "../providers/CampaignProvider";
import { LetterBox } from "../devkit/OrdemLetterBox";
import { PlayerWhispersPanel } from "./PlayerWhispersPanel";
import { useOrdemPanel } from "./useOrdemPanel";
import { mailbox } from "./ordemMailbox";
import "../devkit/ordem-clues.css";

export default function OrdemLiveLetters({ incoming, members }: {
  incoming: CampaignPlayerWhisper[]; members: CampaignMember[];
}) {
  const { campaign, member } = useCampaign();
  const { stage, skin } = useOrdemPanel();
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [sent, setSent] = useState<GmLetter[]>([]);
  const [failed, fail] = useState(false);
  useEffect(() => subscribeGmLetters(campaign.id, null, setSent, () => fail(true)), [campaign.id]);
  const { box, ids, names } = mailbox(members, incoming, sent);
  return <>
    <div ref={setHost}/>
    <div {...skin}>
      <div className="osh">
        <section className="ol-sheet osh-tools">
          {failed && <p role="alert">Falha ao carregar os enviados.</p>}
          <LetterBox names={names} box={box} host={host} skin={skin} stage={stage}
            unread={incoming.filter(w => !w.readByGm).length}
            live={{ ids, mark: (id, read) => markPlayerWhisperRead(campaign.id, id, read),
              send: (uid, text, root) => sendGmLetter(campaign.id, member.uid, uid, text, root) }}/>
        </section>
      </div>
    </div>
    <details><summary className="cursor-pointer py-3 text-sm">Gerenciar bilhetes recebidos</summary>
      <PlayerWhispersPanel campaignId={campaign.id} whispers={incoming}/>
    </details>
  </>;
}
