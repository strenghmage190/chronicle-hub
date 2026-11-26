"use client";

import "@xyflow/react/dist/style.css";
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  type Connection,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import {
  Building2,
  Eye,
  EyeOff,
  GitBranchPlus,
  HeartHandshake,
  LayoutGrid,
  Network,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserRound,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignCharacters } from "@/lib/firebase/characters";
import {
  createRelationEdge,
  deleteRelationEdge,
  deleteRelationNode,
  makeRelationNodeId,
  subscribeRelationNodes,
  subscribeRelations,
  updateRelationEdge,
  upsertRelationNode,
} from "@/lib/firebase/relations";
import {
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
} from "@/lib/firebase/wiki";
import { getSystemMeta } from "@/lib/systems/catalog";
import { normalizeGenericData } from "@/lib/systems/generic";
import { normalizeOrdemData } from "@/lib/systems/ordem";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  CharacterData,
  NpcComposite,
  NpcRelationship,
  RelationEdgeRecord,
  RelationEdgeType,
  RelationNodeEntityType,
  RelationNodeRecord,
} from "@/lib/v5/types";

const EDGE_TYPE_META: Record<
  RelationEdgeType,
  { label: string; color: string; pillClass: string }
> = {
  family: {
    label: "Família / Linhagem / Senhor",
    color: "#f59e0b",
    pillClass: "border-amber-500/45 bg-amber-950/50 text-amber-200",
  },
  ally: {
    label: "Aliado",
    color: "#10b981",
    pillClass: "border-emerald-500/45 bg-emerald-950/50 text-emerald-200",
  },
  rival: {
    label: "Rival / Hostil",
    color: "#f43f5e",
    pillClass: "border-rose-500/45 bg-rose-950/55 text-rose-200",
  },
  member: {
    label: "Membro de",
    color: "#06b6d4",
    pillClass: "border-cyan-500/45 bg-cyan-950/50 text-cyan-200",
  },
  investigating: {
    label: "Investigando",
    color: "#8b5cf6",
    pillClass: "border-violet-500/45 bg-violet-950/50 text-violet-200",
  },
  debt: {
    label: "Deve Favor",
    color: "#f97316",
    pillClass: "border-orange-500/45 bg-orange-950/50 text-orange-200",
  },
  custom: {
    label: "Vínculo",
    color: "#a1a1aa",
    pillClass: "border-zinc-500/45 bg-zinc-900/70 text-zinc-200",
  },
};

const NPC_REL_META: Record<
  NpcRelationship,
  { label: string; badgeClass: string }
> = {
  ally: {
    label: "Aliados",
    badgeClass: "border-emerald-500/35 bg-emerald-950/50 text-emerald-200",
  },
  neutral: {
    label: "Neutros",
    badgeClass: "border-zinc-500/35 bg-zinc-900/70 text-zinc-200",
  },
  hostile: {
    label: "Hostis",
    badgeClass: "border-rose-500/40 bg-rose-950/55 text-rose-200",
  },
  unknown: {
    label: "Desconhecidos",
    badgeClass: "border-amber-500/35 bg-amber-950/45 text-amber-200",
  },
};

interface ResolvedEntityMeta {
  nodeId: string;
  entityType: RelationNodeEntityType;
  entityId: string;
  name: string;
  subtitle: string;
  avatarUrl: string | null;
  href: string;
  isPartial?: boolean;
}

interface EntityNodeData extends Record<string, unknown> {
  entityType: RelationNodeEntityType;
  name: string;
  subtitle: string;
  avatarUrl: string | null;
  isVisible: boolean;
  isStoryteller: boolean;
  href: string;
}

type EntityFlowNode = Node<EntityNodeData, "entityNode">;

