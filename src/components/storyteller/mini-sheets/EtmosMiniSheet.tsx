"use client";
import type { ReactNode } from "react";
import { defense } from "@/lib/systems/etmosScene";
import { complexity } from "@/lib/systems/etmosDesk";
import { MiniSheetCardShell } from "./MiniSheetPrimitives";
import { skills } from "@/lib/systems/etmosLexicon";
import { trackName, recoveryDT, examBonus } from "@/lib/systems/etmosSchool";
import { attributes, fatigue, limits, normalizeEtmos, tracks } from "@/lib/systems/etmos";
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
  actions,
}: {
  char: CharacterData;
  campaignId: string;
  onSecret: () => void;
  onWhisper: () => void;
  onAdjust: Adjust;
  proezas?: boolean;
  roll: () => void;
  actions?: ReactNode;
}) {
  const d = normalizeEtmos(char.systemData);
  const max = limits(d, proezas);
  const stressState = fatigue(d, proezas) || "Normal";
  const woundState = d.dead ? "Morte" : d.wounds > max.wounds ? "Inconsciente" : "Íntegro";
  return (
    <MiniSheetCardShell
      character={char}
      campaignId={campaignId}
      onSecret={onSecret}
      onWhisper={onWhisper}
      accentBarClass="from-[var(--accent)] to-transparent"
      subtitle={d.world + " · Nível " + d.level + " · " + char.playerName}
      statStrip={
        <div className="br-student">
          <div>
            {attributes.map((k) => (
              <span key={k}>
                {k} <b>{d[k]}</b>
              </span>
            ))}
          </div>
          <p>
            DF {defense(d)} · 10 m · Complexidade máxima {complexity(d.Mente)}
          </p>
          <div className="br-vitals-strip">
            <span>
              Estresse <b className="font-mono-num">{d.stress}/{max.stress}</b> · {stressState}
            </span>
            <span>
              Ferimentos <b className="font-mono-num">{d.wounds}/{max.wounds}</b> · {woundState}
            </span>
            <span>
              Empenho <b className="font-mono-num">{d.effort}</b>
            </span>
          </div>
          <p>Desenvolvimento</p>
          <div>
            {tracks.map((k) => (
              <span key={k} title={trackName(k) + " · " + d[k] + " marcas"}>
                {trackName(k)} <b>{d[k]}/25</b>
              </span>
            ))}
          </div>
        </div>
      }
      quickPeek={
        <>
          <p>{[...d.origins, ...skills(d), ...d.oral].join(" · ")}</p>
          <p>{tracks.map((k) => trackName(k) + " " + Math.floor(d[k] / 5) + "/5").join(" · ")}</p>
          <p>
            Reações usadas · {d.reactions} · Prova +{examBonus(d)} · {d.examResult || d.exam || "Sem nota"}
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
      <Meters compact d={d} onAdjust={onAdjust} proezas={proezas} />
      {actions}
      <button className="et-mark" onClick={roll}>
        Teste reservado · 2d6
      </button>
    </MiniSheetCardShell>
  );
}
