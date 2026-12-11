"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Flame,
  Hammer,
  Minus,
  Move,
  Plus,
  Shield,
  Sparkles,
  Sprout,
  Trash2,
  Users,
  Wrench,
} from "lucide-react";
import { axialToLatLng, hexPolygonVertices } from "@/lib/map/hexGrid";
import {
  BUILDING_CATEGORIES,
  generateRefugeHexCoords,
  refugeRingRadius,
  resolveRefugeHexAssignments,
  type AssimilacaoBuilding,
  type GroupSheetData,
  type RefugioBuildingCategory,
} from "@/lib/systems/groupSheet";
import { cn } from "@/lib/utils";

interface RefugeHexBlueprintProps {
  sheet: GroupSheetData;
  canEdit: boolean;
  editMode: boolean;
  onAdjustProject: (projectId: string, delta: number) => void;
  onEditBuilding: (id: string, action: "remove" | "upgrade" | "downgrade") => void;
  onMoveBuildingHex: (buildingId: string, q: number, r: number) => Promise<void>;
  onOpenCatalog: () => void;
}

const HEX_SIZE = 44;

const CATEGORY_STYLE: Record<
  RefugioBuildingCategory,
  { fill: string; stroke: string; accent: string; icon: typeof Wrench }
> = {
  recursos: {
    fill: "#1b281c",
    stroke: "#84cc16",
    accent: "#bef264",
    icon: Sprout,
  },
  infraestrutura: {
    fill: "#26211c",
    stroke: "#d4a359",
    accent: "#fbbf24",
    icon: Wrench,
  },
  defesa: {
    fill: "#2a1b1f",
    stroke: "#e11d48",
    accent: "#fb7185",
    icon: Shield,
  },
  social: {
    fill: "#1a2430",
    stroke: "#38bdf8",
    accent: "#7dd3fc",
    icon: Users,
  },
  especial: {
    fill: "#261b2e",
    stroke: "#c084fc",
    accent: "#e9d5ff",
    icon: Sparkles,
  },
};

