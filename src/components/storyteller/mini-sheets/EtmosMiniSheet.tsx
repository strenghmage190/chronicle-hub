"use client";
import { MiniSheetCardShell, StatPill } from "./MiniSheetPrimitives";
import { skills } from "@/lib/systems/etmosLexicon";
import { trackName, recoveryDT, examBonus } from "@/lib/systems/etmosSchool";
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
          <p>{[...d.origins, ...skills(d), ...d.oral].join(" · ")}</p>
          <p>{tracks.map((k) => trackName(k) + " " + Math.floor(d[k] / 5) + "/5").join(" · ")}</p>
          <p>
            Reações usadas · {d.reactions} · Prova +{examBonus(d)} ·{" "}
            {d.examResult || d.exam || "Sem nota"}
          </p>
          {d.level < 6 && recoveryDT(d) > 11 && (
            <p>Recuperação · {d.recoveryResult || "DT " + recoveryDT(d)}</p>
          )}
          {d.rank > 0 && <p>Totem de graduação · rank {d.rank}</p>}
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