function EntityGraphNode({ data, selected }: NodeProps<EntityFlowNode>) {
  const typeTag =
    data.entityType === "character"
      ? "PC"
      : data.entityType === "npc"
        ? "NPC"
        : "Grupo";
  const ringClass =
    data.entityType === "character"
      ? "border-emerald-500/70"
      : data.entityType === "npc"
        ? "border-violet-500/70"
        : "border-amber-500/70";

  return (
    <div
      className={cn(
        "min-w-[190px] max-w-[230px] rounded-2xl border bg-[#121215]/95 p-3 shadow-2xl transition",
        selected
          ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/40"
          : "border-[#2f2f37] hover:border-zinc-500",
        !data.isVisible && "border-dashed opacity-75"
      )}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !border-zinc-950 !bg-zinc-300"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !border-zinc-950 !bg-amber-400"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!h-2.5 !w-2.5 !border-zinc-950 !bg-zinc-300"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!h-2.5 !w-2.5 !border-zinc-950 !bg-amber-400"
      />

      <div className="flex items-center gap-2.5">
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 bg-zinc-900",
            ringClass
          )}
        >
          {data.avatarUrl ? (
            <img src={data.avatarUrl} alt={data.name} className="h-full w-full object-cover" />
          ) : data.entityType === "faction" ? (
            <Building2 className="h-4 w-4 text-amber-300" />
          ) : data.entityType === "character" ? (
            <UserRound className="h-4 w-4 text-emerald-300" />
          ) : (
            <Users className="h-4 w-4 text-violet-300" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1">
            <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-zinc-300 uppercase">
              {typeTag}
            </span>
            {data.isStoryteller && !data.isVisible ? (
              <EyeOff className="h-3 w-3 shrink-0 text-amber-400" />
            ) : null}
          </div>
          <p className="mt-0.5 truncate text-xs font-bold text-zinc-100">{data.name}</p>
          <p className="truncate text-[10px] text-zinc-400">{data.subtitle}</p>
        </div>
      </div>
    </div>
  );
}

const NODE_TYPES = { entityNode: EntityGraphNode };

