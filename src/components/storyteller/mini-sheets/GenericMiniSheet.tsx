"use client";

import { AlertOctagon, Brain, Heart, Sparkles, Zap } from "lucide-react";
import type { GenericResourceColor, GenericSystemData } from "@/lib/systems/generic";
import { cn } from "@/lib/utils";
import type { CharacterData } from "@/lib/v5/types";
import {
  GaugeResourceRow,
  MiniSheetCardShell,
  StatPill,
  StatusBadge,
  type MiniSheetColor,
} from "./MiniSheetPrimitives";

const defaultIcons = new Map([
  ["hp", Heart],
  ["energy", Zap],
  ["sanity", Brain],
]);

const GENERIC_COLOR_MAP: Record<GenericResourceColor, MiniSheetColor> = {
  red: "rose",
  blue: "blue",
  purple: "violet",
  emerald: "emerald",
  amber: "amber",
};

const GENERIC_ICON_COLOR: Record<GenericResourceColor, string> = {
  red: "text-rose-400",
  blue: "text-blue-400",
  purple: "text-violet-400",
  emerald: "text-emerald-400",
  amber: "text-amber-400",
};

export function GenericMiniSheet({
  char,
  campaignId,
  generic,
  onAdjustGeneric,
  onAdjustXp,
  onWhisper,
  onSecret,
}: {
  char: CharacterData;
  campaignId: string;
  generic: GenericSystemData;
  onAdjustGeneric: (resourceId: string, delta: number) => void;
  onAdjustXp: (delta: number) => void;
  onWhisper: () => void;
  onSecret: () => void;
}) {
  const depleted = generic.resources.filter((r) => r.current <= 0);
  const topAttributes = generic.attributes.slice(0, 6);
  const hasPeek = generic.skills.length > 0 || generic.abilities.length > 0;

  return (
    <MiniSheetCardShell
      character={char}
      campaignId={campaignId}
      accentBarClass="from-[var(--accent)]/85 via-[var(--accent-muted)]/40 to-transparent"
      cardClassName="ring-1 ring-inset ring-white/[0.08]"
      subtitle={
        <span className="truncate">
          {generic.archetype || "Livre"}
          {generic.levelLabel ? ` · ${generic.levelLabel}` : ""} ·{" "}
          {char.playerName || "Sem jogador"}
        </span>
      }
      badges={
        depleted.length > 0 ? (
          <>
            {depleted.map((res) => (
              <StatusBadge
                key={res.id}
                tone="danger"
                icon={<AlertOctagon className="h-2.5 w-2.5" />}
              >
                {res.label} zerado
              </StatusBadge>
            ))}
          </>
        ) : null
      }
      statStrip={
        topAttributes.length > 0 ? (
          <div className="grid gap-1 [grid-template-columns:repeat(auto-fit,minmax(min(100%,5rem),1fr))]">
            {topAttributes.map((attr) => (
              <StatPill key={attr.id} label={attr.label} value={attr.value} />
            ))}
          </div>
        ) : null
      }
      quickPeek={
        hasPeek ? (
          <>
            {generic.skills.length > 0 ? (
              <div>
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Perícias
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {generic.skills.map((sk) => (
                    <span
                      key={sk.id}
                      className="rounded-md border border-white/[0.08] bg-black/50 px-2 py-0.5 text-[11px] text-[var(--text-primary)]"
                    >
                      {sk.label}{" "}
                      <span className="font-mono-num font-semibold text-[var(--accent-muted)]">
                        {sk.value}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
            {generic.abilities.length > 0 ? (
              <div>
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Habilidades
                </p>
                <div className="flex flex-wrap gap-1">
                  {generic.abilities.map((ab) => (
                    <span
                      key={ab.id}
                      className="rounded-md border border-white/[0.08] bg-black/50 px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                    >
                      {ab.name}
                      {ab.cost ? ` (${ab.cost})` : ""}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </>
        ) : undefined
      }
      onWhisper={onWhisper}
      onSecret={onSecret}
      onAdjustXp={onAdjustXp}
    >
      {generic.resources.map((res) => {
        const ResourceIcon = defaultIcons.get(res.id) ?? Sparkles;
        const mappedColor = GENERIC_COLOR_MAP[res.color] ?? "accent";
        const iconColor = GENERIC_ICON_COLOR[res.color] ?? "text-[var(--accent-muted)]";
        return (
          <GaugeResourceRow
            key={res.id}
            label={res.label}
            icon={<ResourceIcon aria-hidden className={cn("h-3.5 w-3.5", iconColor)} />}
            current={res.current}
            max={res.max}
            color={mappedColor}
            step5={res.max >= 20}
            onDelta={(d) => onAdjustGeneric(res.id, d)}
          />
        );
      })}
    </MiniSheetCardShell>
  );
}
