"use client";

import { ForestEyes, RedCap } from "@/components/character/etmos/Cordel";
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Edit3,
  Eye,
  Heart,
  HelpCircle,
  Lock,
  Maximize2,
  Minus,
  Plus,
  Search,
  Skull,
  Sparkles,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";
import type {
  FamilyTreeMember,
  FamilyTreeMemberStatus,
  FamilyTreeMode,
  FamilyTreeUnion,
} from "@/lib/v5/types";
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  computeTreeLayout,
  getAncestryAndDescendants,
  type LayoutNode,
} from "@/lib/wiki/treeLayout";

export type TreeQuickActionDirection = "parent" | "partner" | "child";

export interface ResolvedMemberDisplay {
  name: string;
  avatarUrl: string | null;
  subtitle?: string;
}

interface StructuredTreeCanvasProps {
  etmos?: boolean;
  members: FamilyTreeMember[];
  unions: FamilyTreeUnion[];
  mode: FamilyTreeMode;
  editMode: boolean;
  isStoryteller: boolean;
  secretMemberIds?: Set<string>;
  secretUnionIds?: Set<string>;
  selectedMemberId: string | null;
  onSelectMember: (memberId: string | null) => void;
  onInspectMember: (member: FamilyTreeMember) => void;
  onQuickAdd: (anchorMember: FamilyTreeMember, direction: TreeQuickActionDirection) => void;
  onEditMember: (member: FamilyTreeMember) => void;
  onDeleteMember: (member: FamilyTreeMember) => void;
  onPromoteToNpc?: (member: FamilyTreeMember) => void;
  onAddRootMember?: () => void;
  resolveDisplay: (member: FamilyTreeMember) => ResolvedMemberDisplay;
}

export const STATUS_BADGE: Record<
  FamilyTreeMemberStatus,
  { label: string; className: string }