export function RelationsHub() {
  const { campaign, isStoryteller } = useCampaign();
  const { pushToast } = useToast();
  const campaignSystem = campaign.system ?? "vtm_v5";
  const sysMeta = getSystemMeta(campaignSystem);

  const [viewMode, setViewMode] = useState<"graph" | "list">("graph");
  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [graphNodes, setGraphNodes] = useState<RelationNodeRecord[]>([]);
  const [graphEdges, setGraphEdges] = useState<RelationEdgeRecord[]>([]);
  const [localCoords, setLocalCoords] = useState<Record<string, { x: number; y: number }>>({});

  const [edgeFilter, setEdgeFilter] = useState<RelationEdgeType | "all">("all");
  const [search, setSearch] = useState("");
  const [relFilter, setRelFilter] = useState<NpcRelationship | "all">("all");

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

  // Add Node Modal
  const [addNodeOpen, setAddNodeOpen] = useState(false);
  const [newNodeKey, setNewNodeKey] = useState("");
  const [newNodeVisible, setNewNodeVisible] = useState(true);
  const [savingNode, setSavingNode] = useState(false);

  // Add / Edit Edge Modal
  const [edgeModalOpen, setEdgeModalOpen] = useState(false);
  const [editingEdge, setEditingEdge] = useState<RelationEdgeRecord | null>(null);
  const [edgeSource, setEdgeSource] = useState("");
  const [edgeTarget, setEdgeTarget] = useState("");
  const [edgeType, setEdgeType] = useState<RelationEdgeType>("ally");
  const [edgeLabel, setEdgeLabel] = useState("");
  const [edgeNotes, setEdgeNotes] = useState("");
  const [edgeVisible, setEdgeVisible] = useState(true);
  const [savingEdge, setSavingEdge] = useState(false);

  useEffect(() => {
    const unsubs = [
      subscribeCampaignCharacters(campaign.id, setCharacters, () => {}),
      subscribeCampaignNpcs(campaign.id, isStoryteller, setNpcs, () => {}),
      subscribeCampaignFactions(campaign.id, isStoryteller, setFactions, () => {}),
      subscribeCampaignLocations(campaign.id, isStoryteller, setLocations, () => {}),
      subscribeRelationNodes(campaign.id, isStoryteller, (list) => {
        setGraphNodes(list);
        setLocalCoords({});
      }),
      subscribeRelations(campaign.id, isStoryteller, setGraphEdges),
    ];
    return () => {
      for (const unsub of unsubs) unsub();
    };
  }, [campaign.id, isStoryteller]);

  const entityCatalog = useMemo(() => {
    const map = new Map<string, ResolvedEntityMeta>();
    for (const ch of characters) {
      const charSys = ch.system ?? campaignSystem;
      const ordem = charSys === "ordem_paranormal" ? normalizeOrdemData(ch.systemData) : null;
      const gen = charSys === "generic" ? normalizeGenericData(ch.systemData) : null;
      const subtitle =
        charSys === "vtm_v5" || charSys === "vtm_v20"
          ? `${ch.clan} · ${ch.playerName}`
          : ordem
            ? `${ordem.classe} · NEX ${ordem.nex}%`
            : gen?.archetype || "Personagem";
      const nodeId = makeRelationNodeId("character", ch.id);
      map.set(nodeId, {
        nodeId,
        entityType: "character",
        entityId: ch.id,
        name: ch.name,
        subtitle,
        avatarUrl: ch.avatarUrl,
        href: `/c/${campaign.id}/characters/${ch.id}`,
      });
    }

    for (const n of npcs) {
      const isPartial = !isStoryteller && n.visibilityState === "partial";
      const nodeId = makeRelationNodeId("npc", n.id);
      map.set(nodeId, {
        nodeId,
        entityType: "npc",
        entityId: n.id,
        name: n.name,
        subtitle: isPartial
          ? "[CONFIDENCIAL / ???]"
          : n.details?.roleTitle || n.details?.affiliation || "NPC",
        avatarUrl: n.avatarUrl,
        href: `/c/${campaign.id}/npcs?selected=${encodeURIComponent(n.id)}`,
        isPartial,
      });
    }

    for (const f of factions) {
      const nodeId = makeRelationNodeId("faction", f.id);
      map.set(nodeId, {
        nodeId,
        entityType: "faction",
        entityId: f.id,
        name: f.name,
        subtitle: f.leaderName ? `Líder: ${f.leaderName}` : sysMeta.factionLabel,
        avatarUrl: f.crestUrl,
        href: `/c/${campaign.id}/factions?selected=${encodeURIComponent(f.id)}`,
      });
    }

    return map;
  }, [characters, npcs, factions, campaignSystem, campaign.id, isStoryteller, sysMeta.factionLabel]);

  const unplacedEntities = useMemo(() => {
    const existingIds = new Set(graphNodes.map((n) => n.id));
    return Array.from(entityCatalog.values()).filter((e) => !existingIds.has(e.nodeId));
  }, [entityCatalog, graphNodes]);

  const flowNodes: EntityFlowNode[] = useMemo(() => {
    const q = search.trim().toLowerCase();
    const out: EntityFlowNode[] = [];
    for (const rec of graphNodes) {
      const meta = entityCatalog.get(rec.id);
      if (!meta) continue;
      if (q && !meta.name.toLowerCase().includes(q) && !meta.subtitle.toLowerCase().includes(q)) {
        continue;
      }
      const pos = localCoords[rec.id] ?? { x: rec.x, y: rec.y };
      out.push({
        id: rec.id,
        type: "entityNode",
        position: pos,
        selected: selectedNodeId === rec.id,
        data: {
          entityType: rec.entityType,
          name: meta.name,
          subtitle: meta.subtitle,
          avatarUrl: meta.avatarUrl,
          isVisible: rec.isVisible,
          isStoryteller,
          href: meta.href,
        },
      });
    }
    return out;
  }, [graphNodes, entityCatalog, search, localCoords, selectedNodeId, isStoryteller]);

  const visibleNodeIdSet = useMemo(() => new Set(flowNodes.map((n) => n.id)), [flowNodes]);

  const flowEdges: Edge[] = useMemo(() => {
    return graphEdges
      .filter((e) => {
        if (edgeFilter !== "all" && e.relationType !== edgeFilter) return false;
        return visibleNodeIdSet.has(e.sourceNodeId) && visibleNodeIdSet.has(e.targetNodeId);
      })
      .map((e) => {
        const meta = EDGE_TYPE_META[e.relationType] ?? EDGE_TYPE_META.custom;
        return {
          id: e.id,
          source: e.sourceNodeId,
          target: e.targetNodeId,
          label: e.label || meta.label,
          selected: selectedEdgeId === e.id,
          animated: e.relationType === "investigating",
          style: {
            stroke: meta.color,
            strokeWidth: selectedEdgeId === e.id ? 3 : 2,
            strokeDasharray: e.isVisible ? undefined : "6 4",
          },
          labelStyle: { fill: "#f4f4f5", fontWeight: 600, fontSize: 11 },
          labelBgStyle: { fill: "#0d0d0f", fillOpacity: 0.92, stroke: meta.color },
          labelBgPadding: [6, 3] as [number, number],
          labelBgBorderRadius: 6,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: meta.color,
            width: 16,
            height: 16,
          },
        };
      });
  }, [graphEdges, edgeFilter, visibleNodeIdSet, selectedEdgeId]);

  const handleNodeDrag = useCallback((_: unknown, node: EntityFlowNode) => {
    setLocalCoords((prev) => ({ ...prev, [node.id]: node.position }));
  }, []);

  const handleNodeDragStop = useCallback(
    async (_: unknown, node: EntityFlowNode) => {
      if (!isStoryteller) return;
      const existing = graphNodes.find((n) => n.id === node.id);
      if (!existing) return;
      try {
        await upsertRelationNode(campaign.id, {
          entityType: existing.entityType,
          entityId: existing.entityId,
          x: node.position.x,
          y: node.position.y,
          isVisible: existing.isVisible,
        });
      } catch (err) {
        pushToast({
          title: "Erro ao salvar posição",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    },
    [isStoryteller, graphNodes, campaign.id, pushToast]
  );

  const handleConnect = useCallback(
    (connection: Connection) => {
      if (!isStoryteller || !connection.source || !connection.target) return;
      if (connection.source === connection.target) return;
      setEditingEdge(null);
      setEdgeSource(connection.source);
      setEdgeTarget(connection.target);
      setEdgeType("ally");
      setEdgeLabel("Aliado");
      setEdgeNotes("");
      setEdgeVisible(true);
      setEdgeModalOpen(true);
    },
    [isStoryteller]
  );

  const handleAutoPopulate = async () => {
    if (!isStoryteller || unplacedEntities.length === 0) return;
    try {
      const startIndex = graphNodes.length;
      const cols = 4;
      for (let i = 0; i < unplacedEntities.length; i++) {
        const entity = unplacedEntities[i];
        const slot = startIndex + i;
        const col = slot % cols;
        const row = Math.floor(slot / cols);
        await upsertRelationNode(campaign.id, {
          entityType: entity.entityType,
          entityId: entity.entityId,
          x: 60 + col * 260,
          y: 60 + row * 140,
          isVisible: true,
        });
      }
      pushToast({
        title: `${unplacedEntities.length} entidade(s) adicionada(s) ao grafo!`,
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: "Erro ao popular grafo",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleAddNodeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isStoryteller || !newNodeKey) return;
    const entity = entityCatalog.get(newNodeKey);
    if (!entity) return;
    setSavingNode(true);
    try {
      const idx = graphNodes.length;
      await upsertRelationNode(campaign.id, {
        entityType: entity.entityType,
        entityId: entity.entityId,
        x: 80 + (idx % 4) * 250,
        y: 80 + Math.floor(idx / 4) * 140,
        isVisible: newNodeVisible,
      });
      setAddNodeOpen(false);
      setNewNodeKey("");
      pushToast({ title: `${entity.name} adicionado ao grafo!`, variant: "success" });
    } catch (err) {
      pushToast({
        title: "Erro ao adicionar nó",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSavingNode(false);
    }
  };

  const openNewEdgeModal = () => {
    if (graphNodes.length < 2) {
      pushToast({
        title: "Adicione pelo menos 2 nós ao grafo primeiro",
        variant: "info",
      });
      return;
    }
    setEditingEdge(null);
    setEdgeSource(graphNodes[0].id);
    setEdgeTarget(graphNodes[1].id);
    setEdgeType("family");
    setEdgeLabel(EDGE_TYPE_META.family.label);
    setEdgeNotes("");
    setEdgeVisible(true);
    setEdgeModalOpen(true);
  };

  const handleSaveEdge = async (e: FormEvent) => {
    e.preventDefault();
    if (!isStoryteller || !edgeSource || !edgeTarget || edgeSource === edgeTarget) return;
    setSavingEdge(true);
    try {
      const resolvedLabel = edgeLabel.trim() || EDGE_TYPE_META[edgeType].label;
      if (editingEdge) {
        await updateRelationEdge(campaign.id, editingEdge.id, {
          relationType: edgeType,
          label: resolvedLabel,
          notes: edgeNotes,
          isVisible: edgeVisible,
        });
        pushToast({ title: "Vínculo atualizado!", variant: "success" });
      } else {
        await createRelationEdge(campaign.id, {
          sourceNodeId: edgeSource,
          targetNodeId: edgeTarget,
          relationType: edgeType,
          label: resolvedLabel,
          notes: edgeNotes,
          isVisible: edgeVisible,
        });
        pushToast({ title: "Conexão criada!", variant: "success" });
      }
      setEdgeModalOpen(false);
    } catch (err) {
      pushToast({
        title: "Erro ao salvar conexão",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSavingEdge(false);
    }
  };

  const selectedGraphNode = graphNodes.find((n) => n.id === selectedNodeId) ?? null;
  const selectedNodeMeta = selectedGraphNode
    ? entityCatalog.get(selectedGraphNode.id) ?? null
    : null;
  const selectedGraphEdge = graphEdges.find((e) => e.id === selectedEdgeId) ?? null;

  // List-view helpers
  const factionMap = useMemo(() => new Map(factions.map((f) => [f.id, f.name])), [factions]);
  const locationMap = useMemo(() => new Map(locations.map((l) => [l.id, l.name])), [locations]);
  const normalized = search.trim().toLowerCase();

  const filteredCharacters = useMemo(() => {
    if (!normalized) return characters;
    return characters.filter((ch) =>
      `${ch.name} ${ch.clan} ${ch.sire} ${ch.playerName}`.toLowerCase().includes(normalized)
    );
  }, [characters, normalized]);

  const filteredNpcs = useMemo(() => {
    return npcs.filter((npc) => {
      if (relFilter !== "all" && npc.relationship !== relFilter) return false;
      if (!normalized) return true;
      const facName = npc.details?.factionId ? factionMap.get(npc.details.factionId) ?? "" : "";
      const locName = npc.details?.locationId ? locationMap.get(npc.details.locationId) ?? "" : "";
      return `${npc.name} ${npc.details?.affiliation ?? ""} ${npc.details?.roleTitle ?? ""} ${facName} ${locName}`
        .toLowerCase()
        .includes(normalized);
    });
  }, [npcs, relFilter, normalized, factionMap, locationMap]);

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            Árvore de Relações & Linhagens
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Grafo interativo de vínculos entre Personagens, NPCs e {sysMeta.factionLabel}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-1 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("graph")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium",
                viewMode === "graph"
                  ? "bg-[var(--accent-soft)] text-[var(--text-primary)]"
                  : "text-[var(--text-muted)]"
              )}
            >
              <Network className="h-3.5 w-3.5" /> Grafo Visual
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium",
                viewMode === "list"
                  ? "bg-[var(--accent-soft)] text-[var(--text-primary)]"
                  : "text-[var(--text-muted)]"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Lista & Fichas
            </button>
          </div>

          <div className="relative w-56">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar nós..."
              className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] pr-3 pl-8 text-xs text-[var(--text-primary)]"
            />
          </div>
        </div>
      </div>

      {viewMode === "graph" ? (
        <div className="space-y-4">
          {/* Graph Toolbar + Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/90 p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setEdgeFilter("all")}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-[11px] font-medium",
                  edgeFilter === "all"
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                    : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)]"
                )}
              >
                Todos ({graphEdges.length})
              </button>
              {(Object.keys(EDGE_TYPE_META) as RelationEdgeType[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setEdgeFilter(key)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium",
                    edgeFilter === key
                      ? EDGE_TYPE_META[key].pillClass
                      : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)]"
                  )}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: EDGE_TYPE_META[key].color }}
                  />
                  {EDGE_TYPE_META[key].label}
                </button>
              ))}
            </div>

            {isStoryteller ? (
              <div className="flex flex-wrap items-center gap-2">
                {unplacedEntities.length > 0 ? (
                  <button
                    type="button"
                    onClick={handleAutoPopulate}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                    Auto-Popular ({unplacedEntities.length})
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    setNewNodeKey(unplacedEntities[0]?.nodeId ?? "");
                    setNewNodeVisible(true);
                    setAddNodeOpen(true);
                  }}
                  disabled={unplacedEntities.length === 0}
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] disabled:opacity-45"
                >
                  <Plus className="h-3.5 w-3.5" /> Nó
                </button>
                <button
                  type="button"
                  onClick={openNewEdgeModal}
                  className="btn-accent inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold"
                >
                  <GitBranchPlus className="h-3.5 w-3.5" /> Conectar
                </button>
              </div>
            ) : null}
          </div>

          {/* React Flow Canvas */}
          <div className="h-[560px] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[#0b0b0e] shadow-2xl">
            {flowNodes.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                <Network className="mb-3 h-10 w-10 text-[var(--text-muted)]" />
                <p className="font-display text-lg text-[var(--text-primary)]">
                  Grafo de Relações vazio
                </p>
                <p className="mt-1 max-w-md text-xs text-[var(--text-muted)]">
                  {isStoryteller
                    ? "Clique em Auto-Popular ou + Nó para posicionar PCs, NPCs e Facções e conectá-los arrastando os pontos de ligação."
                    : "O Mestre ainda não revelou vínculos no grafo visual desta mesa."}
                </p>
              </div>
            ) : (
              <ReactFlow
                nodes={flowNodes}
                edges={flowEdges}
                nodeTypes={NODE_TYPES}
                nodesDraggable={isStoryteller}
                nodesConnectable={isStoryteller}
                onNodeDrag={handleNodeDrag}
                onNodeDragStop={handleNodeDragStop}
                onConnect={handleConnect}
                onNodeClick={(_, node) => {
                  setSelectedNodeId(node.id);
                  setSelectedEdgeId(null);
                }}
                onEdgeClick={(_, edge) => {
                  setSelectedEdgeId(edge.id);
                  setSelectedNodeId(null);
                }}
                onPaneClick={() => {
                  setSelectedNodeId(null);
                  setSelectedEdgeId(null);
                }}
                fitView
                className="dark"
              >
                <Background color="#27272a" gap={22} size={1} />
                <Controls />
                <MiniMap
                  nodeColor="#52525b"
                  maskColor="rgba(9, 9, 11, 0.75)"
                  style={{ backgroundColor: "#141418" }}
                />
              </ReactFlow>
            )}
          </div>

          {/* Selected Node / Edge Inspector */}
          {selectedGraphNode && selectedNodeMeta ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 text-xs">
              <div>
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  {selectedNodeMeta.name}
                </p>
                <p className="text-[var(--text-muted)]">{selectedNodeMeta.subtitle}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={selectedNodeMeta.href}
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-3 py-1.5 font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  Abrir Página
                </Link>
                {isStoryteller ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        void upsertRelationNode(campaign.id, {
                          entityType: selectedGraphNode.entityType,
                          entityId: selectedGraphNode.entityId,
                          x: selectedGraphNode.x,
                          y: selectedGraphNode.y,
                          isVisible: !selectedGraphNode.isVisible,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-3 py-1.5 font-medium text-[var(--text-secondary)]"
                    >
                      {selectedGraphNode.isVisible ? (
                        <>
                          <Eye className="h-3.5 w-3.5 text-emerald-400" /> Visível
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5 text-amber-400" /> Oculto
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteRelationNode(campaign.id, selectedGraphNode.id);
                        setSelectedNodeId(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-900/60 bg-red-950/30 px-3 py-1.5 text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remover do Grafo
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          ) : null}

          {selectedGraphEdge ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 text-xs">
              <div>
                <p className="font-semibold text-[var(--text-primary)]">
                  {entityCatalog.get(selectedGraphEdge.sourceNodeId)?.name ?? "?"} →{" "}
                  {entityCatalog.get(selectedGraphEdge.targetNodeId)?.name ?? "?"}
                  <span className="ml-2 rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-0.5 text-[11px]">
                    {selectedGraphEdge.label || EDGE_TYPE_META[selectedGraphEdge.relationType].label}
                  </span>
                </p>
                {selectedGraphEdge.notes ? (
                  <p className="mt-1 text-[var(--text-muted)]">{selectedGraphEdge.notes}</p>
                ) : null}
              </div>
              {isStoryteller ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingEdge(selectedGraphEdge);
                      setEdgeSource(selectedGraphEdge.sourceNodeId);
                      setEdgeTarget(selectedGraphEdge.targetNodeId);
                      setEdgeType(selectedGraphEdge.relationType);
                      setEdgeLabel(selectedGraphEdge.label);
                      setEdgeNotes(selectedGraphEdge.notes);
                      setEdgeVisible(selectedGraphEdge.isVisible);
                      setEdgeModalOpen(true);
                    }}
                    className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-3 py-1.5 font-medium text-[var(--text-primary)]"
                  >
                    Editar Conexão
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteRelationEdge(campaign.id, selectedGraphEdge.id);
                      setSelectedEdgeId(null);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-900/60 bg-red-950/30 px-3 py-1.5 text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Excluir
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Player Characters Lineage & Touchstones */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <HeartHandshake className="h-4 w-4 text-[var(--accent-muted)]" />
                Personagens dos Jogadores ({filteredCharacters.length})
              </h2>
              <Link
                href={`/c/${campaign.id}/characters`}
                className="text-xs font-medium text-[var(--accent-muted)] hover:underline"
              >
                Abrir fichas
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCharacters.map((ch) => {
                const charSys = ch.system ?? campaignSystem;
                const isVampire = charSys === "vtm_v5" || charSys === "vtm_v20";
                const ordem =
                  charSys === "ordem_paranormal" ? normalizeOrdemData(ch.systemData) : null;
                const generic =
                  charSys === "generic" ? normalizeGenericData(ch.systemData) : null;

                return (
                  <Link
                    key={ch.id}
                    href={`/c/${campaign.id}/characters/${ch.id}`}
                    className="group rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/90 p-4 transition hover:border-[var(--border-strong)]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-base)]">
                        {ch.avatarUrl ? (
                          <img
                            src={ch.avatarUrl}
                            alt={ch.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <UserRound className="h-4 w-4 text-[var(--text-muted)]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                          {ch.name}
                        </p>
                        <p className="truncate text-xs text-[var(--text-muted)]">
                          {isVampire
                            ? `${ch.clan} · ${ch.playerName}`
                            : ordem
                              ? `${ordem.classe} · NEX ${ordem.nex}% · ${ch.playerName}`
                              : `${generic?.archetype || "Personagem"} · ${ch.playerName}`}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* NPCs Summary List */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Users className="h-4 w-4 text-[var(--accent-muted)]" />
                Rede de NPCs ({filteredNpcs.length})
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(["all", "ally", "neutral", "hostile", "unknown"] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setRelFilter(key)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1 text-xs font-medium",
                      relFilter === key
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                        : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-muted)]"
                    )}
                  >
                    {key === "all" ? "Todos" : NPC_REL_META[key].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredNpcs.map((npc) => {
                const rel = NPC_REL_META[npc.relationship] ?? NPC_REL_META.unknown;
                const isPartial = !isStoryteller && npc.visibilityState === "partial";
                return (
                  <Link
                    key={npc.id}
                    href={`/c/${campaign.id}/npcs?selected=${encodeURIComponent(npc.id)}`}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/90 p-4 transition hover:border-[var(--border-strong)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                          {npc.name}
                        </p>
                        <p className="truncate text-[11px] text-[var(--text-muted)]">
                          {isPartial
                            ? "[CONFIDENCIAL / ???]"
                            : npc.details?.roleTitle || npc.details?.affiliation || "NPC"}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-medium",
                          rel.badgeClass
                        )}
                      >
                        {rel.label}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Add Node Modal */}
      <Modal
        open={addNodeOpen}
        onClose={() => setAddNodeOpen(false)}
        title="Adicionar Nó ao Grafo"
      >
        <form onSubmit={handleAddNodeSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-zinc-300">Entidade</label>
            <select
              required
              value={newNodeKey}
              onChange={(e) => setNewNodeKey(e.target.value)}
              className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
            >
              {unplacedEntities.map((ent) => (
                <option key={ent.nodeId} value={ent.nodeId}>
                  [{ent.entityType === "character" ? "PC" : ent.entityType === "npc" ? "NPC" : "Grupo"}]{" "}
                  {ent.name}
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 text-xs text-zinc-300">
            <input
              type="checkbox"
              checked={newNodeVisible}
              onChange={(e) => setNewNodeVisible(e.target.checked)}
              className="h-4 w-4"
            />
            Visível aos jogadores no grafo
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddNodeOpen(false)}
              className="rounded-xl border border-[#2a2a2e] px-4 py-2 text-sm text-zinc-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={savingNode || !newNodeKey}
              className="btn-accent rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {savingNode ? "Salvando..." : "Adicionar"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add / Edit Connection Modal */}
      <Modal
        open={edgeModalOpen}
        onClose={() => setEdgeModalOpen(false)}
        title={editingEdge ? "Editar Conexão" : "Nova Conexão no Grafo"}
      >
        <form onSubmit={handleSaveEdge} className="space-y-4">
          {!editingEdge ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Origem</label>
                <select
                  value={edgeSource}
                  onChange={(e) => setEdgeSource(e.target.value)}
                  className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-xs text-zinc-100"
                >
                  {graphNodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {entityCatalog.get(n.id)?.name ?? n.id}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Destino</label>
                <select
                  value={edgeTarget}
                  onChange={(e) => setEdgeTarget(e.target.value)}
                  className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-xs text-zinc-100"
                >
                  {graphNodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {entityCatalog.get(n.id)?.name ?? n.id}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Tipo de Vínculo</label>
              <select
                value={edgeType}
                onChange={(e) => {
                  const next = e.target.value as RelationEdgeType;
                  setEdgeType(next);
                  setEdgeLabel(EDGE_TYPE_META[next].label);
                }}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-xs text-zinc-100"
              >
                {(Object.keys(EDGE_TYPE_META) as RelationEdgeType[]).map((k) => (
                  <option key={k} value={k}>
                    {EDGE_TYPE_META[k].label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Rótulo na Linha</label>
              <input
                type="text"
                maxLength={80}
                value={edgeLabel}
                onChange={(e) => setEdgeLabel(e.target.value)}
                placeholder="Ex.: Pai, Senhor, Traiu, Sócio..."
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-xs text-zinc-100"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-zinc-300">Notas do Vínculo (opcional)</label>
            <textarea
              rows={2}
              maxLength={1000}
              value={edgeNotes}
              onChange={(e) => setEdgeNotes(e.target.value)}
              className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2.5 text-xs text-zinc-100"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-zinc-300">
            <input
              type="checkbox"
              checked={edgeVisible}
              onChange={(e) => setEdgeVisible(e.target.checked)}
              className="h-4 w-4"
            />
            Conexão visível aos jogadores
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEdgeModalOpen(false)}
              className="rounded-xl border border-[#2a2a2e] px-4 py-2 text-sm text-zinc-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={savingEdge || edgeSource === edgeTarget}
              className="btn-accent rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {savingEdge ? "Salvando..." : "Salvar Conexão"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
