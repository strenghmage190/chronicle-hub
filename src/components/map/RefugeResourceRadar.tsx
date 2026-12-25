"use client";

import { ChevronDown, Compass, FilterX, Tent } from "lucide-react";
import {
  HEX_RESERVE_KEYS,
  HEX_RESERVE_META,
  hexHasAvailableResource,
  pinMatchesResource,
} from "@/lib/map/hexGrid";
import type { Expedition } from "@/lib/systems/expedition";
import type { GroupSheetData } from "@/lib/systems/groupSheet";
import { MAP_RESOURCE_ICONS } from "./mapResourceIcons";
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
  const breakdown = groupSheet.assimilacao.reserveBreakdown;
  const awayCount = expeditions.filter((e) => e.status === "away").length;

  const matchHexCount = highlightedResource
    ? hexes.filter((h) => hexHasAvailableResource(h, highlightedResource)).length
    : 0;
  const matchPinCount = highlightedResource
    ? pins.filter((p) => pinMatchesResource(p, highlightedResource)).length
    : 0;

  return (
    <details className="group/radar pointer-events-auto relative w-fit max-w-full">
      <summary
        className="map-floating-panel flex min-h-11 cursor-pointer list-none items-center gap-2 px-3 text-xs text-[var(--text-primary)] transition hover:border-[var(--accent)]/60 sm:min-h-9"
        title={groupSheet.name || "Refúgio"}
      >
        <Tent className="h-4 w-4 shrink-0 text-[var(--accent)]" />
        <span className="text-[11px] font-semibold">Refúgio</span>
        <span className="sr-only">{groupSheet.name}</span>
        <span className="flex min-w-0 items-center gap-1.5" aria-label="Reservas">
          {HEX_RESERVE_KEYS.map((key) => {
            const meta = HEX_RESERVE_META[key];
            const Icon = MAP_RESOURCE_ICONS[key];
            const count = breakdown[key] ?? 0;
            return (
              <span
                key={key}
                title={`${meta.label}: ${count}`}
                className={cn(
                  "font-mono-num inline-flex items-center gap-0.5 text-[10px]",
                  count <= 1 ? "text-[var(--accent-muted)]" : "text-[var(--text-primary)]"
                )}
              >
                <Icon className="h-3 w-3 shrink-0" style={{ color: meta.color }} aria-hidden="true" />
                <span className="sr-only">{meta.label} </span>
                {count}
              </span>
            );
          })}
        </span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 group-open/radar:rotate-180" />
      </summary>

      <div className="map-floating-panel absolute left-0 top-full z-[var(--z-popover)] mt-1.5 w-72 max-w-[calc(100vw-2rem)] space-y-2.5 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Destacar no mapa</span>
          <button
            type="button"
            onClick={onCycleHoursPerHex}
            className="map-bar-btn font-mono-num min-h-11 rounded-[var(--radius-control)] border border-[var(--border)] px-2 text-[10px] sm:min-h-7"
            title="Tempo de viagem por hexágono"
          >
            1 hex = {hoursPerHex}h
          </button>
        </div>
        <div className="grid grid-cols-6 gap-1">
          {HEX_RESERVE_KEYS.map((key) => {
            const meta = HEX_RESERVE_META[key];
            const Icon = MAP_RESOURCE_ICONS[key];
            const active = highlightedResource === key;
            const label = `Filtrar onde encontrar ${meta.label}`;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onToggleResource(active ? null : key)}
                aria-pressed={active}
                aria-label={label}
                title={label}
                className={cn(
                  "grid min-h-11 place-items-center rounded-[var(--radius-control)] border transition sm:min-h-8",
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                    : "border-[var(--border)] bg-black/25 hover:border-[var(--accent)]/50 hover:bg-white/5"
                )}
              >
                <Icon className="h-4 w-4" style={{ color: meta.color }} />
              </button>
            );
          })}
        </div>
        {highlightedResource ? (
          <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
            <span>
              {HEX_RESERVE_META[highlightedResource].label} · {matchHexCount} hex{matchHexCount === 1 ? "" : "es"} · {matchPinCount} pin{matchPinCount === 1 ? "" : "s"}
            </span>
            <button
              type="button"
              onClick={() => onToggleResource(null)}
              className="map-bar-btn inline-flex min-h-11 items-center gap-1 rounded-[var(--radius-control)] border border-[var(--border)] px-2 text-[11px] sm:min-h-7"
            >
              <FilterX className="h-3 w-3" />
              Limpar
            </button>
          </div>
        ) : null}
        <button
          type="button"
          onClick={onOpenExpeditions}
          className="map-bar-btn inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border)] text-xs sm:min-h-8"
        >
          <Compass className="h-3.5 w-3.5" />
          Expedições{awayCount > 0 ? ` · ${awayCount} em campo` : ""}
        </button>
      </div>
    </details>
  );
}
