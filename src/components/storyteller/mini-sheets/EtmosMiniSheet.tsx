"use client";
import { MiniSheetCardShell, StatPill } from "./MiniSheetPrimitives";
import { attributes, normalizeEtmos, tracks } from "@/lib/systems/etmos";
import type { CharacterData } from "@/lib/v5/types";
import { Meters, type Adjust } from "../../character/etmos/Meters";
export function EtmosMiniSheet({
  char,
  campaignId,
  onSecret,
  onWhisper,
  onAdjust,
  proezas,
  roll,
}: {
  char: CharacterData;
  campaignId: string;
  onSecret: () => void;
  onWhisper: () => void;
  onAdjust: Adjust;
  proezas?: boolean;
  roll: () => void;
}) {
  const d = normalizeEtmos(char.systemData);
  return (
    <MiniSheetCardShell
      character={char}
      campaignId={campaignId}
      onSecret={onSecret}
      onWhisper={onWhisper}
      accentBarClass="from-[var(--accent)] to-transparent"
      subtitle={d.world + " · Nível " + d.level + " · " + char.playerName}
      statStrip={
        <div className="grid grid-cols-3 gap-1">
          {attributes.map((k) => (
            <StatPill key={k} label={k} value={d[k]} />
          ))}
        </div>
      }
      quickPeek={
        <>
          <p>{[...d.origins, ...d.practice, ...d.theory].join(" · ")}</p>
          <p>{tracks.map((k) => k + " " + Math.floor(d[k] / 5) + "/5").join(" · ")}</p>
          {d.spells.map((s, i) => (
            <p key={i}>
              {s.words} · {s.intent}
            </p>
          ))}
        </>
      }
    >
      <Meters d={d} onAdjust={onAdjust} proezas={proezas} />
      <button className="et-mark" onClick={roll}>
        Teste reservado · 2d6
      </button>
    </MiniSheetCardShell>
  );
}