export function RefugeHexBlueprint({
  sheet,
  canEdit,
  editMode,
  onAdjustProject,
  onEditBuilding,
  onMoveBuildingHex,
  onOpenCatalog,
}: RefugeHexBlueprintProps) {
  const assim = sheet.assimilacao;
  const ringRadius = refugeRingRadius(assim.stats.population.current, assim.buildings.length);
  const coords = useMemo(() => generateRefugeHexCoords(ringRadius), [ringRadius]);
  const assignments = useMemo(
    () => resolveRefugeHexAssignments(assim.buildings, coords),
    [assim.buildings, coords]
  );

  const [selectedKey, setSelectedKey] = useState<string>("0_0");
  const [movingBuildingId, setMovingBuildingId] = useState<string | null>(null);
  const [savingMove, setSavingMove] = useState(false);

  const waterLow = (assim.reserveBreakdown.water ?? 0) <= 0;
  const foodLow =
    (assim.reserveBreakdown.plants ?? 0) + (assim.reserveBreakdown.animals ?? 0) <= 0;
  const hasScarcity = waterLow || foodLow;
  const defenseLevel = assim.stats.defense.current;

  const padding = HEX_SIZE * 1.35;
  const svgPoints = coords.map((c) => {
    const pt = axialToLatLng(c.q, c.r, HEX_SIZE, { lat: 0, lng: 0 });
    return { ...c, x: pt.lng, y: -pt.lat };
  });

  const minX = Math.min(...svgPoints.map((p) => p.x)) - padding;
  const maxX = Math.max(...svgPoints.map((p) => p.x)) + padding;
  const minY = Math.min(...svgPoints.map((p) => p.y)) - padding;
  const maxY = Math.max(...svgPoints.map((p) => p.y)) + padding;
  const viewBox = `${minX} ${minY} ${maxX - minX} ${maxY - minY}`;

  const selectedBuilding: AssimilacaoBuilding | null =
    selectedKey === "0_0" ? null : assignments.get(selectedKey) ?? null;
  const selectedProject = selectedBuilding
    ? assim.projects.find((p) => p.id === selectedBuilding.id) ?? null
    : null;
  const selectedCoords = coords.find((c) => c.key === selectedKey) ?? { q: 0, r: 0, key: "0_0" };

  const handleHexClick = async (q: number, r: number, key: string) => {
    if (movingBuildingId && key !== "0_0" && canEdit) {
      setSavingMove(true);
      try {
        await onMoveBuildingHex(movingBuildingId, q, r);
        setSelectedKey(key);
      } finally {
        setSavingMove(false);
        setMovingBuildingId(null);
      }
      return;
    }
    setSelectedKey(key);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Planta Modular do Refúgio
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Anel nível {ringRadius} ({coords.length} setores) ·{" "}
            {defenseLevel >= 4
              ? "Perímetro Fortificado"
              : defenseLevel >= 2
                ? "Paliçada Ativa"
                : "Perímetro Aberto"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {hasScarcity ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/45 bg-rose-950/50 px-2.5 py-0.5 font-semibold text-rose-200">
              <AlertTriangle className="h-3 w-3" />
              {waterLow && foodLow
                ? "Falta Água & Alimento"
                : waterLow
                  ? "Falta Água"
                  : "Falta Alimento"}
            </span>
          ) : null}
          {movingBuildingId ? (
            <button
              type="button"
              onClick={() => setMovingBuildingId(null)}
              className="btn-danger rounded-lg px-2.5 py-1 text-xs font-semibold"
            >
              Cancelar movimento
            </button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="relative flex items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--bg-base)] p-3 lg:col-span-3">
          <svg
            viewBox={viewBox}
            className="max-h-[340px] w-full select-none"
            role="img"
            aria-label="Planta hexagonal do Refúgio"
          >
            {defenseLevel >= 2 ? (
              <circle
                cx={0}
                cy={0}
                r={Math.max(maxX - minX, maxY - minY) * 0.45}
                fill="none"
                stroke={defenseLevel >= 4 ? "#e11d48" : "#d4a359"}
                strokeWidth={defenseLevel >= 4 ? 2.6 : 1.6}
                strokeDasharray={defenseLevel >= 4 ? "10 4" : "6 6"}
                opacity={0.48}
              />
            ) : null}

            {svgPoints.map((pt) => {
              const isCenter = pt.key === "0_0";
              const bld = isCenter ? null : assignments.get(pt.key) ?? null;
              const proj = bld ? assim.projects.find((p) => p.id === bld.id) : null;
              const isSelected = selectedKey === pt.key;
              const isMoveTarget = Boolean(movingBuildingId && !isCenter);
              const verts = hexPolygonVertices(pt.q, pt.r, HEX_SIZE * 0.94, { lat: 0, lng: 0 });
              const pointsAttr = verts.map((v) => `${v.lng},${-v.lat}`).join(" ");

              const catStyle = bld ? CATEGORY_STYLE[bld.category] : null;
              const fill = isCenter
                ? hasScarcity
                  ? "#3a151b"
                  : "#2d1f11"
                : bld && catStyle
                  ? catStyle.fill
                  : "#141618";
              const stroke = isSelected
                ? "#ffffff"
                : isMoveTarget
                  ? "#fbbf24"
                  : isCenter
                    ? hasScarcity
                      ? "#f43f5e"
                      : "#f59e0b"
                    : bld && catStyle
                      ? catStyle.stroke
                      : "rgba(255,255,255,0.14)";

              const Icon = bld && catStyle ? catStyle.icon : null;
              const progressPct =
                proj && proj.max > 0 ? Math.min(100, Math.round((proj.current / proj.max) * 100)) : 0;

              return (
                <g
                  key={pt.key}
                  onClick={() => void handleHexClick(pt.q, pt.r, pt.key)}
                  className={cn(
                    "cursor-pointer transition-opacity",
                    savingMove && "pointer-events-none opacity-60"
                  )}
                >
                  <polygon
                    points={pointsAttr}
                    fill={fill}
                    fillOpacity={bld || isCenter ? 0.92 : 0.45}
                    stroke={stroke}
                    strokeWidth={isSelected ? 2.6 : isMoveTarget ? 2 : 1.4}
                    strokeDasharray={
                      bld && !bld.built ? "5 3" : !bld && !isCenter ? "3 4" : undefined
                    }
                  />

                  {isCenter ? (
                    <g transform={`translate(${pt.x}, ${pt.y})`}>
                      <Flame
                        x={-9}
                        y={-15}
                        width={18}
                        height={18}
                        color={hasScarcity ? "#fb7185" : "#fbbf24"}
                      />
                      <text
                        x={0}
                        y={13}
                        textAnchor="middle"
                        fill="#f4f4f5"
                        fontSize={8.5}
                        fontWeight={700}
                      >
                        NÚCLEO
                      </text>
                    </g>
                  ) : bld && catStyle && Icon ? (
                    <g transform={`translate(${pt.x}, ${pt.y})`}>
                      <Icon x={-8} y={-17} width={16} height={16} color={catStyle.accent} />
                      <text
                        x={0}
                        y={7}
                        textAnchor="middle"
                        fill="#f4f4f5"
                        fontSize={7.8}
                        fontWeight={600}
                      >
                        {bld.name.length > 12 ? `${bld.name.slice(0, 11)}…` : bld.name}
                      </text>
                      {bld.built ? (
                        <text
                          x={0}
                          y={19}
                          textAnchor="middle"
                          fill={catStyle.accent}
                          fontSize={7.2}
                          fontWeight={700}
                        >
                          Nv.{bld.level}
                        </text>
                      ) : proj ? (
                        <g transform="translate(-18, 13)">
                          <rect
                            width={36}
                            height={5}
                            rx={2.5}
                            fill="rgba(0,0,0,0.6)"
                            stroke="rgba(255,255,255,0.2)"
                            strokeWidth={0.5}
                          />
                          <rect
                            width={(36 * progressPct) / 100}
                            height={5}
                            rx={2.5}
                            fill="#fbbf24"
                          />
                        </g>
                      ) : (
                        <text
                          x={0}
                          y={19}
                          textAnchor="middle"
                          fill="#fbbf24"
                          fontSize={7}
                          fontWeight={700}
                        >
                          OBRA
                        </text>
                      )}
                    </g>
                  ) : (
                    <text
                      x={pt.x}
                      y={pt.y + 3}
                      textAnchor="middle"
                      fill="rgba(255,255,255,0.28)"
                      fontSize={12}
                      fontWeight={600}
                    >
                      +
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Lateral Inspector do Setor Selecionado */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-base)] p-4 lg:col-span-2">
          {selectedKey === "0_0" ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-amber-400" />
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {sheet.name || "Núcleo do Refúgio"}
                </h3>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Praça central e abrigo inicial. O anel cresce automaticamente conforme a população
                ou o número de instalações aumenta.
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] p-2">
                  <span className="text-[10px] text-[var(--text-muted)]">Defesa</span>
                  <p className="font-mono-num font-bold text-[var(--text-primary)]">
                    {defenseLevel} / {assim.stats.defense.max}
                  </p>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] p-2">
                  <span className="text-[10px] text-[var(--text-muted)]">Instalações</span>
                  <p className="font-mono-num font-bold text-[var(--text-primary)]">
                    {assim.buildings.filter((b) => b.built).length} prontas
                  </p>
                </div>
              </div>
              {hasScarcity ? (
                <div className="rounded-lg border border-rose-500/40 bg-rose-950/35 p-2.5 text-xs text-rose-200">
                  Alerta de sobrevivência: reabasteça{" "}
                  {waterLow && foodLow
                    ? "Água e Plantas/Animais"
                    : waterLow
                      ? "Água"
                      : "Plantas ou Animais"}{" "}
                  para evitar desgaste no próximo ciclo.
                </div>
              ) : null}
            </div>
          ) : selectedBuilding ? (
            <div className="space-y-3">
              <div>
                <span className="text-[10px] font-semibold tracking-wider text-amber-300 uppercase">
                  {BUILDING_CATEGORIES[selectedBuilding.category]} · Setor ({selectedCoords.q},{" "}
                  {selectedCoords.r})
                </span>
                <h3 className="font-display mt-0.5 text-base font-bold text-[var(--text-primary)]">
                  {selectedBuilding.name}
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {selectedBuilding.effect || "Sem efeito mecânico registrado."}
                </p>
              </div>

              {!selectedBuilding.built && selectedProject ? (
                <div className="space-y-2 rounded-xl border border-amber-500/35 bg-amber-500/10 p-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-amber-200">Em construção</span>
                    <span className="font-mono-num font-bold text-amber-200">
                      {selectedProject.current} / {selectedProject.max}
                    </span>
                  </div>
                  {canEdit ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={selectedProject.current <= 0}
                        onClick={() => onAdjustProject(selectedProject.id, -1)}
                        className="btn-ghost-glass inline-flex flex-1 items-center justify-center gap-1 rounded-lg py-1 text-xs disabled:opacity-40"
                      >
                        <Minus className="h-3 w-3" /> Recuar
                      </button>
                      <button
                        type="button"
                        onClick={() => onAdjustProject(selectedProject.id, 1)}
                        className="btn-accent inline-flex flex-1 items-center justify-center gap-1 rounded-lg py-1 text-xs font-semibold"
                      >
                        <Plus className="h-3 w-3" /> Avançar
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
                  <span className="text-[var(--text-secondary)]">Nível atual</span>
                  <span className="font-mono-num font-bold text-[var(--text-primary)]">
                    Nv. {selectedBuilding.level}
                  </span>
                </div>
              )}

              {canEdit ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setMovingBuildingId(selectedBuilding.id)}
                    className="btn-ghost-glass inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                  >
                    <Move className="h-3.5 w-3.5 text-amber-300" />
                    Mover Hex
                  </button>
                  {editMode && selectedBuilding.built ? (
                    <button
                      type="button"
                      onClick={() => onEditBuilding(selectedBuilding.id, "remove")}
                      className="btn-danger inline-flex items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                      title="Remover construção"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <span className="font-mono-num text-[10px] font-semibold text-[var(--text-muted)]">
                  Setor ({selectedCoords.q}, {selectedCoords.r})
                </span>
                <h3 className="font-display mt-0.5 text-sm font-bold text-[var(--text-primary)]">
                  Terreno Livre no Refúgio
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Espaço disponível para erguer uma nova instalação ou realocar uma estrutura
                  existente.
                </p>
              </div>
              {canEdit ? (
                <button
                  type="button"
                  onClick={onOpenCatalog}
                  className="btn-accent inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
                >
                  <Hammer className="h-3.5 w-3.5" />
                  Abrir Catálogo de Construções
                </button>
              ) : null}
            </div>
          )}

          {movingBuildingId ? (
            <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-200">
              Clique em qualquer outro hexágono para posicionar a construção ali.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
