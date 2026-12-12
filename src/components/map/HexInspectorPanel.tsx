"use client";

import { useEffect, useState, type ReactNode, type FormEvent } from "react";
import {
  Compass,
  Dices,
  GitBranch,
  PackageCheck,
  ShieldAlert,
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
  onPublishTerrain?: () => void;
  refugeControls?: ReactNode;
  isRefuge: boolean;
  origin?: { q: number; r: number };
  hex: CampaignMapHex | null;
  isFrontier: boolean;
  coords: { q: number; r: number };
  refugeName: string;
  hoursPerHex?: number;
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
  onExpandPointcrawl?: (origin: { label: string; lat: number; lng: number }) => void;
  onOpenExpedition?: (destinationTitle: string, hexId: string) => void;
  onRollExplore?: (kind: "map" | "track", title: string) => void;
}

const NEXT_STATUS: Record<MapHexResourceStatus, MapHexResourceStatus> = {
  available: "scarce",
  scarce: "depleted",
  depleted: "available",
};

export function HexInspectorPanel({
  onPublishTerrain,
  refugeControls,
  isRefuge,
  origin = { q: 0, r: 0 },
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
  const dist = hexDistance(origin, coords);

  const [name, setName] = useState("");
  const [biome, setBiome] = useState<MapHexBiome>("forest");
  const [danger, setDanger] = useState<MapHexDanger>("caution");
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
      setName("");
      setBiome("forest");
      setDanger("caution");
      setCertainty("confirmed");
      setLooted(false);
      setResources({});
      setNotes("");
    }
  }, [hex, coords.q, coords.r]);

  const effectiveTitle =
    name.trim() ||
    (isRefuge ? refugeName || "Refúgio" : `Setor (${coords.q}, ${coords.r})`);

  const handleToggleResource = (key: MapHexResourceKey) => {
    setResources((prev) => {
      const cur = prev[key];
      if (!cur) return { ...prev, [key]: "available" };
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const handleCycleResource = (key: MapHexResourceKey) => {
    setResources((prev) => {
      const cur = prev[key] ?? "available";
      return { ...prev, [key]: NEXT_STATUS[cur] };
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

  const availableBiomes = isRefuge
    ? HEX_BIOMES
    : HEX_BIOMES.filter((b) => b.id !== "refuge");

  return (
    <aside
      aria-label="Inspetor de Hexágono"
      className="chronicle-scroll pointer-events-auto absolute top-16 right-3 bottom-24 z-[510] flex w-[340px] max-w-[calc(100vw-24px)] flex-col overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/95 p-3.5 shadow-2xl backdrop-blur-md md:bottom-20"
    >
      <div className="flex items-start justify-between gap-2 border-b border-[var(--border)] pb-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-mono-num rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
              ({coords.q}, {coords.r})
            </span>
            <span className="text-[10px] font-medium text-[var(--text-muted)]">
              {isRefuge
                ? refugeName
                : `A ${dist} hex${dist > 1 ? "es" : ""}${hoursPerHex === undefined ? "" : ` · ~${dist * hoursPerHex}h`}`}
            </span>
          </div>
          <h2 className="font-display mt-1 truncate text-sm font-semibold text-[var(--text-primary)]">
            {isFrontier && onRollExplore ? "Explorar Novo Setor" : effectiveTitle}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-[var(--text-muted)] transition hover:bg-white/5 hover:text-[var(--text-primary)]"
          aria-label="Fechar inspetor de hexágono"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-3 flex min-h-0 flex-1 flex-col gap-3">
        <div className="chronicle-scroll min-h-0 flex-1 space-y-3 overflow-y-auto">
          {refugeControls}
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-[var(--text-secondary)]">
              Nome do setor (opcional)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={120}
              placeholder={isRefuge ? refugeName || "Refúgio" : "Ex.: Supermercado Alagado"}
              className="input-dark w-full rounded-lg px-2.5 py-1.5 text-xs"
            />
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">
              Bioma / Terreno
            </span>
            <div className="grid grid-cols-2 gap-1">
              {availableBiomes.map((b) => {
                const active = biome === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBiome(b.id)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left text-[11px] font-medium transition",
                      active
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                        : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-white/5"
                    )}
                  >
                    <span
                      className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: b.fillColor,
                        border: `1px solid ${b.borderColor}`,
                        color: b.accentColor,
                      }}
                      dangerouslySetInnerHTML={{ __html: b.svg }}
                    />
                    <span className="truncate">{b.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                Recursos encontrados
              </span>
              <button
                type="button"
                onClick={() => setLooted((v) => !v)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold transition",
                  looted
                    ? "border-[var(--accent)]/50 bg-[var(--bg-surface-elevated)]/60 text-[var(--accent-muted)]"
                    : "border-[var(--border)] text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-primary)]"
                )}
              >
                <PackageCheck className="h-3 w-3" />
                {looted ? "Saqueado" : "Marcar Saqueado"}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {HEX_RESERVE_KEYS.map((key) => {
                const rMeta = HEX_RESERVE_META[key];
                const status = resources[key];
                const stMeta = status ? HEX_RESOURCE_STATUS_META[status] : null;
                return (
                  <div
                    key={key}
                    className={cn(
                      "flex items-center justify-between gap-1 rounded-lg border px-2 py-1 transition",
                      status
                        ? "border-white/20 bg-white/[0.04]"
                        : "border-[var(--border)] opacity-75 hover:opacity-100"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleResource(key)}
                      className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-[11px] font-medium text-[var(--text-primary)]"
                      title={status ? `Remover ${rMeta.label}` : `Adicionar ${rMeta.label}`}
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: rMeta.color }}
                      />
                      <span className="truncate">{rMeta.label}</span>
                    </button>
                    {status && stMeta ? (
                      <button
                        type="button"
                        onClick={() => handleCycleResource(key)}
                        className="shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase transition hover:brightness-110"
                        style={{
                          backgroundColor: `${stMeta.color}22`,
                          color: stMeta.color,
                        }}
                        title="Alternar disponibilidade"
                      >
                        {stMeta.shortLabel}
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          <details key={coords.q + "_" + coords.r} className="space-y-2">
            <summary className="cursor-pointer text-xs font-medium text-[var(--text-secondary)]">Detalhes do setor</summary>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-secondary)]">Certeza</span>
                <div className="grid grid-cols-2 gap-1">
                  {(
                    [
                      { id: "confirmed", label: "Confirm." },
                      { id: "rumor", label: "Rumor ?" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCertainty(opt.id)}
                      className={cn(
                        "rounded-md border py-1 text-[10px] font-semibold transition",
                        certainty === opt.id
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                          : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-white/5"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span className="flex items-center gap-1 text-[11px] font-medium text-[var(--text-secondary)]">
                  <ShieldAlert className="h-3 w-3" />
                  Perigo
                </span>
                <div className="grid grid-cols-2 gap-1">
                  {(["safe", "caution", "dangerous", "deadly"] as MapHexDanger[]).map((d) => {
                    const dm = HEX_DANGER_META[d];
                    const active = danger === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDanger(d)}
                        className={cn(
                          "rounded-md border px-1.5 py-0.5 text-[10px] font-semibold transition",
                          active
                            ? "border-white/40 bg-white/15 text-[var(--text-primary)]"
                            : "border-[var(--border)] text-[var(--text-muted)] hover:bg-white/5"
                        )}
                        style={active ? { borderColor: dm.color, color: dm.color } : undefined}
                      >
                        {dm.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Notas rápidas
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                maxLength={2000}
                placeholder="Vestígios, perigos, atalhos..."
                className="input-dark w-full resize-none rounded-lg px-2.5 py-1.5 text-xs"
              />
            </div>
          </details>

          {!isFrontier && onRollExplore && onExpandPointcrawl && onOpenExpedition ? (
            <div className="space-y-1.5 border-t border-[var(--border)] pt-2.5">
              <span className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Ações de Mesa
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onRollExplore("map", effectiveTitle)}
                  className="btn-ghost-glass inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium"
                  title="Rolar Percepção + Geografia"
                >
                  <Dices className="h-3.5 w-3.5 text-amber-300" />
                  <span className="truncate">Mapear</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRollExplore("track", effectiveTitle)}
                  className="btn-ghost-glass inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium"
                  title="Rolar Sagacidade + Sobrevivência"
                >
                  <Compass className="h-3.5 w-3.5 text-amber-300" />
                  <span className="truncate">Rastrear</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const center = axialToLatLng(coords.q, coords.r);
                    onExpandPointcrawl({
                      label: effectiveTitle,
                      lat: center.lat,
                      lng: center.lng,
                    });
                  }}
                  className="btn-ghost-glass inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium"
                >
                  <GitBranch className="h-3.5 w-3.5 text-amber-300" />
                  <span className="truncate">+ Expandir</span>
                </button>
                {canExpedition && !isRefuge ? (
                  <button
                    type="button"
                    onClick={() => onOpenExpedition(effectiveTitle, `${coords.q}_${coords.r}`)}
                    className="btn-ghost-glass inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium"
                  >
                    <Compass className="h-3.5 w-3.5 text-[var(--accent-muted)]" />
                    <span className="truncate">Expedição</span>
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          {onPublishTerrain && hex ? (
            <button
              type="button"
              disabled={saving}
              onClick={onPublishTerrain}
              className="btn-ghost-glass rounded-[var(--radius-control)] px-3 py-2 text-xs font-semibold"
            >
              Revelar terreno aos jogadores
            </button>
          ) : null}

        </div>
        <div className="shrink-0 flex items-center gap-2 border-t border-[var(--border)] pt-2.5">
          {!isFrontier && !isRefuge && canDelete ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => void onDelete()}
              className="btn-danger grid h-8 w-8 shrink-0 place-items-center rounded-xl disabled:opacity-50"
              title="Apagar hexágono"
              aria-label="Apagar hexágono"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          ) : null}
          <button
            type="submit"
            disabled={saving}
            className="btn-accent flex-1 rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-50"
          >
            {saving
              ? "Processando..."
              : isFrontier
                ? "Registrar Hexágono"
                : "Salvar Alterações"}
          </button>
        </div>
      </form>
    </aside>
  );
}
