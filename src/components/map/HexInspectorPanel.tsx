"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ChevronDown,
  Compass,
  Dices,
  DoorOpen,
  GitBranch,
  PackageCheck,
  Trash2,
  X,
} from "lucide-react";
import {
  HEX_BIOMES,
  HEX_DANGER_META,
  HEX_RESERVE_KEYS,
  HEX_RESERVE_META,
  HEX_RESOURCE_STATUS_META,
  axialToLatLng,
  hexDistance,
} from "@/lib/map/hexGrid";
import { MAP_RESOURCE_ICONS } from "./mapResourceIcons";
import { cn } from "@/lib/utils";
import type {
  CampaignMapHex,
  MapCertainty,
  MapHexBiome,
  MapHexDanger,
  MapHexResourceKey,
  MapHexResources,
  MapHexResourceStatus,
} from "@/lib/v5/types";

interface HexInspectorPanelProps {
  campaignId: string;
  campaignSystem: string;
  hex: CampaignMapHex | null;
  isFrontier: boolean;
  coords: { q: number; r: number };
  refugeName: string;
  hoursPerHex: number;
  canDelete: boolean;
  canExpedition: boolean;
  saving: boolean;
  onSave: (data: {
    q: number;
    r: number;
    name: string;
    biome: MapHexBiome;
    danger: MapHexDanger;
    certainty: MapCertainty;
    looted: boolean;
    resources: MapHexResources;
    notes: string;
  }) => Promise<void>;
  onDelete: () => Promise<void>;
  onClose: () => void;
  onExpandPointcrawl: (origin: { label: string; lat: number; lng: number }) => void;
  onOpenExpedition: (destinationTitle: string, hexId: string) => void;
  onRollExplore: (kind: "map" | "track", title: string) => void;
}

const NEXT_STATUS: Record<MapHexResourceStatus, MapHexResourceStatus | undefined> = {
  available: "scarce",
  scarce: "depleted",
  depleted: undefined,
};