> = {
  alive: { label: "Vivo", className: "text-emerald-400" },
  dead: { label: "Morto", className: "text-zinc-400" },
  missing: { label: "Desap.", className: "text-amber-400" },
  torpor: { label: "Torpor", className: "text-sky-400" },
  unknown: { label: "—", className: "text-[var(--text-muted)]" },
};

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function StructuredTreeCanvas({
  etmos = false,
  members,
  unions,
  mode,
  editMode,
  isStoryteller,
  secretMemberIds,
  secretUnionIds,
  selectedMemberId,
  onSelectMember,
  onInspectMember,
  onQuickAdd,
  onEditMember,
  onDeleteMember,
  onPromoteToNpc,
  onAddRootMember,
  resolveDisplay,
}: StructuredTreeCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set());
  const [transform, setTransform] = useState({ x: 80, y: 56, scale: 1 });
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const hasFittedInitialRef = useRef(false);

  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; scale: number; midX: number; midY: number } | null>(
    null
  );
  const dragStartRef = useRef<{ x: number; y: number; tx: number; ty: number; moved: boolean } | null>(
    null
  );

  const layout = useMemo(
    () =>
      computeTreeLayout({
        members,
        unions,
        mode,
        collapsedIds,
        secretMemberIds,
        secretUnionIds,
      }),
    [members, unions, mode, collapsedIds, secretMemberIds, secretUnionIds]
  );

  const highlightedIds = useMemo(() => {
    if (!selectedMemberId) return null;
    return getAncestryAndDescendants(selectedMemberId, members, unions);
  }, [selectedMemberId, members, unions]);

  const fitToBounds = useCallback(() => {
    const el = containerRef.current;
    if (!el || layout.nodes.length === 0) {
      setTransform({ x: 40, y: 40, scale: 1 });
      return;
    }
    const rect = el.getBoundingClientRect();
    const padX = rect.width < 640 ? 28 : 64;
    const padY = rect.width < 640 ? 36 : 64;
    const availW = Math.max(120, rect.width - padX * 2);
    const availH = Math.max(120, rect.height - padY * 2);
    const contentW = Math.max(CARD_WIDTH, layout.bounds.width);
    const contentH = Math.max(CARD_HEIGHT, layout.bounds.height);

    const nextScale = Math.min(1.05, Math.max(0.32, Math.min(availW / contentW, availH / contentH)));
    const centerX = layout.bounds.minX + contentW / 2;
    const centerY = layout.bounds.minY + contentH / 2;

    setTransform({
      scale: nextScale,
      x: rect.width / 2 - centerX * nextScale,
      y: rect.height / 2 - centerY * nextScale,
    });
  }, [layout.bounds, layout.nodes.length]);

  useEffect(() => {
    if (layout.nodes.length > 0 && !hasFittedInitialRef.current) {
      hasFittedInitialRef.current = true;
      fitToBounds();
    }
    if (layout.nodes.length === 0) {
      hasFittedInitialRef.current = false;
    }
  }, [layout.nodes.length, fitToBounds]);

  const focusNode = useCallback((node: LayoutNode) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setTransform((prev) => {
      const targetScale = Math.max(prev.scale, 0.9);
      return {
        scale: targetScale,
        x: rect.width / 2 - (node.x + CARD_WIDTH / 2) * targetScale,
        y: rect.height / 2 - (node.y + CARD_HEIGHT / 2) * targetScale,
      };
    });
    onSelectMember(node.member.id);
  }, [onSelectMember]);

  const toggleCollapse = useCallback((memberId: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(memberId)) next.delete(memberId);
      else next.add(memberId);
      return next;
    });
  }, []);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-tree-interactive='true']")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        tx: transform.x,
        ty: transform.y,
        moved: false,
      };
      pinchStartRef.current = null;
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartRef.current = {
        dist: Math.max(10, dist),
        scale: transform.scale,
        midX: (pts[0].x + pts[1].x) / 2,
        midY: (pts[0].y + pts[1].y) / 2,
      };
      dragStartRef.current = null;
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const ratio = dist / pinchStartRef.current.dist;
      const nextScale = Math.min(2, Math.max(0.25, pinchStartRef.current.scale * ratio));
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = pinchStartRef.current.midX - rect.left;
      const cy = pinchStartRef.current.midY - rect.top;

      setTransform((prev) => {
        const factor = nextScale / prev.scale;
        return {
          scale: nextScale,
          x: cx - (cx - prev.x) * factor,
          y: cy - (cy - prev.y) * factor,
        };
      });
      return;
    }

    if (pointersRef.current.size === 1 && dragStartRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        dragStartRef.current.moved = true;
      }
      setTransform((prev) => ({
        ...prev,
        x: dragStartRef.current!.tx + dx,
        y: dragStartRef.current!.ty + dy,
      }));
    }
  };

  const handlePointerUpOrCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (
      pointersRef.current.size === 1 &&
      dragStartRef.current &&
      !dragStartRef.current.moved &&
      !(e.target as HTMLElement).closest("[data-tree-card='true']")
    ) {
      onSelectMember(null);
    }
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      dragStartRef.current = null;
    }
  };

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
    setTransform((prev) => {
      const nextScale = Math.min(2, Math.max(0.25, prev.scale * zoomFactor));
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
      };
    });
  };

  const zoomBy = (factor: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    setTransform((prev) => {
      const nextScale = Math.min(2, Math.max(0.25, prev.scale * factor));
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
      };
    });
  };

  const selectedLayoutNode = useMemo(
    () => layout.nodes.find((n) => n.member.id === selectedMemberId) ?? null,
    [layout.nodes, selectedMemberId]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return layout.nodes
      .filter((n) => {
        const disp = resolveDisplay(n.member);
        return (
          disp.name.toLowerCase().includes(q) ||
          n.member.roleLabel.toLowerCase().includes(q)
        );
      })
      .slice(0, 6);
  }, [layout.nodes, resolveDisplay, searchQuery]);

  const svgWidth = Math.max(1200, layout.bounds.maxX + 400);
  const svgHeight = Math.max(900, layout.bounds.maxY + 400);
  const svgOffsetX = Math.min(0, layout.bounds.minX - 200);
  const svgOffsetY = Math.min(0, layout.bounds.minY - 200);

  return (
    <div
      data-tree-canvas
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      onWheel={handleWheel}
      className="relative h-[68vh] min-h-[460px] w-full overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]/80 select-none touch-none"
      style={etmos ? undefined : {
        backgroundImage:
          "radial-gradient(circle at 1px 1px, color-mix(in srgb, var(--border) 55%, transparent) 1px, transparent 0)",
        backgroundSize: "24px 24px",
      }}
    >
      {etmos && <ForestEyes />}
      {layout.nodes.length === 0 && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 text-center">
          {etmos && <RedCap />}
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Esta árvore ainda está vazia.
          </p>
          <p className="mt-1 max-w-sm text-xs text-[var(--text-secondary)]">
            Adicione o primeiro membro para começar a construir os laços de família, linhagem ou hierarquia.
          </p>
          {editMode && onAddRootMember && (
            <button
              type="button"
              data-tree-interactive="true"
              onClick={onAddRootMember}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)] shadow-sm hover:opacity-90"
            >
              <UserPlus className="h-4 w-4" />
              Adicionar Primeiro Membro
            </button>
          )}
        </div>
      )}

      {/* Transform World */}
      {layout.nodes.length > 0 && (
        <div
          className="absolute top-0 left-0 origin-top-left will-change-transform"
          style={{
            transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
          }}
        >
          {/* Generation Bands (Bloodline mode) */}
          {layout.bands.map((band) => (
            <div
              key={`band-${band.depth}`}
              className="pointer-events-none absolute flex items-center border-y border-dashed border-[var(--border)]/45 bg-[var(--bg-raised)]/20 px-3"
              style={{
                left: layout.bounds.minX - 130,
                top: band.y - 8,
                width: Math.max(600, layout.bounds.width + 240),
                height: band.height + 16,
              }}
            >
              <span className="rounded-md border border-[var(--border)] bg-[var(--bg-surface)]/95 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                {band.label}
              </span>
            </div>
          ))}

          {/* Edges SVG */}
          <svg
            className="pointer-events-none absolute overflow-visible"
            style={{ left: svgOffsetX, top: svgOffsetY }}
            width={svgWidth}
            height={svgHeight}
            viewBox={`${svgOffsetX} ${svgOffsetY} ${svgWidth} ${svgHeight}`}
          >
            {layout.edges.map((edge) => {
              const isHighlighted =
                !highlightedIds ||
                highlightedIds.has(edge.sourceId) ||
                highlightedIds.has(edge.targetId);
              const stroke =
                edge.kind === "secret"
                  ? "var(--accent)"
                  : edge.kind === "union-link"
                    ? "var(--accent)"
                    : "var(--border)";
              const dash =
                edge.kind === "divorced" || edge.kind === "secret" ? "6 5" : undefined;

              return (
                <path
                  key={edge.id}
                  d={edge.pathD}
                  fill="none"
                  stroke={stroke}
                  data-link={edge.kind}
                  strokeWidth={edge.kind === "union-link" ? 2.5 : 2}
                  strokeDasharray={dash}
                  opacity={isHighlighted ? 0.9 : 0.25}
                />
              );
            })}

            {layout.unionNodes.map((un) => (
              <circle
                key={`u-dot-${un.union.id}`}
                cx={un.x}
                cy={un.y}
                r={5}
                fill={un.isSecret ? "var(--bg-surface)" : "var(--accent)"}
                stroke="var(--bg-surface)"
                strokeWidth={2}
              />
            ))}
          </svg>

          {/* Member Cards */}
          {layout.nodes.map((node) => {
            const { member } = node;
            const display = resolveDisplay(member);
            const isSelected = selectedMemberId === member.id;
            const isDimmed = highlightedIds !== null && !highlightedIds.has(member.id);
            const isDead = member.status === "dead";
            const isTorpor = member.status === "torpor";
            const isMissing = member.status === "missing";
            const statusInfo = STATUS_BADGE[member.status] ?? STATUS_BADGE.unknown;

            return (
              <div
                key={member.id}
                data-tree-card="true"
                data-secret={node.isSecret || undefined}
                data-selected={isSelected || undefined}
                title={display.name}
                data-tree-interactive="true"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectMember(member.id);
                  if (!editMode) {
                    onInspectMember(member);
                  }
                }}
                className={`group absolute cursor-pointer rounded-xl border transition-all duration-150 ${
                  node.isSecret
                    ? "border-dashed border-[var(--accent)]/80 bg-[var(--bg-raised)]/95"
                    : isSelected
                      ? "border-[var(--accent)] bg-[var(--bg-raised)] shadow-lg ring-2 ring-[var(--accent)]/35"
                      : isTorpor
                        ? "border-sky-500/50 bg-[var(--bg-raised)]/95 hover:border-[var(--accent)]/70"
                        : "border-[var(--border)] bg-[var(--bg-raised)]/95 hover:border-[var(--accent)]/70"
                } ${isDimmed ? "opacity-35" : "opacity-100"}`}
                style={{
                  width: node.width,
                  height: node.height,
                  transform: `translate3d(${node.x}px, ${node.y}px, 0)`,
                }}
              >
                <div
                  className="flex h-full items-center gap-3 px-3 py-2"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      event.currentTarget.click();
                    }
                  }}
                >
                  {/* Avatar */}
                  <div className="relative h-12 w-12 shrink-0">
                    {display.avatarUrl ? (
                      <img
                        src={display.avatarUrl}
                        alt={display.name}
                        className={`h-12 w-12 rounded-full border object-cover ${
                          isDead
                            ? "border-zinc-500/60 grayscale"
                            : isTorpor
                              ? "border-sky-400/70"
                              : "border-[var(--border)]"
                        }`}
                      />
                    ) : (
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-full border bg-[var(--bg-surface)] text-xs font-bold ${
                          isDead
                            ? "border-zinc-500/60 text-zinc-400"
                            : "border-[var(--border)] text-[var(--text-primary)]"
                        }`}
                      >
                        {initialsOf(display.name)}
                      </div>
                    )}

                    {isDead && (
                      <span
                        title={etmos ? "Morto" : "Morto / Morte Final"}
                        className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-surface)] text-zinc-300"
                      >
                        <Skull className="h-3 w-3" />
                      </span>
                    )}
                    {isMissing && (
                      <span
                        title="Desaparecido"
                        className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-surface)] text-amber-400"
                      >
                        <HelpCircle className="h-3 w-3" />
                      </span>
                    )}
                    {node.isSecret && (
                      <span
                        title="Ramo secreto (só Mestre)"
                        className="absolute -top-1 -left-1 flex h-5 w-5 items-center justify-center rounded-full border border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]"
                      >
                        <Lock className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </div>

                  {/* Text */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {display.name}
                      </p>
                    </div>
                    <p className="truncate text-xs text-[var(--text-secondary)]">
                      {member.roleLabel || display.subtitle || statusInfo.label}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1">
                      {mode === "bloodline" && node.inferredGeneration && (
                        <span className="rounded bg-[var(--accent)]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                          {node.inferredGeneration}ª Ger.
                        </span>
                      )}
                      {member.relationTag && (
                        <span className="truncate rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                          {member.relationTag}
                        </span>
                      )}
                      {member.status !== "alive" && member.status !== "unknown" && (
                        <span className={`text-[10px] font-medium ${statusInfo.className}`}>
                          {statusInfo.label}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Collapse / Expand pill */}
                {node.hasChildren && (
                  <button
                    type="button"
                    data-tree-interactive="true"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleCollapse(member.id);
                    }}
                    title={
                      node.hiddenDescendantsCount > 0
                        ? `Expandir (${node.hiddenDescendantsCount} ocultos)`
                        : "Recolher galho"
                    }
                    className="absolute -bottom-3 left-1/2 flex h-6 -translate-x-1/2 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-2 text-[10px] font-semibold text-[var(--text-secondary)] shadow-sm hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                  >
                    {node.hiddenDescendantsCount > 0 ? (
                      <>
                        <ChevronDown className="h-3 w-3" />+{node.hiddenDescendantsCount}
                      </>
                    ) : (
                      <ChevronUp className="h-3 w-3" />
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Top-Left Search Control */}
      <div
        data-tree-interactive="true"
        data-tree-search
        className="absolute top-3 left-3 z-20 flex flex-col gap-1.5"
      >
        {!searchOpen ? (
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            title="Buscar membro na árvore"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]/95 text-[var(--text-primary)] shadow-md backdrop-blur hover:border-[var(--accent)]"
          >
            <Search className="h-4 w-4" />
          </button>
        ) : (
          <div className="w-64 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]/95 p-2 shadow-lg backdrop-blur">
            <div className="flex items-center gap-1.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar pessoa..."
                className="w-full bg-transparent text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
              />
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery("");
                }}
                className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            {searchResults.length > 0 && (
              <div className="mt-2 max-h-44 space-y-1 overflow-y-auto border-t border-[var(--border)] pt-1.5">
                {searchResults.map((n) => {
                  const disp = resolveDisplay(n.member);
                  return (
                    <button
                      key={n.member.id}
                      type="button"
                      onClick={() => {
                        focusNode(n);
                        setSearchOpen(false);
                        setSearchQuery("");
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs hover:bg-[var(--bg-raised)]"
                    >
                      <span className="truncate font-medium text-[var(--text-primary)]">
                        {disp.name}
                      </span>
                      {n.member.roleLabel && (
                        <span className="ml-2 truncate text-[10px] text-[var(--text-muted)]">
                          {n.member.roleLabel}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Top-Right Zoom & Fit Controls (44x44 touch targets) */}
      <div
        data-tree-interactive="true"
        className="absolute top-3 right-3 z-20 flex flex-col gap-1.5"
      >
        <button
          type="button"
          onClick={() => zoomBy(1.2)}
          title="Aproximar"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]/95 text-[var(--text-primary)] shadow-md backdrop-blur hover:border-[var(--accent)]"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => zoomBy(0.82)}
          title="Afastar"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]/95 text-[var(--text-primary)] shadow-md backdrop-blur hover:border-[var(--accent)]"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={fitToBounds}
          title="Ajustar à tela"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]/95 text-[var(--text-primary)] shadow-md backdrop-blur hover:border-[var(--accent)]"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>

      {/* Edit Mode Contextual Action Bar (Desktop floating bottom-center + Mobile full-width bottom bar) */}
      {editMode && selectedLayoutNode && (
        <div
          data-tree-interactive="true"
          data-tree-actions
          className="absolute right-2 bottom-2 left-2 z-30 flex flex-wrap items-center justify-center gap-1.5 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]/95 p-2 shadow-xl backdrop-blur sm:right-auto sm:bottom-3 sm:left-1/2 sm:-translate-x-1/2 sm:flex-nowrap sm:px-3"
        >
          <span className="hidden max-w-[140px] truncate pr-1 text-xs font-semibold text-[var(--text-primary)] sm:inline">
            {resolveDisplay(selectedLayoutNode.member).name}
          </span>
          <button
            type="button"
            onClick={() => onQuickAdd(selectedLayoutNode.member, "parent")}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-raised)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            <ArrowUp className="h-3.5 w-3.5 text-[var(--accent)]" />
            {mode === "family" ? "+ Pai/Mãe" : mode === "bloodline" ? (etmos ? "+ Antecessor" : "+ Senhor") : "+ Superior"}
          </button>

          {mode === "family" && (
            <button
              type="button"
              onClick={() => onQuickAdd(selectedLayoutNode.member, "partner")}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-raised)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              <Heart className="h-3.5 w-3.5 text-[var(--accent)]" />
              + Parceiro
            </button>
          )}

          <button
            type="button"
            onClick={() => onQuickAdd(selectedLayoutNode.member, "child")}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-raised)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            <ArrowDown className="h-3.5 w-3.5 text-[var(--accent)]" />
            {mode === "family" ? "+ Filho" : mode === "bloodline" ? (etmos ? "+ Sucessor" : "+ Cria") : "+ Subord."}
          </button>

          <button
            type="button"
            onClick={() => onEditMember(selectedLayoutNode.member)}
            title="Editar membro"
            className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-raised)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Editar</span>
          </button>

          {!editMode ? null : (
            <button
              type="button"
              onClick={() => onInspectMember(selectedLayoutNode.member)}
              title="Ver detalhes"
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-raised)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
          )}

          {isStoryteller &&
            selectedLayoutNode.member.linkedType === "custom" &&
            onPromoteToNpc && (
              <button
                type="button"
                onClick={() => onPromoteToNpc(selectedLayoutNode.member)}
                title="Promover para NPC da Wiki"
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/15 px-2.5 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/25"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">Promover NPC</span>
              </button>
            )}

          <button
            type="button"
            onClick={() => onDeleteMember(selectedLayoutNode.member)}
            title="Remover membro"
            className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-red-500/30 bg-red-500/10 px-2.5 text-xs font-medium text-red-400 hover:bg-red-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
