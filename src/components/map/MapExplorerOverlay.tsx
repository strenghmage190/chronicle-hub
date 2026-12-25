"use client";

import {
  ArrowUpRight,
  BookOpen,
  Compass,
  Layers,
  MapPin,
  Music2,
  Network,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MentionText } from "@/components/wiki/MentionText";
import { ambientEngine } from "@/lib/audio/ambientEngine";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  CampaignMapPin,
  CampaignMapZone,
  NpcComposite,
} from "@/lib/v5/types";
import { buildCampaignMentionTargets } from "@/lib/wiki/mentions";

type DrawerKey = "atlas" | "npcs" | "wiki" | "graph" | null;

interface MapExplorerOverlayProps {
  campaignId: string;
  activeMapId: string;
  allPins: CampaignMapPin[];
  selectedPin: CampaignMapPin | null;
  selectedZone: CampaignMapZone | null;
  npcs: NpcComposite[];
  factions: CampaignFaction[];
  locations: CampaignLocation[];
  isStoryteller: boolean;
  onSwitchMap: (mapId: string) => void;
  onSelectPin: (pinId: string) => void;
}

export function MapExplorerOverlay({
  campaignId,
  activeMapId,
  allPins,
  selectedPin,
  selectedZone,
  npcs,
  factions,
  locations,
  isStoryteller,
  onSwitchMap,
  onSelectPin,
}: MapExplorerOverlayProps) {
  const [openDrawer, setOpenDrawer] = useState<DrawerKey>(null);
  const [autoAudio, setAutoAudio] = useState(false);
  const [focusedNpcId, setFocusedNpcId] = useState<string | null>(null);

  const mentionTargets = useMemo(
    () => buildCampaignMentionTargets(campaignId, npcs, factions, locations),
    [campaignId, npcs, factions, locations]
  );

  // Auto-play ambient audio when selecting a pin or zone with ambientAudioUrl
  useEffect(() => {
    if (!autoAudio) return;
    const audioUrl = selectedPin?.ambientAudioUrl || selectedZone?.ambientAudioUrl;
    const audioLabel =
      selectedPin?.ambientAudioLabel ||
      selectedPin?.label ||
      selectedZone?.ambientAudioLabel ||
      selectedZone?.name;
    if (audioUrl) {
      void ambientEngine.playAmbient(audioUrl, audioLabel);
    }
  }, [autoAudio, selectedPin, selectedZone]);

  // Atlas: Main map + all discovered sub-maps
  const atlasMaps = useMemo(() => {
    const mainCount = allPins.filter((p) => !p.mapId || p.mapId === "main").length;
    const list: { id: string; label: string; count: number }[] = [
      { id: "main", label: "Mapa Principal", count: mainCount },
    ];
    const seen = new Set<string>(["main"]);

    for (const pin of allPins) {
      if (!pin.subMapId || seen.has(pin.subMapId)) continue;
      seen.add(pin.subMapId);
      const count = allPins.filter((p) => p.mapId === pin.subMapId).length;
      list.push({
        id: pin.subMapId,
        label: pin.label || "Sub-mapa",
        count,
      });
    }
    return list;
  }, [allPins]);

  // Resolve Wiki article for Verbete / Conexões drawers
  const resolvedEntity = useMemo(() => {
    if (focusedNpcId) {
      const npc = npcs.find((n) => n.id === focusedNpcId);
      if (npc) {
        const restricted = !isStoryteller && npc.visibilityState === "partial";
        return {
          kind: "npc" as const,
          id: npc.id,
          title: npc.name,
          subtitle: restricted ? "Informação restrita" : npc.details?.roleTitle || "NPC",
          imageUrl: npc.avatarUrl,
          body: restricted ? "Detalhes ainda ocultos pela Névoa de Guerra." : npc.details?.publicBio || "",
          href: `/c/${campaignId}/npcs?selected=${encodeURIComponent(npc.id)}`,
          audioUrl: null as string | null,
          audioLabel: null as string | null,
          locationId: restricted ? null : npc.details?.locationId ?? null,
          factionId: restricted ? null : npc.details?.factionId ?? null,
          subMapId: null as string | null,
        };
      }
    }

    if (selectedPin) {
      const loc = selectedPin.locationId
        ? locations.find((l) => l.id === selectedPin.locationId)
        : null;
      const fac = selectedPin.factionId
        ? factions.find((f) => f.id === selectedPin.factionId)
        : null;
      const npc = selectedPin.npcId
        ? npcs.find((n) => n.id === selectedPin.npcId)
        : null;

      return {
        kind: loc ? ("location" as const) : fac ? ("faction" as const) : npc ? ("npc" as const) : ("pin" as const),
        id: loc?.id || fac?.id || npc?.id || selectedPin.id,
        title: loc?.name || fac?.name || npc?.name || selectedPin.label,
        subtitle: selectedPin.subtitle || loc?.district || fac?.leaderName || "Marco do Mapa",
        imageUrl: loc?.coverUrl || loc?.imageUrl || fac?.coverUrl || fac?.crestUrl || npc?.avatarUrl || null,
        body: loc?.description || fac?.philosophy || selectedPin.description || "",
        href: loc
          ? `/c/${campaignId}/locations?selected=${encodeURIComponent(loc.id)}`
          : fac
            ? `/c/${campaignId}/factions?selected=${encodeURIComponent(fac.id)}`
            : npc
              ? `/c/${campaignId}/npcs?selected=${encodeURIComponent(npc.id)}`
              : null,
        audioUrl: selectedPin.ambientAudioUrl ?? null,
        audioLabel: selectedPin.ambientAudioLabel || selectedPin.label,
        locationId: loc?.id ?? selectedPin.locationId ?? null,
        factionId: fac?.id ?? selectedPin.factionId ?? null,
        subMapId: selectedPin.subMapId ?? null,
      };
    }

    if (selectedZone) {
      const fac = selectedZone.factionId
        ? factions.find((f) => f.id === selectedZone.factionId)
        : null;
      return {
        kind: fac ? ("faction" as const) : ("zone" as const),
        id: fac?.id || selectedZone.id,
        title: selectedZone.name,
        subtitle: fac ? `Território · ${fac.name}` : "Território",
        imageUrl: fac?.coverUrl || fac?.crestUrl || null,
        body: selectedZone.notes || fac?.philosophy || "",
        href: fac ? `/c/${campaignId}/factions?selected=${encodeURIComponent(fac.id)}` : null,
        audioUrl: selectedZone.ambientAudioUrl ?? null,
        audioLabel: selectedZone.ambientAudioLabel || selectedZone.name,
        locationId: null,
        factionId: fac?.id ?? selectedZone.factionId ?? null,
        subMapId: null,
      };
    }

    return null;
  }, [focusedNpcId, selectedPin, selectedZone, npcs, locations, factions, isStoryteller, campaignId]);

  const connectedNodes = useMemo(() => {
    if (!resolvedEntity) return [];
    const nodes: { key: string; label: string; kindLabel: string; onClick: () => void }[] = [];

    if (resolvedEntity.factionId && resolvedEntity.kind !== "faction") {
      const f = factions.find((x) => x.id === resolvedEntity.factionId);
      if (f) {
        nodes.push({
          key: `fac-${f.id}`,
          label: f.name,
          kindLabel: "Facção",
          onClick: () => setFocusedNpcId(null),
        });
      }
    }

    if (resolvedEntity.locationId && resolvedEntity.kind !== "location") {
      const l = locations.find((x) => x.id === resolvedEntity.locationId);
      if (l) {
        const pinForLoc = allPins.find((p) => p.locationId === l.id);
        nodes.push({
          key: `loc-${l.id}`,
          label: l.name,
          kindLabel: "Local",
          onClick: () => {
            setFocusedNpcId(null);
            if (pinForLoc) onSelectPin(pinForLoc.id);
          },
        });
      }
    }

    for (const n of npcs) {
      if (!isStoryteller && n.visibilityState === "partial") continue;
      if (
        (resolvedEntity.locationId && n.details?.locationId === resolvedEntity.locationId) ||
        (resolvedEntity.factionId && n.details?.factionId === resolvedEntity.factionId)
      ) {
        if (resolvedEntity.kind === "npc" && resolvedEntity.id === n.id) continue;
        nodes.push({
          key: `npc-${n.id}`,
          label: n.name,
          kindLabel: "NPC",
          onClick: () => setFocusedNpcId(n.id),
        });
      }
      if (nodes.length >= 8) break;
    }

    return nodes;
  }, [resolvedEntity, factions, locations, npcs, isStoryteller, allPins, onSelectPin]);

  const toggleDrawer = (key: Exclude<DrawerKey, null>) => {
    setOpenDrawer((prev) => (prev === key ? null : key));
  };

  return (
    <nav aria-label="Explorar mapa" className="pointer-events-none absolute inset-x-0 top-full z-[510] mt-1.5 flex flex-col items-end gap-2">
      {/* Compact Explorer Dock */}
      <div className="vvd-map-dock pointer-events-auto flex flex-wrap items-center gap-1.5 p-1.5">
        {(
          [
            { id: "atlas", label: "Atlas", Icon: Layers },
            { id: "npcs", label: "Personagens", Icon: Users },
            { id: "wiki", label: "Verbete", Icon: BookOpen },
            { id: "graph", label: "Conexões", Icon: Network },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            aria-label={label}
            title={label}
            type="button"
            aria-pressed={openDrawer === id}
            onClick={() => toggleDrawer(id)}
            className={cn(
              "inline-flex min-h-11 min-w-11 justify-center items-center gap-1.5 rounded-[var(--vvd-radius-sm)] border px-2.5 text-xs font-semibold transition",
              openDrawer === id
                ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                : "border-transparent text-[var(--text-secondary)] hover:border-[var(--vvd-border-subtle)] hover:text-[var(--text-primary)]"
            )}
          >
            <Icon className="h-3.5 w-3.5 text-[var(--vvd-accent)]" />
            <span className={cn(openDrawer !== id && "hidden sm:inline")}>{label}</span>
          </button>
        ))}

        <button
          type="button"
          aria-label="Auto-trilha"
          aria-pressed={autoAudio}
          onClick={() => setAutoAudio((v) => !v)}
          title="Tocar trilha automaticamente ao selecionar marcos"
          className={cn(
            "inline-flex min-h-11 min-w-11 justify-center items-center gap-1.5 rounded-[var(--vvd-radius-sm)] border px-2.5 text-xs font-semibold transition",
            autoAudio
              ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
              : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          )}
        >
          {autoAudio ? (
            <Volume2 className="h-3.5 w-3.5 text-[var(--vvd-accent)]" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" />
          )}
          <span className={cn(!autoAudio && "hidden md:inline")}>Auto-trilha</span>
        </button>
      </div>

      {/* Floating Explorer Drawer */}
      {openDrawer ? (
        <aside
          aria-label="Gaveta de exploração do mapa"
          className="vvd-map-drawer pointer-events-auto flex max-h-[clamp(9rem,100dvh_-_19rem,65dvh)] w-full max-w-sm flex-col overflow-hidden"
        >
          <header className="flex items-center justify-between gap-2 border-b border-[var(--vvd-border-subtle)] px-3.5 py-2.5">
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
              {openDrawer === "atlas"
                ? "Atlas de Mapas"
                : openDrawer === "npcs"
                  ? "Personagens na Cena"
                  : openDrawer === "wiki"
                    ? "Verbete & Trilha"
                    : "Conexões do Marco"}
            </h3>
            <button
              type="button"
              onClick={() => setOpenDrawer(null)}
              aria-label="Fechar gaveta"
              className="flex h-9 w-9 items-center justify-center rounded-[var(--vvd-radius-sm)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="chronicle-scroll min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3.5">
            {openDrawer === "atlas" ? (
              atlasMaps.map((m) => {
                const active = activeMapId === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSwitchMap(m.id)}
                    className={cn(
                      "flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[var(--vvd-radius-sm)] border px-3 py-2 text-left text-xs transition",
                      active
                        ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                        : "border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/60 text-[var(--text-secondary)] hover:border-[var(--vvd-accent)]"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2 font-semibold">
                      <Compass className="h-4 w-4 shrink-0 text-[var(--vvd-accent)]" />
                      <span className="truncate">{m.label}</span>
                    </span>
                    <span className="font-mono-num shrink-0 rounded bg-black/25 px-1.5 py-0.5 text-[11px]">
                      {m.count} pins
                    </span>
                  </button>
                );
              })
            ) : null}

            {openDrawer === "npcs" ? (
              npcs.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  Nenhum personagem visível nesta campanha.
                </p>
              ) : (
                npcs.map((npc) => {
                  const linkedPin = allPins.find((p) => p.npcId === npc.id);
                  return (
                    <button
                      key={npc.id}
                      type="button"
                      onClick={() => {
                        setFocusedNpcId(npc.id);
                        if (linkedPin) {
                          if (linkedPin.mapId && linkedPin.mapId !== activeMapId) {
                            onSwitchMap(linkedPin.mapId);
                          }
                          onSelectPin(linkedPin.id);
                        }
                        setOpenDrawer("wiki");
                      }}
                      className="flex min-h-[52px] w-full items-center gap-3 rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/60 p-2 text-left transition hover:border-[var(--vvd-accent)]"
                    >
                      {npc.avatarUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={npc.avatarUrl}
                          alt=""
                          loading="lazy"
                          className="h-9 w-9 shrink-0 rounded-[var(--vvd-radius-sm)] object-cover"
                        />
                      ) : (
                        <span className="font-display flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] text-xs font-bold text-[var(--vvd-accent)]">
                          {npc.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-[var(--text-primary)]">
                          {npc.name}
                        </span>
                        <span className="block truncate text-[11px] text-[var(--text-muted)]">
                          {linkedPin ? `No mapa: ${linkedPin.label}` : "Ver dossiê"}
                        </span>
                      </span>
                      {linkedPin ? (
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--vvd-accent)]" />
                      ) : null}
                    </button>
                  );
                })
              )
            ) : null}

            {openDrawer === "wiki" ? (
              !resolvedEntity ? (
                <p className="text-xs text-[var(--text-muted)]">
                  Clique em um pin, território ou personagem para ler seu verbete aqui sem sair do mapa.
                </p>
              ) : (
                <div className="space-y-3">
                  {resolvedEntity.imageUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={resolvedEntity.imageUrl}
                      alt={resolvedEntity.title}
                      loading="lazy"
                      className="h-36 w-full rounded-[var(--vvd-radius-sm)] object-cover"
                    />
                  ) : null}

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--vvd-accent)]">
                      {resolvedEntity.subtitle}
                    </p>
                    <h4 className="font-display text-lg font-bold text-[var(--text-primary)]">
                      {resolvedEntity.title}
                    </h4>
                  </div>

                  {resolvedEntity.audioUrl ? (
                    <button
                      type="button"
                      onClick={() =>
                        void ambientEngine.playAmbient(
                          resolvedEntity.audioUrl!,
                          resolvedEntity.audioLabel
                        )
                      }
                      className="btn-accent inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[var(--vvd-radius-sm)] px-3 text-xs font-semibold"
                    >
                      <Music2 className="h-4 w-4" />
                      Ouvir trilha: {resolvedEntity.audioLabel}
                    </button>
                  ) : null}

                  <MentionText
                    text={resolvedEntity.body}
                    targets={mentionTargets}
                    emptyFallback="Sem descrição detalhada."
                  />

                  <div className="flex flex-wrap gap-2 pt-1">
                    {resolvedEntity.subMapId ? (
                      <button
                        type="button"
                        onClick={() => onSwitchMap(resolvedEntity.subMapId!)}
                        className="btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3 text-xs font-semibold"
                      >
                        <Compass className="h-3.5 w-3.5" />
                        Entrar no Sub-mapa
                      </button>
                    ) : null}
                    {resolvedEntity.href ? (
                      <Link
                        href={resolvedEntity.href}
                        className="btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3 text-xs font-semibold"
                      >
                        Abrir na Wiki <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : null}
                  </div>
                </div>
              )
            ) : null}

            {openDrawer === "graph" ? (
              !resolvedEntity ? (
                <p className="text-xs text-[var(--text-muted)]">
                  Selecione um marco ou território para visualizar suas conexões imediatas.
                </p>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] p-3 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--vvd-accent)]">
                      Foco Atual
                    </p>
                    <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                      {resolvedEntity.title}
                    </p>
                  </div>

                  {connectedNodes.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">
                      Nenhuma entidade vinculada diretamente a este marco.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {connectedNodes.map((node) => (
                        <button
                          key={node.key}
                          type="button"
                          onClick={() => {
                            node.onClick();
                            setOpenDrawer("wiki");
                          }}
                          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/60 px-3 py-2 text-left text-xs hover:border-[var(--vvd-accent)]"
                        >
                          <span className="truncate font-semibold text-[var(--text-primary)]">
                            {node.label}
                          </span>
                          <span className="shrink-0 text-[10px] uppercase text-[var(--vvd-accent)]">
                            {node.kindLabel}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )
            ) : null}
          </div>
        </aside>
      ) : null}
    </nav>
  );
}
