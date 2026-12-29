"use client";

import "./ordem-live.css";
import { RpgPanel } from "@/components/rpg";
import { compareInitiative } from "@/lib/systems/etmosDesk";
import type { CampaignSystem } from "@/lib/systems/types";
import { cn } from "@/lib/utils";
import type { CharacterData } from "@/lib/v5/types";
import { InitiativeBadge, useInitiativeCharacterLookup } from "./InitiativeBadge";
import { TurnSeal } from "./TurnSeal";
import { useInitiative } from "./useInitiative";

export function InitiativeBanner({
  campaignId,
  system = "vtm_v5",
  characters,
}: {
  campaignId: string;
  system?: CampaignSystem;
  characters?: CharacterData[];
}) {
  const { scene } = useInitiative(campaignId);
  const findLinkedCharacter = useInitiativeCharacterLookup(characters);
  if (!scene?.active || scene.entries.length === 0) return null;

  const current = scene.entries[scene.turnIndex];
  const order = [...scene.entries].sort(system === "etmos" ? compareInitiative : (a, b) => b.initiative - a.initiative);
  const position = order.findIndex(entry => entry.id === current?.id) + 1;
  const wraps = position === order.length;
  const next = current && order.length > 1 ? order[wraps ? 0 : position] : undefined;
  const nextLabel = wraps ? `Rodada ${scene.round + 1}` : "A seguir";
  const cue = `${scene.round}-${current?.id}`;

  return (
    <RpgPanel className="initiative-banner p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2 [overflow-wrap:anywhere]">
          <TurnSeal system={system} key={cue} />
          <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
            {scene.sceneName || "Cena em Andamento"}
          </h3>
          <span className="font-mono-num rounded-full border border-[var(--border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-muted)]">
            Rodada {scene.round}
          </span>
        </div>
        {current ? (
          <span className="min-w-0 text-xs text-[var(--text-secondary)] [overflow-wrap:anywhere]" aria-live="polite">
            Em turno · <strong className="text-[var(--text-primary)]">{current.name}</strong>
            {next && <span className="block">{nextLabel} · {next.name}</span>}
          </span>
        ) : null}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {order.map(entry => {
          const isTurn = entry.id === current?.id;
          const linkedChar = findLinkedCharacter(entry);
          return (
            <div
              key={entry.id}
              aria-current={isTurn ? "step" : undefined}
              className={cn(
                "min-w-0 break-words rounded-xl border px-3 py-1.5 text-xs",
                isTurn
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                  : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-secondary)]"
              )}
            >
              <span className="font-mono-num mr-1.5 font-semibold">{entry.initiative}</span>
              <span className="font-medium">{entry.name}</span>
              <InitiativeBadge character={linkedChar} campaignId={campaignId} system={system} className="initiative-vitals font-mono-num ml-1.5 rounded bg-black/35 px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]" />
              {entry.conditions.length > 0 ? (
                <span className="ml-1.5 text-[10px] text-amber-300">
                  ({entry.conditions.join(", ")})
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    </RpgPanel>
  );
}
