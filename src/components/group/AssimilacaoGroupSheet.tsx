"use client";

import {
  AlertTriangle,
  Building,
  CheckCircle2,
  CircleDot,
  Hammer,
  Minus,
  Package,
  Plus,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { useState, type Dispatch, type SetStateAction } from "react";
import { ImageUpload } from "@/components/ui/ImageUpload";
import {
  ASSIMILACAO_BUILDING_CATALOG,
  REFUGIO_RESERVE_TYPE_META,
  REFUGIO_STAT_META,
  calculateRefugioDependents,
  calculateRefugioSpentPoints,
  type AssimilacaoBuilding,
  type GroupSheetData,
  type RefugioBuildingCategory,
  type RefugioReserveTypeKey,
  type RefugioStatKey,
} from "@/lib/systems/groupSheet";
import type { NpcComposite } from "@/lib/v5/types";

interface AssimilacaoGroupSheetProps {
  sheet: GroupSheetData;
  draft: GroupSheetData;
  setDraft: Dispatch<SetStateAction<GroupSheetData>>;
  editMode: boolean;
  canEdit: boolean;
  npcs: NpcComposite[];
  onAdjustStat: (statKey: RefugioStatKey, bound: "current" | "max", delta: number) => void;
  onAdjustReserveType: (resourceKey: RefugioReserveTypeKey, delta: number) => void;
  onAdjustProject: (projectId: string, delta: number) => void;
  onSaveFields: (fields: Record<string, unknown>) => Promise<void>;
}

const CATEGORY_LABELS: Record<RefugioBuildingCategory, string> = {
  recursos: "Recursos",
  infraestrutura: "Infraestrutura",
  defesa: "Defesa",
  social: "Social",
};

export function AssimilacaoGroupSheet({
  sheet,
  draft,
  setDraft,
  editMode,
  canEdit,
  npcs,
  onAdjustStat,
  onAdjustReserveType,
  onAdjustProject,
  onSaveFields,
}: AssimilacaoGroupSheetProps) {
  const [newThreat, setNewThreat] = useState("");
  const [newProjectTitle, setNewProjectTitle] = useState("");
  const [newProjectMax, setNewProjectMax] = useState(5);
  const [newItemName, setNewItemName] = useState("");
  const [newItemQty, setNewItemQty] = useState(1);

  // Custom building form
  const [customBldName, setCustomBldName] = useState("");
  const [customBldCategory, setCustomBldCategory] =
    useState<RefugioBuildingCategory>("infraestrutura");
  const [customBldCost, setCustomBldCost] = useState(2);
  const [customBldEffect, setCustomBldEffect] = useState("");
  const [showCatalog, setShowCatalog] = useState(false);

  const spentPoints = calculateRefugioSpentPoints(sheet.assimilacao);
  const remainingPoints = sheet.assimilacao.creationPointsTotal - spentPoints;
  const popLevel = sheet.assimilacao.stats.population.current;
  const approxPeople = popLevel * 10;
  const dependents = calculateRefugioDependents(popLevel);

  const updateBuildings = async (nextBuildings: AssimilacaoBuilding[]) => {
    if (editMode) {
      setDraft((p) => ({
        ...p,
        assimilacao: { ...p.assimilacao, buildings: nextBuildings },
      }));
      return;
    }
    await onSaveFields({ "assimilacao.buildings": nextBuildings });
  };

  const handleAddCatalogBuilding = async (
    template: (typeof ASSIMILACAO_BUILDING_CATALOG)[number]
  ) => {
    if (!canEdit) return;
    const next: AssimilacaoBuilding = {
      id: `bld-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      ...template,
      built: true,
    };
    await updateBuildings([...sheet.assimilacao.buildings, next]);
  };

  const handleAddCustomBuilding = async () => {
    if (!canEdit || !customBldName.trim()) return;
    const next: AssimilacaoBuilding = {
      id: `bld-${Date.now().toString(36)}`,
      name: customBldName.trim(),
      category: customBldCategory,
      cost: Math.max(0, Math.min(20, Math.round(customBldCost))),
      level: 1,
      effect: customBldEffect.trim() || "Melhoria customizada do Refúgio.",
      built: true,
    };
    await updateBuildings([...sheet.assimilacao.buildings, next]);
    setCustomBldName("");
    setCustomBldEffect("");
  };

  return (
    <div className="space-y-6">
      {/* Identidade & Criação / Demografia */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl border border-emerald-900/50 bg-[#111714] p-5 lg:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="w-full sm:w-44 shrink-0">
              {editMode ? (
                <ImageUpload
                  value={draft.imageUrl}
                  onChange={(url) => setDraft((p) => ({ ...p, imageUrl: url }))}
                  label="Foto do Refúgio"
                  aspect={16 / 9}
                  enableAssimilacaoLibrary
                />
              ) : sheet.imageUrl ? (
                <img
                  src={sheet.imageUrl}
                  alt={sheet.name}
                  className="h-32 w-full rounded-xl border border-emerald-900/50 object-cover"
                />
              ) : (
                <div className="flex h-32 w-full items-center justify-center rounded-xl border border-dashed border-emerald-900/50 bg-[#0b100e] text-xs text-emerald-300/60">
                  Sem foto do refúgio
                </div>
              )}
            </div>

            <div className="flex-1 space-y-3">
              {editMode ? (
                <>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-emerald-300/70">
                      Nome do Refúgio
                    </label>
                    <input
                      value={draft.name}
                      onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-emerald-900/50 bg-[#0b100e] px-3 py-2 text-sm text-emerald-50"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-emerald-300/70">
                      Descrição / Notas de Sobrevivência
                    </label>
                    <textarea
                      rows={3}
                      value={draft.notes}
                      onChange={(e) => setDraft((p) => ({ ...p, notes: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-emerald-900/50 bg-[#0b100e] px-3 py-2 text-sm text-emerald-50"
                    />
                  </div>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    Situação do Refúgio
                  </p>
                  <p className="whitespace-pre-wrap text-sm text-emerald-100/80">
                    {sheet.notes || "Nenhuma descrição registrada para o refúgio."}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Painel de Criação & Demografia */}
        <div className="space-y-3 rounded-2xl border border-emerald-900/50 bg-[#111714] p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            <h2 className="font-display text-base font-bold text-emerald-100">
              Pontos & Demografia
            </h2>
          </div>

          <div className="rounded-xl border border-emerald-900/40 bg-[#0b100e] p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-emerald-200/80">Pontos gastos / Criação</span>
              <span
                className={`font-bold ${
                  remainingPoints < 0 ? "text-amber-300" : "text-emerald-300"
                }`}
              >
                {spentPoints} / {sheet.assimilacao.creationPointsTotal}
              </span>
            </div>
            {editMode && (
              <div className="mt-2 flex items-center justify-between gap-2 border-t border-emerald-900/40 pt-2">
                <span className="text-emerald-300/70">Orçamento do Assimilador</span>
                <input
                  type="number"
                  min={0}
                  max={200}
                  value={draft.assimilacao.creationPointsTotal}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      assimilacao: {
                        ...p.assimilacao,
                        creationPointsTotal: Math.max(0, Number(e.target.value) || 0),
                      },
                    }))
                  }
                  className="w-20 rounded border border-emerald-900/60 bg-[#111714] px-2 py-1 text-right text-xs text-emerald-100"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-emerald-900/40 bg-[#0b100e] p-3">
              <p className="text-emerald-300/70">Habitantes</p>
              <p className="mt-0.5 text-base font-bold text-emerald-200">
                ~{approxPeople}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-900/40 bg-[#0b100e] p-3">
              <p className="text-emerald-300/70">Dependentes</p>
              <p className="mt-0.5 text-base font-bold text-amber-200">
                {dependents} {dependents === 1 ? "nível" : "níveis"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 6 Características Oficiais do Refúgio */}
      <div className="space-y-3 rounded-2xl border border-emerald-900/50 bg-[#111714] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-emerald-100">
            Características do Refúgio (Atual / Teto)
          </h2>
          <span className="text-xs text-emerald-300/70">
            Ative o Modo Edição para ajustar os tetos máximos
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {REFUGIO_STAT_META.map(({ key, label, hint }) => {
            const stat = sheet.assimilacao.stats[key];
            const pct = Math.min(100, (stat.current / Math.max(1, stat.max)) * 100);
            return (
              <div
                key={key}
                className="flex flex-col justify-between gap-2.5 rounded-xl border border-emerald-900/40 bg-[#0b100e] p-3.5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-emerald-100">{label}</span>
                    <span className="text-sm font-bold text-emerald-300">
                      {stat.current} / {stat.max}
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-300/60">{hint}</p>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-emerald-950">
                  <div
                    className="h-full bg-emerald-500 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-emerald-300/70">Atual</span>
                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={() => onAdjustStat(key, "current", -1)}
                      className="rounded border border-emerald-900/60 p-1 text-emerald-200 hover:bg-emerald-950/60 disabled:opacity-40"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={() => onAdjustStat(key, "current", 1)}
                      className="rounded border border-emerald-900/60 p-1 text-emerald-200 hover:bg-emerald-950/60 disabled:opacity-40"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  {editMode && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-amber-300/80">Teto</span>
                      <button
                        type="button"
                        onClick={() => onAdjustStat(key, "max", -1)}
                        className="rounded border border-amber-900/60 p-1 text-amber-200 hover:bg-amber-950/50"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onAdjustStat(key, "max", 1)}
                        className="rounded border border-amber-900/60 p-1 text-amber-200 hover:bg-amber-950/50"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Reservas Tipadas */}
      <div className="space-y-3 rounded-2xl border border-emerald-900/50 bg-[#111714] p-5">
        <div className="flex items-center gap-2">
          <Package className="h-4 w-4 text-emerald-400" />
          <h2 className="font-display text-lg font-bold text-emerald-100">
            Reservas por Tipo de Suprimento
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {REFUGIO_RESERVE_TYPE_META.map(({ key, label }) => {
            const val = sheet.assimilacao.reserveBreakdown[key];
            return (
              <div
                key={key}
                className="flex flex-col justify-between gap-2 rounded-xl border border-emerald-900/40 bg-[#0b100e] p-3"
              >
                <span className="text-xs font-medium text-emerald-200/80">{label}</span>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() => onAdjustReserveType(key, -1)}
                    className="rounded border border-emerald-900/60 p-1 text-emerald-200 hover:bg-emerald-950/60 disabled:opacity-40"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="text-base font-bold text-emerald-300">{val}</span>
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() => onAdjustReserveType(key, 1)}
                    className="rounded border border-emerald-900/60 p-1 text-emerald-200 hover:bg-emerald-950/60 disabled:opacity-40"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Construções do Refúgio (Catálogo + Criador Customizado) */}
      <div className="space-y-4 rounded-2xl border border-emerald-900/50 bg-[#111714] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building className="h-4 w-4 text-emerald-400" />
            <h2 className="font-display text-lg font-bold text-emerald-100">
              Construções & Estruturas ({sheet.assimilacao.buildings.length})
            </h2>
          </div>

          {canEdit && (
            <button
              type="button"
              onClick={() => setShowCatalog((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/60 bg-emerald-950/40 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-900/40"
            >
              <Plus className="h-3.5 w-3.5" />
              {showCatalog ? "Fechar Catálogo" : "Catálogo de Construções"}
            </button>
          )}
        </div>

        {showCatalog && canEdit && (
          <div className="grid gap-2.5 rounded-xl border border-emerald-800/50 bg-[#0b100e] p-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {ASSIMILACAO_BUILDING_CATALOG.map((item) => (
              <div
                key={item.name}
                className="flex flex-col justify-between gap-2 rounded-lg border border-emerald-900/40 bg-[#111714] p-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-emerald-100">
                      {item.name}
                    </span>
                    <span className="rounded bg-emerald-950 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      {item.cost} pts
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-emerald-300/70">{item.effect}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleAddCatalogBuilding(item)}
                  className="inline-flex items-center justify-center gap-1 rounded-md bg-emerald-700/80 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-600"
                >
                  <Plus className="h-3 w-3" />
                  Adicionar ao Refúgio
                </button>
              </div>
            ))}
          </div>
        )}

        {sheet.assimilacao.buildings.length === 0 ? (
          <p className="text-xs text-emerald-300/60">
            Nenhuma construção instalada ainda. Use o Catálogo acima ou crie uma estrutura customizada abaixo.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {sheet.assimilacao.buildings.map((bld) => (
              <div
                key={bld.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-emerald-900/40 bg-[#0b100e] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-emerald-100">
                        {bld.name}
                      </span>
                      <span className="rounded bg-emerald-950 px-2 py-0.5 text-[10px] uppercase tracking-wider text-emerald-300">
                        {CATEGORY_LABELS[bld.category]} · {bld.cost} pts
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-emerald-200/75">{bld.effect}</p>
                  </div>

                  {canEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        updateBuildings(
                          sheet.assimilacao.buildings.filter((x) => x.id !== bld.id)
                        )
                      }
                      className="text-emerald-400/60 hover:text-rose-400"
                      title="Remover construção"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-emerald-900/30 pt-2">
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() =>
                      updateBuildings(
                        sheet.assimilacao.buildings.map((x) =>
                          x.id === bld.id ? { ...x, built: !x.built } : x
                        )
                      )
                    }
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium ${
                      bld.built
                        ? "border-emerald-700/60 bg-emerald-950/40 text-emerald-300"
                        : "border-amber-700/60 bg-amber-950/40 text-amber-300"
                    }`}
                  >
                    {bld.built ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Concluída
                      </>
                    ) : (
                      <>
                        <CircleDot className="h-3.5 w-3.5" />
                        Em construção
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5 text-xs text-emerald-200">
                    <span>Nível {bld.level}</span>
                    {canEdit && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            updateBuildings(
                              sheet.assimilacao.buildings.map((x) =>
                                x.id === bld.id
                                  ? { ...x, level: Math.max(1, x.level - 1) }
                                  : x
                              )
                            )
                          }
                          className="rounded border border-emerald-900/60 p-0.5"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateBuildings(
                              sheet.assimilacao.buildings.map((x) =>
                                x.id === bld.id
                                  ? { ...x, level: Math.min(10, x.level + 1) }
                                  : x
                              )
                            )
                          }
                          className="rounded border border-emerald-900/60 p-0.5"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Criador de Construção Customizada */}
        {canEdit && (
          <div className="grid gap-2 rounded-xl border border-emerald-900/40 bg-[#0b100e] p-3 sm:grid-cols-6">
            <input
              value={customBldName}
              onChange={(e) => setCustomBldName(e.target.value)}
              placeholder="Nova construção customizada..."
              className="rounded-lg border border-emerald-900/50 bg-[#111714] px-2.5 py-1.5 text-xs text-emerald-50 sm:col-span-2"
            />
            <select
              value={customBldCategory}
              onChange={(e) =>
                setCustomBldCategory(e.target.value as RefugioBuildingCategory)
              }
              className="rounded-lg border border-emerald-900/50 bg-[#111714] px-2.5 py-1.5 text-xs text-emerald-50"
            >
              <option value="recursos">Recursos</option>
              <option value="infraestrutura">Infraestrutura</option>
              <option value="defesa">Defesa</option>
              <option value="social">Social</option>
            </select>
            <input
              type="number"
              min={0}
              max={20}
              value={customBldCost}
              onChange={(e) => setCustomBldCost(Math.max(0, Number(e.target.value) || 0))}
              placeholder="Custo"
              className="rounded-lg border border-emerald-900/50 bg-[#111714] px-2.5 py-1.5 text-xs text-emerald-50"
            />
            <input
              value={customBldEffect}
              onChange={(e) => setCustomBldEffect(e.target.value)}
              placeholder="Efeito mecânico..."
              className="rounded-lg border border-emerald-900/50 bg-[#111714] px-2.5 py-1.5 text-xs text-emerald-50"
            />
            <button
              type="button"
              disabled={!customBldName.trim()}
              onClick={handleAddCustomBuilding}
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Criar
            </button>
          </div>
        )}
      </div>

      {/* Projetos & Ameaças */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-emerald-900/50 bg-[#111714] p-5">
          <div className="flex items-center gap-2">
            <Hammer className="h-4 w-4 text-emerald-400" />
            <h2 className="font-display text-lg font-bold text-emerald-100">
              Projetos de Construção
            </h2>
          </div>

          {sheet.assimilacao.projects.length === 0 ? (
            <p className="text-xs text-emerald-300/60">Nenhum projeto em andamento.</p>
          ) : (
            <div className="space-y-2.5">
              {sheet.assimilacao.projects.map((proj) => (
                <div
                  key={proj.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-emerald-900/40 bg-[#0b100e] px-3 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm font-medium ${
                        proj.completed ? "line-through text-emerald-400" : "text-emerald-100"
                      }`}
                    >
                      {proj.title}
                    </p>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-emerald-950">
                      <div
                        className="h-full bg-emerald-500 transition-all"
                        style={{
                          width: `${Math.min(100, (proj.current / Math.max(1, proj.max)) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={() => onAdjustProject(proj.id, -1)}
                      className="rounded border border-emerald-900/60 p-1 text-emerald-200 disabled:opacity-40"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="min-w-[2.5rem] text-center text-xs font-bold text-emerald-300">
                      {proj.current}/{proj.max}
                    </span>
                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={() => onAdjustProject(proj.id, 1)}
                      className="rounded border border-emerald-900/60 p-1 text-emerald-200 disabled:opacity-40"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    {editMode && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            assimilacao: {
                              ...p.assimilacao,
                              projects: p.assimilacao.projects.filter((x) => x.id !== proj.id),
                            },
                          }))
                        }
                        className="ml-1 text-emerald-400/60 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {editMode && (
            <div className="flex gap-2 pt-1">
              <input
                value={newProjectTitle}
                onChange={(e) => setNewProjectTitle(e.target.value)}
                placeholder="Novo projeto (ex: Muro Norte)..."
                className="flex-1 rounded-lg border border-emerald-900/50 bg-[#0b100e] px-2.5 py-1.5 text-xs text-emerald-50"
              />
              <input
                type="number"
                min={1}
                max={20}
                value={newProjectMax}
                onChange={(e) => setNewProjectMax(Math.max(1, Number(e.target.value) || 1))}
                className="w-16 rounded-lg border border-emerald-900/50 bg-[#0b100e] px-2 py-1.5 text-xs text-emerald-50"
              />
              <button
                type="button"
                disabled={!newProjectTitle.trim()}
                onClick={() => {
                  const title = newProjectTitle.trim();
                  if (!title) return;
                  setDraft((p) => ({
                    ...p,
                    assimilacao: {
                      ...p.assimilacao,
                      projects: [
                        ...p.assimilacao.projects,
                        {
                          id: `proj-${Date.now().toString(36)}`,
                          title,
                          current: 0,
                          max: newProjectMax,
                          completed: false,
                        },
                      ],
                    },
                  }));
                  setNewProjectTitle("");
                }}
                className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Ameaças & Moradores */}
        <div className="space-y-4 rounded-2xl border border-emerald-900/50 bg-[#111714] p-5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <h2 className="font-display text-lg font-bold text-emerald-100">
              Ameaças & Crises Ativas
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {sheet.assimilacao.threats.length === 0 ? (
              <p className="text-xs text-emerald-300/60">Nenhuma ameaça registrada.</p>
            ) : (
              sheet.assimilacao.threats.map((threat, idx) => (
                <span
                  key={`${threat}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-700/50 bg-amber-950/30 px-3 py-1 text-xs font-medium text-amber-200"
                >
                  {threat}
                  {editMode && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          assimilacao: {
                            ...p.assimilacao,
                            threats: p.assimilacao.threats.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                      className="text-amber-300/70 hover:text-rose-400"
                    >
                      ×
                    </button>
                  )}
                </span>
              ))
            )}
          </div>

          {editMode && (
            <div className="flex gap-2">
              <input
                value={newThreat}
                onChange={(e) => setNewThreat(e.target.value)}
                placeholder="Nova ameaça (ex: Escassez, Contaminação)..."
                className="flex-1 rounded-lg border border-emerald-900/50 bg-[#0b100e] px-2.5 py-1.5 text-xs text-emerald-50"
              />
              <button
                type="button"
                disabled={!newThreat.trim()}
                onClick={() => {
                  const clean = newThreat.trim();
                  if (!clean) return;
                  setDraft((p) => ({
                    ...p,
                    assimilacao: {
                      ...p.assimilacao,
                      threats: [...p.assimilacao.threats, clean],
                    },
                  }));
                  setNewThreat("");
                }}
                className="rounded-lg bg-amber-600 px-2.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Moradores NPCs */}
          <div className="border-t border-emerald-900/40 pt-3">
            <div className="mb-2 flex items-center gap-2">
              <Users className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-emerald-100">
                Moradores NPCs ({sheet.assimilacao.residentNpcIds.length})
              </h3>
            </div>
            {editMode ? (
              <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                {npcs.map((npc) => {
                  const checked = draft.assimilacao.residentNpcIds.includes(npc.id);
                  return (
                    <label
                      key={npc.id}
                      className="flex items-center gap-2 rounded-lg border border-emerald-900/40 bg-[#0b100e] px-2.5 py-1.5 text-xs text-emerald-100"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          setDraft((p) => ({
                            ...p,
                            assimilacao: {
                              ...p.assimilacao,
                              residentNpcIds: e.target.checked
                                ? [...p.assimilacao.residentNpcIds, npc.id]
                                : p.assimilacao.residentNpcIds.filter((id) => id !== npc.id),
                            },
                          }));
                        }}
                      />
                      <span>{npc.name}</span>
                    </label>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {sheet.assimilacao.residentNpcIds.length === 0 ? (
                  <span className="text-xs text-emerald-300/60">
                    Nenhum NPC morador vinculado.
                  </span>
                ) : (
                  sheet.assimilacao.residentNpcIds.map((id) => {
                    const npc = npcs.find((n) => n.id === id);
                    return (
                      <span
                        key={id}
                        className="rounded-lg border border-emerald-900/50 bg-[#0b100e] px-2.5 py-1 text-xs text-emerald-200"
                      >
                        {npc?.name ?? id}
                      </span>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Estoque Coletivo */}
      <div className="space-y-3 rounded-2xl border border-emerald-900/50 bg-[#111714] p-5">
        <h2 className="font-display text-lg font-bold text-emerald-100">
          Estoque Coletivo
        </h2>
        {sheet.assimilacao.stockpile.length === 0 ? (
          <p className="text-xs text-emerald-300/60">Estoque vazio.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {sheet.assimilacao.stockpile.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-emerald-900/40 bg-[#0b100e] px-3 py-2 text-xs text-emerald-100"
              >
                <span>
                  {item.name} <strong>×{item.quantity}</strong>
                </span>
                {editMode && (
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        assimilacao: {
                          ...p.assimilacao,
                          stockpile: p.assimilacao.stockpile.filter((x) => x.id !== item.id),
                        },
                      }))
                    }
                    className="text-emerald-400/60 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {editMode && (
          <div className="flex gap-2 pt-1">
            <input
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder="Item / suprimento..."
              className="flex-1 rounded-lg border border-emerald-900/50 bg-[#0b100e] px-2.5 py-1.5 text-xs text-emerald-50"
            />
            <input
              type="number"
              min={1}
              value={newItemQty}
              onChange={(e) => setNewItemQty(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 rounded-lg border border-emerald-900/50 bg-[#0b100e] px-2 py-1.5 text-xs text-emerald-50"
            />
            <button
              type="button"
              disabled={!newItemName.trim()}
              onClick={() => {
                const name = newItemName.trim();
                if (!name) return;
                setDraft((p) => ({
                  ...p,
                  assimilacao: {
                    ...p.assimilacao,
                    stockpile: [
                      ...p.assimilacao.stockpile,
                      { id: `item-${Date.now().toString(36)}`, name, quantity: newItemQty },
                    ],
                  },
                }));
                setNewItemName("");
              }}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