export function HexInspectorPanel({
  campaignId,
  campaignSystem,
  hex,
  isFrontier,
  coords,
  refugeName,
  hoursPerHex,
  canDelete,
  canExpedition,
  saving,
  onSave,
  onDelete,
  onClose,
  onExpandPointcrawl,
  onOpenExpedition,
  onRollExplore,
}: HexInspectorPanelProps) {
  const isOriginRefuge = coords.q === 0 && coords.r === 0;
  const dist = hexDistance({ q: 0, r: 0 }, coords);

  const [name, setName] = useState("");
  const [biome, setBiome] = useState<MapHexBiome>(isOriginRefuge ? "refuge" : "forest");
  const [danger, setDanger] = useState<MapHexDanger>(isOriginRefuge ? "safe" : "caution");
  const [certainty, setCertainty] = useState<MapCertainty>("confirmed");
  const [looted, setLooted] = useState(false);
  const [resources, setResources] = useState<MapHexResources>({});
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (hex) {
      setName(hex.name);
      setBiome(hex.biome);
      setDanger(hex.danger);
      setCertainty(hex.certainty);
      setLooted(hex.looted);
      setResources({ ...hex.resources });
      setNotes(hex.notes);
    } else {
      setName(isOriginRefuge ? refugeName || "Refúgio" : "");
      setBiome(isOriginRefuge ? "refuge" : "forest");
      setDanger(isOriginRefuge ? "safe" : "caution");
      setCertainty("confirmed");
      setLooted(false);
      setResources({});
      setNotes("");
    }
  }, [hex, coords.q, coords.r, isOriginRefuge, refugeName]);

  const effectiveTitle =
    name.trim() ||
    (isOriginRefuge ? refugeName || "Refúgio" : `Setor (${coords.q}, ${coords.r})`);

  const handleCycleResource = (key: MapHexResourceKey) => {
    setResources((prev) => {
      const current = prev[key];
      const next = current ? NEXT_STATUS[current] : "available";
      if (next) return { ...prev, [key]: next };
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSave({
      q: coords.q,
      r: coords.r,
      name: name.trim(),
      biome,
      danger,
      certainty,
      looted,
      resources,
      notes: notes.trim(),
    });
  };

  const availableBiomes = isOriginRefuge
    ? HEX_BIOMES
    : HEX_BIOMES.filter((b) => b.id !== "refuge");

  const choice = "btn-ghost-glass min-h-11 min-w-0 rounded-[var(--radius-control)] border border-[var(--border)] text-[11px] leading-tight sm:min-h-7";
  const selected = "bg-[var(--accent-soft)]! text-[var(--text-primary)]";
  const action = "btn-ghost-glass inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1 rounded-[var(--radius-control)] px-1 text-[10px] font-medium sm:min-h-7";

  return (
    <aside
      aria-label="Inspetor de Hexágono"
      className="pointer-events-auto absolute top-16 right-3 bottom-36 z-[510] flex w-[368px] max-w-[calc(100%-24px)] flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] shadow-2xl sm:bottom-auto sm:max-h-[calc(100%-9rem)]"
    >
      <header className="flex shrink-0 items-center gap-2 border-b border-[var(--border)] px-3 py-1.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[10px] text-[var(--text-secondary)]">
            <span className="font-mono-num font-semibold text-[var(--accent)]">
              Hex ({coords.q}, {coords.r})
            </span>
            <span>
              {isOriginRefuge ? "Refúgio Central" : `A ${dist} hex${dist === 1 ? "" : "es"} · ~${dist * hoursPerHex}h`}
            </span>
          </div>
          <h2 className="font-display truncate text-sm font-semibold" title={effectiveTitle}>
            {name.trim() || (isFrontier ? "Novo setor" : effectiveTitle)}
          </h2>
        </div>
        {!isFrontier && !isOriginRefuge && canDelete ? (
          <button
            type="button"
            disabled={saving}
            onClick={() => void onDelete()}
            className="btn-danger grid h-11 w-11 shrink-0 place-items-center rounded-[var(--radius-control)] sm:h-7 sm:w-7"
            title="Apagar hexágono"
            aria-label="Apagar hexágono"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        ) : null}
        <button
          type="button"
          onClick={onClose}
          className="btn-ghost-glass grid h-11 w-11 shrink-0 place-items-center rounded-[var(--radius-control)] sm:h-7 sm:w-7"
          aria-label="Fechar inspetor de hexágono"
        >
          <X className="h-4 w-4" />
        </button>
      </header>

      <form onSubmit={(e) => void handleSubmit(e)} className="flex min-h-0 flex-1 flex-col">
        <div className="chronicle-scroll min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-2">
          <label className="block space-y-1">
            <span className="text-[11px] text-[var(--text-secondary)]">Nome do setor</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={120}
              placeholder="Ex.: Supermercado Alagado"
              className="input-dark min-h-11 w-full rounded-[var(--radius-control)] px-2 text-xs sm:min-h-7"
            />
          </label>

          <fieldset>
            <legend className="mb-1 text-[11px] text-[var(--text-secondary)]">Bioma</legend>
            <div className={cn("grid gap-1", isOriginRefuge ? "grid-cols-5" : "grid-cols-4")}>
              {availableBiomes.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBiome(b.id)}
                  aria-pressed={biome === b.id}
                  title={b.label}
                  className={cn(choice, "flex min-h-11 flex-col items-center justify-center gap-0.5 px-0.5 py-1", biome === b.id && [selected, "border-[var(--accent)]!"])}
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex h-4 w-4 items-center justify-center rounded-full"
                    style={{ backgroundColor: b.fillColor, border: `1px solid ${b.borderColor}`, color: b.accentColor }}
                    dangerouslySetInnerHTML={{ __html: b.svg }}
                  />
                  <span className="max-w-full truncate">{b.shortLabel}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-1 text-[11px] text-[var(--text-secondary)]">Recursos encontrados</legend>
            <div className="grid grid-cols-6 gap-1">
              {HEX_RESERVE_KEYS.map((key) => {
                const resource = HEX_RESERVE_META[key];
                const Icon = MAP_RESOURCE_ICONS[key];
                const status = resources[key];
                const current = status ? HEX_RESOURCE_STATUS_META[status] : null;
                const next = status ? NEXT_STATUS[status] : "available";
                const title = `${resource.label}: ${current?.label ?? "não encontrado"}. ${next ? `Marcar como ${HEX_RESOURCE_STATUS_META[next].label.toLowerCase()}` : "Remover recurso"}`;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleCycleResource(key)}
                    className={cn(choice, "relative grid place-items-center", current && selected)}
                    style={current ? { borderColor: current.color } : undefined}
                    title={title}
                    aria-label={title}
                  >
                    <Icon className="h-4 w-4" style={{ color: current ? resource.color : "var(--text-secondary)" }} />
                    {current ? (
                      <span
                        className="absolute right-1 bottom-1 h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: current.color }}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-1 text-[11px] text-[var(--text-secondary)]">Perigo e estado</legend>
            <div className="grid grid-cols-[repeat(4,minmax(0,1fr))_1.4fr_1.4fr] gap-1">
              {(["safe", "caution", "dangerous", "deadly"] as const).map((level) => {
                const meta = HEX_DANGER_META[level];
                const active = danger === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDanger(level)}
                    aria-pressed={active}
                    aria-label={meta.label}
                    title={meta.label}
                    className={cn(choice, active && selected)}
                    style={active ? { borderColor: meta.color, color: meta.color } : undefined}
                  >
                    {meta.label.slice(0, 3)}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setCertainty((value) => value === "confirmed" ? "rumor" : "confirmed")}
                aria-pressed={certainty === "rumor"}
                title="Marcar como rumor"
                className={cn(choice, certainty === "rumor" && [selected, "border-[var(--accent)]!"])}
              >
                Rumor
              </button>
              <button
                type="button"
                onClick={() => setLooted((value) => !value)}
                aria-pressed={looted}
                aria-label="Saqueado"
                title="Saqueado"
                className={cn(choice, "grid place-items-center", looted && [selected, "border-[var(--accent)]!"])}
              >
                <PackageCheck className="h-4 w-4" />
              </button>
            </div>
          </fieldset>

          <label className="block space-y-1">
            <span className="text-[11px] text-[var(--text-secondary)]">Notas rápidas</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              maxLength={2000}
              placeholder="Vestígios, perigos, atalhos..."
              className="input-dark block w-full resize-none rounded-[var(--radius-control)] px-2 py-1 text-xs"
            />
          </label>

          <details key={`${coords.q}_${coords.r}`} open={!isFrontier} className="group border-t border-[var(--border)]">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1 text-[11px] text-[var(--text-secondary)] sm:min-h-7">
              <ChevronDown className="h-3.5 w-3.5 -rotate-90 group-open:rotate-0" />
              Ações de mesa
            </summary>
            <div className="flex gap-1">
              <button type="button" onClick={() => onRollExplore("map", effectiveTitle)} className={action} title="Rolar Percepção + Geografia">
                <Dices className="h-3 w-3 shrink-0" />
                Mapear
              </button>
              <button type="button" onClick={() => onRollExplore("track", effectiveTitle)} className={action} title="Rolar Sagacidade + Sobrevivência">
                <Compass className="h-3 w-3 shrink-0" />
                Rastrear
              </button>
              <button
                type="button"
                onClick={() => onExpandPointcrawl({ label: effectiveTitle, ...axialToLatLng(coords.q, coords.r) })}
                className={action}
                title="Expandir Pointcrawl"
              >
                <GitBranch className="h-3 w-3 shrink-0" />
                Expandir
              </button>
              {canExpedition && !isOriginRefuge ? (
                <button
                  type="button"
                  onClick={() => onOpenExpedition(effectiveTitle, `${coords.q}_${coords.r}`)}
                  className={action}
                >
                  <Compass className="h-3 w-3 shrink-0" />
                  Expedição
                </button>
              ) : isOriginRefuge && campaignSystem === "assimilacao" ? (
                <Link href={`/c/${campaignId}/group`} className={action} title="Entrar no Refúgio">
                  <DoorOpen className="h-3 w-3 shrink-0" />
                  Refúgio
                </Link>
              ) : null}
            </div>
          </details>
        </div>

        <footer className="shrink-0 border-t border-[var(--border)] p-2">
          <button
            type="submit"
            disabled={saving}
            className="btn-accent min-h-11 w-full rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-semibold sm:min-h-8"
          >
            {saving ? "Salvando..." : isFrontier ? "Registrar Hexágono" : "Salvar Alterações"}
          </button>
        </footer>
      </form>
    </aside>
  );
}
