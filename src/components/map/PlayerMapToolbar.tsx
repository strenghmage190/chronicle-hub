"use client";

import {
  ArrowUpRight,
  Circle,
  Compass,
  Eraser,
  Eye,
  EyeOff,
  GitBranch,
  Grid3x3,
  Hexagon,
  Layers,
  MapPin,
  Minus,
  MousePointer2,
  Pencil,
  Spline,
  Square,
  Type,
  Undo2,
  Users,
} from "lucide-react";
import type { MapPlacingMode } from "@/components/map/LeafletMapCanvas";
import { cn } from "@/lib/utils";

type SketchShape = "free" | "line" | "rect" | "circle" | "arrow";

interface PlayerMapToolbarProps {
  toolTab: "explore" | "draw";
  onChangeToolTab: (tab: "explore" | "draw") => void;
  placingMode: MapPlacingMode;
  onChangePlacingMode: (mode: MapPlacingMode) => void;
  sketchShape: SketchShape;
  onChangeSketchShape: (shape: SketchShape) => void;
  sketchColor: string;
  onChangeSketchColor: (color: string) => void;
  sketchWeight: number;
  onChangeSketchWeight: (weight: number) => void;
  sketchStyle: "solid" | "dashed";
  onChangeSketchStyle: (style: "solid" | "dashed") => void;
  showHexGrid: boolean;
  onToggleHexGrid: () => void;
  showSketches: boolean;
  onToggleSketches: () => void;
  showBlankGrid: boolean;
  onToggleBlankGrid: () => void;
  canUndoSketch: boolean;
  onUndoLastSketch: () => void;
  canExpandPointcrawl?: boolean;
  onOpenPointcrawl?: () => void;
  onResetDrafts?: () => void;
  isMasterMap?: boolean;
}

const SKETCH_COLORS = [
  { color: "#d4a359", label: "Tinta / Caminho" },
  { color: "#38bdf8", label: "Rio / Água" },
  { color: "#65a30d", label: "Mata / Floresta" },
  { color: "#a8a29e", label: "Montanha / Pedra" },
  { color: "#cf5268", label: "Perigo / Fronteira" },
  { color: "#f4f4f5", label: "Giz / Nota" },
];

