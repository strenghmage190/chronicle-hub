"use client";

import { AlertTriangle, Hammer, Minus, Plus, Trash2, Users } from "lucide-react";
import { useState, type Dispatch, type SetStateAction } from "react";
import { ImageUpload } from "@/components/ui/ImageUpload";
import type { GroupSheetData } from "@/lib/systems/groupSheet";
import type { NpcComposite } from "@/lib/v5/types";

interface AssimilacaoGroupSheetProps {
  sheet: GroupSheetData;
  draft: GroupSheetData;
  setDraft: Dispatch<SetStateAction<GroupSheetData>>;
  editMode: boolean;
  canEdit: boolean;
  npcs: NpcComposite[];
  onAdjustNumeric: (fieldPath: string, delta: number, min: number, max: number) => void;
  onAdjustProject: (projectId: string, delta: number) => void;
}

const INFRA_LABELS: { key: keyof GroupSheetData["assimilacao"]["infrastructure"]; label: string }[] = [
  { key: "defense", label: "Defesa / Fortificação" },
  { key: "supplies", label: "Suprimentos / Água" },
  { key: "workshop", label: "Oficina / Manufatura" },
  { key: "infirmary", label: "Enfermaria" },
  { key: "energy", label: "Energia / Comunicação" },
];

export function AssimilacaoGroupSheet({
  sheet,
  draft,
  setDraft,
  editMode,
  canEdit,
  npcs,
  onAdjustNumeric,
  onAdjustProject,
}: AssimilacaoGroupSheetProps) {
  const [newThreat, setNewThreat] = useState("");
  const [newProjectTitle, setNewProjectTitle] = useState("");
  const [newProjectMax, setNewProjectMax] = useState(5);
  const [newItemName, setNewItemName] = useState("");
  const [newItemQty, setNewItemQty] = useState(1);

  return (
    <div className="space-y-6">
      {/* Identidade & População/Moral */}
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

        {/* População & Moral */}
        <div className="space-y-3 rounded-2xl border border-emerald-900/50 bg-[#111714] p-5">
          <h2 className="font-display text-base font-bold text-emerald-100">
            Sobreviventes & Moral
          </h2>
          {(
            [
              ["assimilacao.population", "População", sheet.assimilacao.population, 0, 999],
              ["assimilacao.morale", "Moral", sheet.assimilacao.morale, 0, 10],
            ] as const
          ).map(([fieldPath, label, value, min, max]) => (
            <div
              key={fieldPath}
              className="flex items-center justify-between rounded-xl border border-emerald-900/40 bg-[#0b100e] px-3.5 py-2.5"
            >
              <span className="text-sm font-medium text-emerald-100">{label}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => onAdjustNumeric(fieldPath, -1, min, max)}
                  className="rounded-md border border-emerald-900/60 p-1 text-emerald-200 hover:bg-emerald-950/60 disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[2.5rem] text-center text-sm font-bold text-emerald-300">
                  {value}
                </span>
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => onAdjustNumeric(fieldPath, 1, min, max)}
                  className="rounded-md border border-emerald-900/60 p-1 text-emerald-200 hover:bg-emerald-950/60 disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Infraestrutura & Reservas */}
      <div className="space-y-3 rounded-2xl border border-emerald-900/50 bg-[#111714] p-5">
        <h2 className="font-display text-lg font-bold text-emerald-100">
          Infraestrutura & Reservas
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {INFRA_LABELS.map(({ key, label }) => {
            const val = sheet.assimilacao.infrastructure[key];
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
                    onClick={() =>
                      onAdjustNumeric(`assimilacao.infrastructure.${key}`, -1, 0, 10)
                    }
                    className="rounded-md border border-emerald-900/60 p-1 text-emerald-200 hover:bg-emerald-950/60 disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-base font-bold text-emerald-300">{val}/10</span>
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() =>
                      onAdjustNumeric(`assimilacao.infrastructure.${key}`, 1, 0, 10)
                    }
                    className="rounded-md border border-emerald-900/60 p-1 text-emerald-200 hover:bg-emerald-950/60 disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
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
              Ameaças & Problemas Ativos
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
                placeholder="Nova ameaça (ex: Escassez, Rastro de Infectados)..."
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
