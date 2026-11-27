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
import { Building2, EyeOff, UserRound, Users } from "lucide-react";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import type { RelationNodeEntityType } from "@/lib/v5/types";

export interface EntityNodeData extends Record<string, unknown> {
  entityType: RelationNodeEntityType;
  name: string;
  subtitle: string;
  avatarUrl: string | null;
  isVisible: boolean;
  isStoryteller: boolean;
  href: string;
}

export type EntityFlowNode = Node<EntityNodeData, "entityNode">;

export interface RelationGraphEdgeSpec {
  id: string;
  source: string;
  target: string;
  label: string;
  selected: boolean;
  animated: boolean;
  color: string;
  isVisible: boolean;
}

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
            <img
              src={data.avatarUrl}
              alt={data.name}
              decoding="async"
              className="h-full w-full object-cover"
            />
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

interface RelationsGraphCanvasProps {
  nodes: EntityFlowNode[];
  edgeSpecs: RelationGraphEdgeSpec[];
  isStoryteller: boolean;
  onNodeDrag: (node: { id: string; position: { x: number; y: number } }) => void;
  onNodeDragStop: (node: { id: string; position: { x: number; y: number } }) => void;
  onConnect: (connection: { source: string | null; target: string | null }) => void;
  onNodeClick: (nodeId: string) => void;
  onEdgeClick: (edgeId: string) => void;
  onPaneClick: () => void;
}

export function RelationsGraphCanvas({
  nodes,
  edgeSpecs,
  isStoryteller,
  onNodeDrag,
  onNodeDragStop,
  onConnect,
  onNodeClick,
  onEdgeClick,
  onPaneClick,
}: RelationsGraphCanvasProps) {
  const edges: Edge[] = useMemo(
    () =>
      edgeSpecs.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label,
        selected: e.selected,
        animated: e.animated,
        style: {
          stroke: e.color,
          strokeWidth: e.selected ? 3 : 2,
          strokeDasharray: e.isVisible ? undefined : "6 4",
        },
        labelStyle: { fill: "#f4f4f5", fontWeight: 600, fontSize: 11 },
        labelBgStyle: { fill: "#0d0d0f", fillOpacity: 0.92, stroke: e.color },
        labelBgPadding: [6, 3] as [number, number],
        labelBgBorderRadius: 6,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: e.color,
          width: 16,
          height: 16,
        },
      })),
    [edgeSpecs]
  );

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={NODE_TYPES}
      nodesDraggable={isStoryteller}
      nodesConnectable={isStoryteller}
      onNodeDrag={(_, node) => onNodeDrag(node)}
      onNodeDragStop={(_, node) => void onNodeDragStop(node)}
      onConnect={(conn: Connection) => onConnect(conn)}
      onNodeClick={(_, node) => onNodeClick(node.id)}
      onEdgeClick={(_, edge) => onEdgeClick(edge.id)}
      onPaneClick={onPaneClick}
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
  );
}
