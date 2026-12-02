"use client";

import { RpgPanel } from "@/components/rpg";
import { GroupEmblem } from "@/components/rpg/GroupEmblems";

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
        <RpgPanel className="space-y-4 p-5 lg:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex-1 space-y-3">
              {editMode ? (
                <>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Nome do Refúgio
                    </label>
                    <input
                      value={draft.name}
                      onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Descrição / Notas de Sobrevivência
                    </label>
                    <textarea
                      rows={3}
                      value={draft.notes}
                      onChange={(e) => setDraft((p) => ({ ...p, notes: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    />
                  </div>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-muted)]">
                    Situação do Refúgio
                  </p>
                  <p className="whitespace-pre-wrap text-sm text-[var(--text-primary)]">
                    {sheet.notes || "Nenhuma descrição registrada para o refúgio."}
                  </p>
                </>
              )}
            </div>
          </div>
        </RpgPanel>

        {/* Painel de Criação & Demografia */}
        <RpgPanel className="space-y-3 p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--accent-muted)]" />
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Pontos & Demografia
            </h2>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-secondary)]">Pontos gastos / Criação</span>
              <span
                className={`font-bold ${
                  remainingPoints < 0 ? "text-[var(--accent-muted)]" : "text-[var(--text-muted)]"
                }`}
              >
                {spentPoints} / {sheet.assimilacao.creationPointsTotal}
              </span>
            </div>
            {editMode && (
              <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2">
                <span className="text-[var(--text-muted)]">Orçamento do Assimilador</span>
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
                  className="w-20 rounded border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-right text-xs text-[var(--text-primary)]"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3">
              <p className="text-[var(--text-muted)]">Habitantes</p>
              <p className="mt-0.5 text-base font-bold text-[var(--text-secondary)]">
                ~{approxPeople}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3">
              <p className="text-[var(--text-muted)]">Dependentes</p>
              <p className="mt-0.5 text-base font-bold text-[var(--accent-muted)]">
                {dependents} {dependents === 1 ? "nível" : "níveis"}
              </p>
            </div>
          </div>
        </RpgPanel>
      </div>

      {/* 6 Características Oficiais do Refúgio */}
      <RpgPanel className="space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Características do Refúgio (Atual / Teto)
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            Ative o Modo Edição para ajustar os tetos máximos
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {REFUGIO_STAT_META.map(({ key, label, hint }) => {
            const stat = sheet.assimilacao.stats[key];
            return (
              <div
                key={key}
                data-stat={key}
                className="flex flex-col justify-between gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3.5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm font-semibold"><GroupEmblem kind={key} />{label}</span>
                    <span className="text-sm font-bold text-[var(--text-muted)]">
                      {stat.current} / {stat.max}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">{hint}</p>
                </div>

                <div className="refuge-marks" role="group" aria-label={label}>
                  {Array.from({ length: stat.max }, (_, index) => {
                    const level = index + 1;
                    const next = stat.current === level ? index : level;
                    return (
                      <button key={level} type="button" disabled={!canEdit}
                        aria-pressed={level <= stat.current} aria-label={`${label}: ajustar para ${next}`}
                        onClick={() => onAdjustStat(key, "current", next - stat.current)}
                      />
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-[var(--text-muted)]">Atual</span>
                    <button
                      type="button"
                      disabled={!canEdit || stat.current <= 0}
                      aria-label={`Diminuir ${label}`}
                      onClick={() => onAdjustStat(key, "current", -1)}
                      className="rounded border border-[var(--border)] p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] disabled:opacity-40"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={!canEdit || stat.current >= stat.max}
                      aria-label={`Aumentar ${label}`}
                      onClick={() => onAdjustStat(key, "current", 1)}
                      className="rounded border border-[var(--border)] p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] disabled:opacity-40"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  {editMode && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-[var(--accent-muted)]">Teto</span>
                      <button
                        type="button"
                        disabled={!canEdit || stat.max <= 1}
                        aria-label={`Diminuir teto de ${label}`}
                        onClick={() => onAdjustStat(key, "max", -1)}
                        className="rounded border border-[var(--assim-blood)] p-1 text-[var(--accent-muted)] hover:bg-[var(--assim-blood)] disabled:opacity-40"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={!canEdit || stat.max >= 50}
                        aria-label={`Aumentar teto de ${label}`}
                        onClick={() => onAdjustStat(key, "max", 1)}
                        className="rounded border border-[var(--assim-blood)] p-1 text-[var(--accent-muted)] hover:bg-[var(--assim-blood)] disabled:opacity-40"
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
      </RpgPanel>

      {/* Reservas Tipadas */}
      <RpgPanel className="space-y-3 p-5">
        <div className="flex items-center gap-2">
          <Package className="h-4 w-4 text-[var(--accent-muted)]" />
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Reservas por Tipo de Suprimento
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {REFUGIO_RESERVE_TYPE_META.map(({ key, label }) => {
            const val = sheet.assimilacao.reserveBreakdown[key];
            return (
              <div
                key={key}
                className="flex flex-col justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3"
              >
                <span className="text-xs font-medium text-[var(--text-secondary)]">{label}</span>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    disabled={!canEdit || val <= 0}
                    aria-label={`Diminuir reserva de ${label}`}
                    onClick={() => onAdjustReserveType(key, -1)}
                    className="rounded border border-[var(--border)] p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] disabled:opacity-40"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="text-base font-bold text-[var(--text-muted)]">{val}</span>
                  <button
                    type="button"
                    disabled={!canEdit || val >= 999}
                    aria-label={`Aumentar reserva de ${label}`}
                    onClick={() => onAdjustReserveType(key, 1)}
                    className="rounded border border-[var(--border)] p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] disabled:opacity-40"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </RpgPanel>

      {/* Construções do Refúgio (Catálogo + Criador Customizado) */}
      <RpgPanel className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building className="h-4 w-4 text-[var(--accent-muted)]" />
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Construções & Estruturas ({sheet.assimilacao.buildings.length})
            </h2>
          </div>

          {canEdit && (
            <button
              type="button"
              onClick={() => setShowCatalog((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)]"
            >
              <Plus className="h-3.5 w-3.5" />
              {showCatalog ? "Fechar Catálogo" : "Catálogo de Construções"}
            </button>
          )}
        </div>

        {showCatalog && canEdit && (
          <div className="grid gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {ASSIMILACAO_BUILDING_CATALOG.map((item) => (
              <div
                key={item.name}
                className="flex flex-col justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] p-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {item.name}
                    </span>
                    <span className="rounded bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--text-muted)]">
                      {item.cost} pts
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">{item.effect}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleAddCatalogBuilding(item)}
                  className="inline-flex items-center justify-center gap-1 rounded-md bg-[var(--assim-moss)] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[var(--assim-moss)]"
                >
                  <Plus className="h-3 w-3" />
                  Adicionar ao Refúgio
                </button>
              </div>
            ))}
          </div>
        )}

        {sheet.assimilacao.buildings.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            Nenhuma construção instalada ainda. Use o Catálogo acima ou crie uma estrutura customizada abaixo.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {sheet.assimilacao.buildings.map((bld) => (
              <div
                key={bld.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        {bld.name}
                      </span>
                      <span className="rounded bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        {CATEGORY_LABELS[bld.category]} · {bld.cost} pts
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{bld.effect}</p>
                  </div>

                  {canEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        updateBuildings(
                          sheet.assimilacao.buildings.filter((x) => x.id !== bld.id)
                        )
                      }
                      className="text-[var(--accent-muted)] hover:text-[var(--accent-muted)]"
                      title="Remover construção"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-[var(--border)] pt-2">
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
                        ? "border-[var(--border)] bg-[var(--bg-surface-elevated)] text-[var(--text-muted)]"
                        : "border-[var(--assim-blood)] bg-[var(--assim-blood)] text-[var(--accent-muted)]"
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

                  <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                    <span>Nível {bld.level}</span>
                    {canEdit && (
                      <>
                        <button
                          type="button"
                          disabled={bld.level <= 1}
                          aria-label={`Diminuir nível de ${bld.name}`}
                          onClick={() =>
                            updateBuildings(
                              sheet.assimilacao.buildings.map((x) =>
                                x.id === bld.id
                                  ? { ...x, level: Math.max(1, x.level - 1) }
                                  : x
                              )
                            )
                          }
                          className="rounded border border-[var(--border)] p-0.5 disabled:opacity-40"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={bld.level >= 10}
                          aria-label={`Aumentar nível de ${bld.name}`}
                          onClick={() =>
                            updateBuildings(
                              sheet.assimilacao.buildings.map((x) =>
                                x.id === bld.id
                                  ? { ...x, level: Math.min(10, x.level + 1) }
                                  : x
                              )
                            )
                          }
                          className="rounded border border-[var(--border)] p-0.5 disabled:opacity-40"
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
          <div className="grid gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3 sm:grid-cols-6">
            <input
              value={customBldName}
              onChange={(e) => setCustomBldName(e.target.value)}
              placeholder="Nova construção customizada..."
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] sm:col-span-2"
            />
            <select
              value={customBldCategory}
              onChange={(e) =>
                setCustomBldCategory(e.target.value as RefugioBuildingCategory)
              }
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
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
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            />
            <input
              value={customBldEffect}
              onChange={(e) => setCustomBldEffect(e.target.value)}
              placeholder="Efeito mecânico..."
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            />
            <button
              type="button"
              disabled={!customBldName.trim()}
              onClick={handleAddCustomBuilding}
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-[var(--assim-moss)] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Criar
            </button>
          </div>
        )}
      </RpgPanel>

      {/* Projetos & Ameaças */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RpgPanel className="space-y-3 p-5">
          <div className="flex items-center gap-2">
            <Hammer className="h-4 w-4 text-[var(--assim-teal)]" />
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Projetos de Construção
            </h2>
          </div>

          {sheet.assimilacao.projects.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">Nenhum projeto em andamento.</p>
          ) : (
            <div className="space-y-2.5">
              {sheet.assimilacao.projects.map((proj) => (
                <div
                  key={proj.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm font-medium ${
                        proj.completed ? "line-through text-[var(--accent-muted)]" : "text-[var(--text-primary)]"
                      }`}
                    >
                      {proj.title}
                    </p>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
                      <div
                        className="h-full bg-[var(--assim-teal)] transition-all"
                        style={{
                          width: `${Math.min(100, (proj.current / Math.max(1, proj.max)) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={!canEdit || proj.current <= 0}
                      aria-label={`Recuar projeto ${proj.title}`}
                      onClick={() => onAdjustProject(proj.id, -1)}
                      className="rounded border border-[var(--border)] p-1 text-[var(--text-secondary)] disabled:opacity-40"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="min-w-[2.5rem] text-center text-xs font-bold text-[var(--text-muted)]">
                      {proj.current}/{proj.max}
                    </span>
                    <button
                      type="button"
                      disabled={!canEdit || proj.current >= proj.max}
                      aria-label={`Avançar projeto ${proj.title}`}
                      onClick={() => onAdjustProject(proj.id, 1)}
                      className="rounded border border-[var(--border)] p-1 text-[var(--text-secondary)] disabled:opacity-40"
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
                        className="ml-1 text-[var(--accent-muted)] hover:text-[var(--accent-muted)]"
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
                className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
              />
              <input
                type="number"
                min={1}
                max={20}
                value={newProjectMax}
                onChange={(e) => setNewProjectMax(Math.max(1, Number(e.target.value) || 1))}
                className="w-16 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1.5 text-xs text-[var(--text-primary)]"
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
                className="rounded-lg bg-[var(--assim-moss)] px-2.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </RpgPanel>

        {/* Ameaças & Moradores */}
        <RpgPanel className="space-y-4 p-5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-[var(--assim-blood)]" />
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Ameaças & Crises Ativas
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {sheet.assimilacao.threats.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">Nenhuma ameaça registrada.</p>
            ) : (
              sheet.assimilacao.threats.map((threat, idx) => (
                <span
                  key={`${threat}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--assim-blood)] bg-[var(--assim-blood)] px-3 py-1 text-xs font-medium text-[var(--accent-muted)]"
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
                      className="text-[var(--accent-muted)] hover:text-[var(--accent-muted)]"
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
                className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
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
                className="rounded-lg bg-[var(--assim-blood)] px-2.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Moradores NPCs */}
          <div className="border-t border-[var(--border)] pt-3">
            <div className="mb-2 flex items-center gap-2">
              <Users className="h-4 w-4 text-[var(--accent-muted)]" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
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
                      className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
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
                  <span className="text-xs text-[var(--text-muted)]">
                    Nenhum NPC morador vinculado.
                  </span>
                ) : (
                  sheet.assimilacao.residentNpcIds.map((id) => {
                    const npc = npcs.find((n) => n.id === id);
                    return (
                      <span
                        key={id}
                        className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1 text-xs text-[var(--text-secondary)]"
                      >
                        {npc?.name ?? id}
                      </span>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </RpgPanel>
      </div>

      {/* Estoque Coletivo */}
      <RpgPanel className="space-y-3 p-5">
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
          Estoque Coletivo
        </h2>
        {sheet.assimilacao.stockpile.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">Estoque vazio.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {sheet.assimilacao.stockpile.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs text-[var(--text-primary)]"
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
                    className="text-[var(--accent-muted)] hover:text-[var(--accent-muted)]"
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
              className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            />
            <input
              type="number"
              min={1}
              value={newItemQty}
              onChange={(e) => setNewItemQty(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1.5 text-xs text-[var(--text-primary)]"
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
              className="rounded-lg bg-[var(--assim-moss)] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </RpgPanel>
    </div>
  );
}
