"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Compass, FilterX } from "lucide-react";
import {
  HEX_RESERVE_KEYS,
  HEX_RESERVE_META,
  hexHasAvailableResource,
  pinMatchesResource,
} from "@/lib/map/hexGrid";
import type { Expedition } from "@/lib/systems/expedition";
import type { GroupSheetData } from "@/lib/systems/groupSheet";
import { cn } from "@/lib/utils";
import type { CampaignMapHex, CampaignMapPin, MapHexResourceKey } from "@/lib/v5/types";

interface RefugeResourceRadarProps {
  groupSheet: GroupSheetData;
  hexes: CampaignMapHex[];
  pins: CampaignMapPin[];
  expeditions: Expedition[];
  highlightedResource: MapHexResourceKey | null;
  hoursPerHex: number;
  onToggleResource: (key: MapHexResourceKey | null) => void;
  onCycleHoursPerHex: () => void;
  onOpenExpeditions: () => void;
}

export function RefugeResourceRadar({
  groupSheet,
  hexes,
  pins,
  expeditions,
  highlightedResource,
  hoursPerHex,
  onToggleResource,
  onCycleHoursPerHex,
  onOpenExpeditions,
}: RefugeResourceRadarProps) {
  const [collapsed, setCollapsed] = useState(true);
  const breakdown = groupSheet.assimilacao.reserveBreakdown;
  const awayCount = expeditions.filter((e) => e.status === "away").length;

  const matchHexCount = highlightedResource
    ? hexes.filter((h) => hexHasAvailableResource(h, highlightedResource)).length
    : 0;
  const matchPinCount = highlightedResource
    ? pins.filter((p) => pinMatchesResource(p, highlightedResource)).length
    : 0;

  return (
    <div className="pointer-events-auto absolute top-14 left-3 z-[490] max-w-[calc(100vw-24px)] rounded-xl border border-[var(--border)] bg-[#111314]/92 px-2.5 py-2 shadow-xl backdrop-blur-md">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          aria-expanded={!collapsed}
          onClick={() => setCollapsed((v) => !v)}
          className="flex min-w-0 items-center gap-1.5 text-left"
        >
          <span className="font-display truncate text-[11px] font-semibold text-amber-200">
            {groupSheet.name || "Refúgio"}
          </span>
          {collapsed ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
          )}
        </button>

        <div className={collapsed ? "hidden" : "flex items-center gap-1"}>
          <button
            type="button"
            onClick={onCycleHoursPerHex}
            className="font-mono-num rounded-md border border-[var(--border)] bg-black/30 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)] transition hover:bg-white/5 hover:text-[var(--text-primary)]"
            title="Tempo de viagem por hexágono"
          >
            1 hex = {hoursPerHex}h
          </button>
          <button
            type="button"
            onClick={onOpenExpeditions}
            className={cn(
              "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold transition",
              awayCount > 0
                ? "border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
                : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]"
            )}
          >
            <Compass className="h-3 w-3" />
            <span>{awayCount > 0 ? `${awayCount} em campo` : "Expedições"}</span>
          </button>
        </div>
      </div>

      {!collapsed ? (
        <div className="mt-2 space-y-1.5">
          <div className="grid grid-cols-3 gap-1 sm:grid-cols-6">
            {HEX_RESERVE_KEYS.map((key) => {
              const meta = HEX_RESERVE_META[key];
              const count = breakdown[key] ?? 0;
              const isCritical = count <= 1;
              const active = highlightedResource === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onToggleResource(active ? null : key)}
                  className={cn(
                    "flex items-center justify-between gap-1 rounded-lg border px-1.5 py-1 text-[10px] font-medium transition",
                    active
                      ? "border-amber-400 bg-amber-500/20 text-[var(--text-primary)]"
                      : isCritical
                        ? "border-rose-500/40 bg-rose-950/35 text-rose-200 hover:bg-rose-950/55"
                        : "border-[var(--border)] bg-black/25 text-[var(--text-secondary)] hover:bg-white/5"
                  )}
                  title={`Filtrar onde encontrar ${meta.label}`}
                >
                  <span className="flex min-w-0 items-center gap-1">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: meta.color }}
                    />
                    <span className="truncate">{meta.label}</span>
                  </span>
                  <span className="font-mono-num shrink-0 font-bold">{count}</span>
                </button>
              );
            })}
          </div>

          {highlightedResource ? (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[10px] text-amber-200">
              <span>
                <strong>{HEX_RESERVE_META[highlightedResource].label}:</strong>{" "}
                {matchHexCount} hex{matchHexCount === 1 ? "" : "es"} · {matchPinCount} pin
                {matchPinCount === 1 ? "" : "s"}
              </span>
              <button
                type="button"
                onClick={() => onToggleResource(null)}
                className="inline-flex items-center gap-1 rounded px-1 py-0.5 font-semibold hover:bg-white/10"
              >
                <FilterX className="h-3 w-3" />
                Limpar
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
