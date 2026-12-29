"use client";
import "./ordem-world.css";
import "./beyonders-world.css";
import "./etmos-roots.css";
import "./v5-schrecknet.css";
import "./v20-codex-world.css";
import "./assimilacao-world.css";

import {
  ArrowUpRight,
  Building2,
  Calendar,
  Lock,
  MapPin,
  Maximize2,
  Minus,
  Network,
  Plus,
  RotateCcw,
  Search,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
  TimelineEvent,
} from "@/lib/v5/types";
import {
  buildWorldGraph,
  getConnectedNeighborhood,
  type WorldGraphNode,
  type WorldGraphNodeKind,
} from "@/lib/wiki/worldGraph";

interface WorldGraphCanvasProps {
  campaignId: string;
  npcs: NpcComposite[];
  factions: CampaignFaction[];
  locations: CampaignLocation[];
  events: TimelineEvent[];
  isStoryteller: boolean;
}

const KIND_META: Record<
  WorldGraphNodeKind,
  { label: string; Icon: typeof Users; toneClass: string }
> = {
  npc: { label: "NPC", Icon: Users, toneClass: "text-[var(--vvd-accent)]" },
  faction: { label: "Facção", Icon: Building2, toneClass: "text-amber-300" },
  location: { label: "Local", Icon: MapPin, toneClass: "text-sky-300" },
  event: { label: "Marco", Icon: Calendar, toneClass: "text-rose-300" },
};

export function WorldGraphCanvas(props: WorldGraphCanvasProps) {
  return <CampaignGraph key={props.campaignId} {...props} />;
}

