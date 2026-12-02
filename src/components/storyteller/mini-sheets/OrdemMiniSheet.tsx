"use client";

import { AlertOctagon, Brain, Heart, Zap } from "lucide-react";
import {
  ORDEM_ATTRIBUTES,
  calcOrdemMaxLoad,
  calcOrdemUsedLoad,
  type OrdemResourceField,
  type OrdemSystemData,
} from "@/lib/systems/ordem";
import type { CharacterData } from "@/lib/v5/types";
import {
  GaugeResourceRow,
  MiniSheetCardShell,
  StatPill,
  StatusBadge,
} from "./MiniSheetPrimitives";

export function OrdemMiniSheet({
  char,
  campaignId,
  ordem,
  onAdjustOrdem,
  onAdjustXp,
  onWhisper,
  onSecret,
}: {
  char: CharacterData;
  campaignId: string;
  ordem: OrdemSystemData;
  onAdjustOrdem: (field: OrdemResourceField, delta: number) => void;
  onAdjustXp: (delta: number) => void;
  onWhisper: () => void;
  onSecret: () => void;
}) {
  const pePerTurn = Math.max(1, Math.floor(ordem.nex / 5));
  const isDying = ordem.pvCurrent <= 0;
  const isBloodied = !isDying && ordem.pvCurrent <= Math.floor(ordem.pvMax / 2);
  const isInsane = ordem.sanCurrent <= 0;
  const isShaken = !isInsane && ordem.sanCurrent <= Math.floor(ordem.sanMax / 2);
  const usedLoad = calcOrdemUsedLoad(ordem.ordemInventory);
  const maxLoad = calcOrdemMaxLoad(ordem.attributes.for, ordem.maxLoadOverride);

  return (
    <MiniSheetCardShell
      character={char}
      campaignId={campaignId}
      accentBarClass="from-cyan-500/85 via-violet-500/45 to-transparent"
      alertClassName={
        isDying || isInsane ? "border-rose-500/65" : undefined
      }
      subtitle={
        <span className="truncate">
          {ordem.classe}
          {ordem.trilha ? ` · ${ordem.trilha}` : ""} · {char.playerName || "Sem jogador"}
        </span>
      }
      badges={
        <>
          <StatusBadge tone="info">NEX {ordem.nex}%</StatusBadge>
          {isDying ? (
            <StatusBadge tone="danger" icon={<AlertOctagon className="h-2.5 w-2.5" />}>
              Morrendo
            </StatusBadge>
          ) : isBloodied ? (
            <StatusBadge tone="warn">Machucado</StatusBadge>
          ) : null}
          {isInsane ? (
            <StatusBadge tone="danger" icon={<AlertOctagon className="h-2.5 w-2.5" />}>
              Enlouquecendo
            </StatusBadge>
          ) : isShaken ? (
            <StatusBadge tone="warn">Perturbado</StatusBadge>
          ) : null}
        </>
      }
      statStrip={
        <div className="grid grid-cols-4 gap-1">
          <StatPill label="DEF" value={ordem.defense} tone="cyan" />
          <StatPill label="DESL" value={ordem.movement || "9m"} />
          <StatPill label="PE/Tr" value={pePerTurn} tone="amber" />
          <StatPill label="Carga" value={`${usedLoad}/${maxLoad}`} />
        </div>
      }
      quickPeek={
        <>
          <div className="grid grid-cols-5 gap-1">
            {ORDEM_ATTRIBUTES.map((attr) => (
              <div
                key={attr.key}
                className="rounded-lg border border-white/[0.06] bg-black/50 py-1 text-center"
              >
                <p className="text-[9px] uppercase text-[var(--text-muted)]">{attr.short}</p>
                <p className="font-mono-num text-xs font-bold text-[var(--text-primary)]">
                  {ordem.attributes[attr.key] ?? 0}
                </p>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[var(--text-secondary)]">
            <span className="text-[var(--text-muted)]">Patente:</span> {ordem.patente}
            {ordem.origem ? ` · Origem: ${ordem.origem}` : ""}
          </p>
          {ordem.rituals.length > 0 ? (
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Rituais ({ordem.rituals.length})
              </p>
              <div className="flex flex-wrap gap-1">
                {ordem.rituals.map((r) => (
                  <span
                    key={r.id}
                    className="rounded-md border border-cyan-500/25 bg-cyan-950/35 px-2 py-0.5 text-[11px] text-cyan-100"
                  >
                    {r.name} · {r.costPe} PE
                  </span>
                ))}
              </div>
            </div>
          ) : null}
          {ordem.abilities.length > 0 ? (
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Habilidades ({ordem.abilities.length})
              </p>
              <div className="flex flex-wrap gap-1">
                {ordem.abilities.map((ab) => (
                  <span
                    key={ab.id}
                    className="rounded-md border border-white/[0.08] bg-black/50 px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                  >
                    {ab.name}
                    {ab.costPe ? ` (${ab.costPe})` : ""}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </>
      }
      onWhisper={onWhisper}
      onSecret={onSecret}
      onAdjustXp={onAdjustXp}
    >
      <GaugeResourceRow
        label="PV"
        icon={<Heart className="h-3.5 w-3.5 text-rose-400" />}
        current={ordem.pvCurrent}
        max={ordem.pvMax}
        color="rose"
        step5
        statusTag={
          isDying
            ? { text: "Morrendo", tone: "danger" }
            : isBloodied
              ? { text: "Machucado", tone: "warn" }
              : undefined
        }
        onDelta={(d) => onAdjustOrdem("pv", d)}
      />

      <GaugeResourceRow
        label="Sanidade"
        icon={<Brain className="h-3.5 w-3.5 text-cyan-400" />}
        current={ordem.sanCurrent}
        max={ordem.sanMax}
        color="cyan"
        step5
        statusTag={
          isInsane
            ? { text: "Enlouquecendo", tone: "danger" }
            : isShaken
              ? { text: "Perturbado", tone: "warn" }
              : undefined
        }
        onDelta={(d) => onAdjustOrdem("san", d)}
      />

      <GaugeResourceRow
        label="PE"
        icon={<Zap className="h-3.5 w-3.5 text-amber-400" />}
        current={ordem.peCurrent}
        max={ordem.peMax}
        color="amber"
        step5={ordem.peMax >= 15}
        sublabel={`Limite ${pePerTurn} PE/turno`}
        onDelta={(d) => onAdjustOrdem("pe", d)}
      />
    </MiniSheetCardShell>
  );
}