export function PlayerMapToolbar({
  toolTab,
  onChangeToolTab,
  placingMode,
  onChangePlacingMode,
  sketchShape,
  onChangeSketchShape,
  sketchColor,
  onChangeSketchColor,
  sketchWeight,
  onChangeSketchWeight,
  sketchStyle,
  onChangeSketchStyle,
  showHexGrid,
  onToggleHexGrid,
  showSketches,
  onToggleSketches,
  showBlankGrid,
  onToggleBlankGrid,
  canUndoSketch,
  onUndoLastSketch,
  canExpandPointcrawl,
  onOpenPointcrawl,
  onResetDrafts,
  isMasterMap = false,
}: PlayerMapToolbarProps) {
  const switchTab = (next: "explore" | "draw") => {
    onChangeToolTab(next);
    if (next === "draw" && placingMode !== "sketch" && placingMode !== "label" && placingMode !== "sketch-erase") {
      onChangeSketchShape("free");
      onChangePlacingMode("sketch");
    } else if (next === "explore" && (placingMode === "sketch" || placingMode === "sketch-erase" || (isMasterMap && placingMode === "label"))) {
      onChangePlacingMode("none");
    }
  };

  const drawTools: Array<{
    num: string;
    label: string;
    icon: typeof MousePointer2;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      num: "1",
      label: "Selecionar",
      icon: MousePointer2,
      active: placingMode === "none",
      onClick: () => onChangePlacingMode("none"),
    },
    {
      num: "2",
      label: "Caneta suavizada",
      icon: Pencil,
      active: placingMode === "sketch" && sketchShape === "free",
      onClick: () => {
        onChangeSketchShape("free");
        onChangePlacingMode("sketch");
      },
    },
    {
      num: "3",
      label: "Seta",
      icon: ArrowUpRight,
      active: placingMode === "sketch" && sketchShape === "arrow",
      onClick: () => {
        onChangeSketchShape("arrow");
        onChangePlacingMode("sketch");
      },
    },
    {
      num: "4",
      label: "Linha reta",
      icon: Minus,
      active: placingMode === "sketch" && sketchShape === "line",
      onClick: () => {
        onChangeSketchShape("line");
        onChangePlacingMode("sketch");
      },
    },
    {
      num: "5",
      label: "Retângulo",
      icon: Square,
      active: placingMode === "sketch" && sketchShape === "rect",
      onClick: () => {
        onChangeSketchShape("rect");
        onChangePlacingMode("sketch");
      },
    },
    {
      num: "6",
      label: "Círculo",
      icon: Circle,
      active: placingMode === "sketch" && sketchShape === "circle",
      onClick: () => {
        onChangeSketchShape("circle");
        onChangePlacingMode("sketch");
      },
    },
    {
      num: "7",
      label: "Texto",
      icon: Type,
      active: placingMode === "label",
      onClick: () => onChangePlacingMode(placingMode === "label" ? "none" : "label"),
    },
    {
      num: "8",
      label: "Borracha",
      icon: Eraser,
      active: placingMode === "sketch-erase",
      onClick: () => onChangePlacingMode(placingMode === "sketch-erase" ? "none" : "sketch-erase"),
    },
  ];

  return (
    <>
      {toolTab === "draw" ? (
        <div className="pointer-events-auto absolute bottom-32 left-1/2 z-[500] flex max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-2 overflow-x-auto rounded-xl border border-[var(--border)] bg-[#141617]/95 px-3 py-1.5 shadow-xl backdrop-blur-md md:bottom-16">
          <div className="flex items-center gap-1">
            {SKETCH_COLORS.map((item) => (
              <button
                key={item.color}
                type="button"
                onClick={() => onChangeSketchColor(item.color)}
                className={cn(
                  "h-4 w-4 shrink-0 rounded-full border transition",
                  sketchColor === item.color ? "scale-110 border-white" : "border-white/25"
                )}
                style={{ backgroundColor: item.color }}
                title={item.label}
                aria-label={item.label}
              />
            ))}
          </div>
          <span className="h-4 w-px shrink-0 bg-[var(--border)]" />
          <div className="flex items-center gap-1">
            {[2, 4, 7].map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => onChangeSketchWeight(w)}
                className={cn(
                  "font-mono-num rounded-md px-1.5 py-0.5 text-[10px] font-semibold transition",
                  sketchWeight === w
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "text-[var(--text-secondary)] hover:bg-white/5"
                )}
              >
                {w}px
              </button>
            ))}
          </div>
          <span className="h-4 w-px shrink-0 bg-[var(--border)]" />
          <div className="flex items-center gap-1">
            {(
              [
                { id: "solid", label: "Sólido" },
                { id: "dashed", label: "Tracejado" },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => onChangeSketchStyle(st.id)}
                className={cn(
                  "rounded-md px-1.5 py-0.5 text-[10px] font-semibold transition",
                  sketchStyle === st.id
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "text-[var(--text-secondary)] hover:bg-white/5"
                )}
              >
                {st.label}
              </button>
            ))}
          </div>
          <span className="h-4 w-px shrink-0 bg-[var(--border)]" />
          <button
            type="button"
            onClick={onUndoLastSketch}
            disabled={!canUndoSketch}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)] transition hover:bg-white/5 hover:text-[var(--text-primary)] disabled:opacity-35"
            title="Desfazer meu último traço"
          >
            <Undo2 className="h-3 w-3" />
            <span className="hidden sm:inline">Desfazer</span>
          </button>
          <button
            type="button"
            onClick={onToggleSketches}
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold transition",
              showSketches
                ? "text-[var(--text-secondary)] hover:bg-white/5"
                : "bg-amber-500/20 text-amber-200"
            )}
            title={showSketches ? "Ocultar camada de rabiscos" : "Mostrar camada de rabiscos"}
          >
            {showSketches ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
            <span className="hidden sm:inline">Rabiscos</span>
          </button>
        </div>
      ) : null}

      <nav
        aria-label={isMasterMap ? "Ferramentas do mapa do mestre" : "Ferramentas do mapa dos jogadores"}
        className={cn(
          "pointer-events-auto absolute bottom-20 left-1/2 z-[500] flex max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-1.5 overflow-x-auto rounded-xl border border-[var(--border)] bg-[#141617]/96 p-1 shadow-2xl md:bottom-5",
          isMasterMap && "max-sm:[&_button]:min-h-11 max-sm:[&_button]:min-w-11"
        )}
      >
        <div
          className="flex shrink-0 items-center rounded-lg border border-[var(--border)] bg-black/40 p-0.5"
          role="tablist"
          aria-label="Modo de edição"
        >
          <button
            type="button"
            role="tab"
            aria-selected={toolTab === "explore"}
            onClick={() => switchTab("explore")}
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition",
              toolTab === "explore"
                ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            <Compass className="h-3.5 w-3.5" />
            <span>{isMasterMap ? "Terreno" : "Exploração"}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={toolTab === "draw"}
            onClick={() => switchTab("draw")}
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition",
              toolTab === "draw"
                ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Desenho</span>
          </button>
        </div>

        <span className="h-5 w-px shrink-0 bg-[var(--border)]" />

        {toolTab === "explore" ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onChangePlacingMode("none")}
              className={cn(
                "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition",
                placingMode === "none"
                  ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow"
                  : "text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-primary)]"
              )}
              title="Selecionar / Explorar Hex (V)"
            >
              <MousePointer2 className="h-4 w-4" />
            </button>
            {!isMasterMap ? (
              <>
                <button
                  type="button"
                  onClick={() => onChangePlacingMode(placingMode === "pin" ? "none" : "pin")}
                  className={cn(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition",
                    placingMode === "pin"
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow"
                      : "text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-primary)]"
                  )}
                  title="Novo Pin (P)"
                >
                  <MapPin className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenPointcrawl}
                  disabled={!canExpandPointcrawl}
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold text-[var(--text-secondary)] transition hover:bg-white/5 hover:text-[var(--text-primary)] disabled:opacity-35"
                  title={
                    canExpandPointcrawl
                      ? "Expandir Pointcrawl a partir do ponto/hexágono selecionado"
                      : "Selecione um hexágono ou pin primeiro para expandir daqui"
                  }
                >
                  <GitBranch className="h-3.5 w-3.5 text-amber-300" />
                  <span className="hidden sm:inline">+ Expandir</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetDrafts?.();
                    onChangePlacingMode(placingMode === "route" ? "none" : "route");
                  }}
                  className={cn(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition",
                    placingMode === "route"
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow"
                      : "text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-primary)]"
                  )}
                  title="Rota / Trilha (L)"
                >
                  <Spline className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetDrafts?.();
                    onChangePlacingMode(placingMode === "polygon" ? "none" : "polygon");
                  }}
                  className={cn(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition",
                    placingMode === "polygon" || placingMode === "zone"
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow"
                      : "text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-primary)]"
                  )}
                  title="Território / Região (R)"
                >
                  <Layers className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangePlacingMode(placingMode === "party" ? "none" : "party")}
                  className={cn(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition",
                    placingMode === "party"
                      ? "bg-amber-600 text-white shadow"
                      : "text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-primary)]"
                  )}
                  title="Posicionar / mover Token do Grupo"
                >
                  <Users className="h-4 w-4" />
                </button>
              </>
            ) : null}
            <span className="mx-0.5 h-5 w-px shrink-0 bg-[var(--border)]" />
            <button
              type="button"
              onClick={onToggleHexGrid}
              className={cn(
                "inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold transition",
                showHexGrid
                  ? "bg-amber-500/20 text-amber-200"
                  : "text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-primary)]"
              )}
              title={showHexGrid ? "Ocultar grade hexagonal" : "Mostrar grade hexagonal (Hexcrawl)"}
            >
              <Hexagon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isMasterMap ? "Hexágonos" : "Hexcrawl"}</span>
            </button>
            <button
              type="button"
              onClick={onToggleSketches}
              className={cn(
                "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition",
                showSketches
                  ? "bg-white/10 text-[var(--text-primary)]"
                  : "text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-primary)]"
              )}
              title={showSketches ? "Ocultar rabiscos" : "Mostrar rabiscos"}
            >
              {showSketches ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>
            {!showHexGrid ? (
              <button
                type="button"
                onClick={onToggleBlankGrid}
                className={cn(
                  "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition",
                  showBlankGrid
                    ? "bg-white/10 text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-primary)]"
                )}
                title={showBlankGrid ? "Ocultar grade" : "Mostrar grade"}
              >
                <Grid3x3 className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        ) : (
          <div className="flex items-center gap-1">
            {drawTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.num}
                  type="button"
                  onClick={tool.onClick}
                  className={cn(
                    "relative grid h-8 w-8 shrink-0 place-items-center rounded-lg transition",
                    tool.active
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow"
                      : "text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-primary)]"
                  )}
                  title={`${tool.label} (${tool.num})`}
                  aria-label={tool.label}
                >
                  <Icon className="h-4 w-4" />
                  <span className="font-mono-num pointer-events-none absolute right-0.5 bottom-0.5 text-[8px] leading-none opacity-70">
                    {tool.num}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </nav>
    </>
  );
}