function CampaignGraph({
  campaignId,
  npcs,
  factions,
  locations,
  events,
  isStoryteller,
}: WorldGraphCanvasProps) {
  const storageKey = `chronicle:world-graph-pos:${campaignId}`;
  const [kindFilter, setKindFilter] = useState<WorldGraphNodeKind | "all">("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(0.9);
  const [pan, setPan] = useState({ x: 40, y: 20 });
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = window.localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as Record<string, { x: number; y: number }>) : {};
    } catch {
      return {};
    }
  });

  const dragRef = useRef<
    | { mode: "pan"; startX: number; startY: number; origX: number; origY: number }
    | { mode: "node"; nodeId: string; startX: number; startY: number; origX: number; origY: number }
    | null
  >(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(positions));
    } catch {
      // ignore storage errors
    }
  }, [positions, storageKey]);

  const baseGraph = useMemo(
    () =>
      buildWorldGraph({
        campaignId,
        npcs,
        factions,
        locations,
        events,
        isStoryteller,
      }),
    [campaignId, npcs, factions, locations, events, isStoryteller]
  );

  const nodesWithPositions = useMemo<WorldGraphNode[]>(() => {
    const q = search.trim().toLowerCase();
    return baseGraph.nodes
      .filter((n) => (kindFilter === "all" ? true : n.kind === kindFilter))
      .filter((n) =>
        q
          ? n.label.toLowerCase().includes(q) || n.subtitle.toLowerCase().includes(q)
          : true
      )
      .map((n) => {
        const custom = positions[n.id];
        return custom ? { ...n, x: custom.x, y: custom.y } : n;
      });
  }, [baseGraph.nodes, kindFilter, search, positions]);

  const visibleNodeMap = useMemo(
    () => new Map(nodesWithPositions.map((n) => [n.id, n])),
    [nodesWithPositions]
  );

  const visibleEdges = useMemo(
    () =>
      baseGraph.edges.filter(
        (e) => visibleNodeMap.has(e.from) && visibleNodeMap.has(e.to)
      ),
    [baseGraph.edges, visibleNodeMap]
  );

  const neighborhood = useMemo(
    () =>
      selectedId
        ? getConnectedNeighborhood(selectedId, visibleEdges)
        : null,
    [selectedId, visibleEdges]
  );

  const selectedNode = selectedId ? visibleNodeMap.get(selectedId) ?? null : null;

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-graph-node], button, input")) return;
    dragRef.current = {
      mode: "pan",
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    if (d.mode === "pan") {
      setPan({
        x: d.origX + (e.clientX - d.startX),
        y: d.origY + (e.clientY - d.startY),
      });
    } else {
      const dx = (e.clientX - d.startX) / zoom;
      const dy = (e.clientY - d.startY) / zoom;
      setPositions((prev) => ({
        ...prev,
        [d.nodeId]: { x: Math.round(d.origX + dx), y: Math.round(d.origY + dy) },
      }));
    }
  };

  const stopDrag = () => {
    dragRef.current = null;
  };

  if (baseGraph.nodes.length === 0) {
    return (
      <div className="vvd-canvas-stage flex min-h-[360px] flex-col items-center justify-center gap-3 p-8 text-center">
        <Network className="h-9 w-9 text-[var(--vvd-accent)]" />
        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
          Grafo do Mundo vazio
        </h3>
        <p className="max-w-md text-sm text-[var(--text-secondary)]">
          Cadastre NPCs, Facções, Locais ou Eventos da Timeline para visualizar a teia de conexões da campanha.
        </p>
      </div>
    );
  }

  return (
    <div className="world-graph space-y-3">
      {/* Toolbar */}
      <div className="vvd-surface flex flex-wrap items-center justify-between gap-2 p-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-3 left-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar nós do mundo..."
              className="input-dark min-h-11 w-full rounded-[var(--vvd-radius-sm)] pr-3 pl-8 text-xs"
            />
          </div>

          {(
            [
              ["all", "Todos"],
              ["npc", "NPCs"],
              ["faction", "Facções"],
              ["location", "Locais"],
              ["event", "Marcos"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={kindFilter === id}
              onClick={() => setKindFilter(id)}
              className={cn(
                "min-h-11 rounded-[var(--vvd-radius-sm)] border px-2.5 text-xs font-semibold transition",
                kindFilter === id
                  ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                  : "border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)] text-[var(--text-secondary)]"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="font-mono-num hidden px-2 text-xs text-[var(--text-muted)] sm:inline">
            {nodesWithPositions.length} nós · {visibleEdges.length} elos
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.15).toFixed(2))))}
            aria-label="Diminuir zoom"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-primary)]"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))}
            aria-label="Aumentar zoom"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-primary)]"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(0.9);
              setPan({ x: 40, y: 20 });
            }}
            title="Centralizar"
            aria-label="Centralizar grafo"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-secondary)]"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setPositions({})}
            title="Resetar posições"
            aria-label="Resetar posições"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-secondary)]"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Interactive Canvas */}
      <div
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={stopDrag}
        onPointerLeave={stopDrag}
        className="vvd-canvas-stage vvd-canvas-interactive w-full cursor-grab select-none active:cursor-grabbing"
      >
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: "0 0",
          }}
          className="relative h-[1200px] w-[1600px]"
        >
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            width={1600}
            height={1200}
          >
            {visibleEdges.map((edge) => {
              const fromNode = visibleNodeMap.get(edge.from);
              const toNode = visibleNodeMap.get(edge.to);
              if (!fromNode || !toNode) return null;
              const highlighted = neighborhood ? neighborhood.edgeIds.has(edge.id) : true;
              const x1 = fromNode.x + 92;
              const y1 = fromNode.y + 28;
              const x2 = toNode.x + 92;
              const y2 = toNode.y + 28;
              return (
                <g key={edge.id} opacity={highlighted ? 0.85 : 0.14}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={
                      edge.tone === "rival"
                        ? "#e11d48"
                        : edge.tone === "ally"
                          ? "#2ec486"
                          : "var(--vvd-accent)"
                    }
                    strokeWidth={highlighted && neighborhood ? 2.2 : 1.3}
                    strokeDasharray={edge.tone === "event" ? "5 4" : undefined}
                  />
                </g>
              );
            })}
          </svg>

          {nodesWithPositions.map((node) => {
            const meta = KIND_META[node.kind];
            const Icon = meta.Icon;
            const isSelected = selectedId === node.id;
            const dimmed = neighborhood ? !neighborhood.nodeIds.has(node.id) : false;

            return (
              <div
                key={node.id}
                data-graph-node
                data-selected={isSelected || undefined}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  dragRef.current = {
                    mode: "node",
                    nodeId: node.id,
                    startX: e.clientX,
                    startY: e.clientY,
                    origX: node.x,
                    origY: node.y,
                  };
                  setSelectedId(node.id);
                }}
                style={{ left: `${node.x}px`, top: `${node.y}px`, width: "184px" }}
                className={cn(
                  "vvd-graph-node absolute flex cursor-move items-center gap-2.5 p-2",
                  dimmed && "opacity-30"
                )}
              >
                {node.imageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={node.imageUrl}
                    alt=""
                    loading="lazy"
                    className="h-9 w-9 shrink-0 rounded-[var(--vvd-radius-sm)] object-cover"
                  />
                ) : (
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]">
                    <Icon className={cn("h-4 w-4", meta.toneClass)} />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                      {node.label}
                    </span>
                    {node.isHidden ? (
                      <Lock className="h-3 w-3 shrink-0 text-amber-400" />
                    ) : null}
                  </div>
                  <p className="truncate text-[10px] text-[var(--text-muted)]">
                    {meta.label}{node.subtitle && node.subtitle !== meta.label ? " · " + node.subtitle : ""}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Node Inspector Footer */}
      {selectedNode ? (
        <div className="vvd-surface flex flex-wrap items-center justify-between gap-3 p-3.5">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--vvd-accent)]">
              {KIND_META[selectedNode.kind].label} · {selectedNode.subtitle}
            </p>
            <h4 className="font-display [overflow-wrap:anywhere] text-base font-bold text-[var(--text-primary)]">
              {selectedNode.label}
            </h4>
          </div>
          <Link
            href={selectedNode.href}
            className="btn-accent inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3.5 text-xs font-semibold"
          >
            Abrir registro <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      ) : null}
    </div>
  );
}
