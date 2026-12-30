"use client";

import { useState, type ReactNode } from "react";
import type { CharacterData, DiceLogEntry } from "@/lib/v5/types";
import { rollMillis } from "@/lib/dice/v5RollDisplay";
import { TableRolls } from "../devkit/OrdemTableRolls";
import { rollRow } from "./ordemRollLog";
import { useOrdemRollContext } from "./useOrdemRollContext";

export default function OrdemLiveRolls({ characters, entries, children, error }: {
  characters: CharacterData[]; entries: DiceLogEntry[]; children: ReactNode; error?: string;
}) {
  const { context, setHost } = useOrdemRollContext(characters);
  const [full, setFull] = useState(false);
  const rows = entries.filter(e => e.system === "ordem_paranormal")
    .sort((a,b) => rollMillis(b) - rollMillis(a))
    .map(e => rollRow(e, characters.find(c => c.id === e.details?.characterId)?.name, context.edition));
  return <>
    <div ref={setHost}/>
    <div {...context.skin}>
      <div className="osh">
        <section className="ol-sheet osh-tools">
          <div className="osh-line">Rolagens da mesa</div>
          {error && <p role="alert">{error}</p>}
          <TableRolls rows={rows} context={context}/>
          <button className="osh-action" aria-expanded={full} onClick={() => setFull(!full)}>
            {full ? "Recolher histórico" : "Histórico completo e ações"}
          </button>
        </section>
      </div>
    </div>
    {full && children}
  </>;
}
