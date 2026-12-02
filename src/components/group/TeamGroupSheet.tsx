"use client";

import { Minus, Plus, Trash2, Users } from "lucide-react";
import { useState, type Dispatch, type SetStateAction } from "react";
import { ImageUpload } from "@/components/ui/ImageUpload";
import type { GroupSheetData } from "@/lib/systems/groupSheet";
import type { CampaignSystem } from "@/lib/systems/types";
import type { CharacterData } from "@/lib/v5/types";

interface TeamGroupSheetProps {
  system: CampaignSystem;
  sheet: GroupSheetData;
  draft: GroupSheetData;
  setDraft: Dispatch<SetStateAction<GroupSheetData>>;
  editMode: boolean;
  canEdit: boolean;
  characters: CharacterData[];
  onAdjustResource: (barId: string, delta: number) => void;
}

export function TeamGroupSheet({
  system,
  sheet,
  draft,
  setDraft,
  editMode,
  canEdit,
  characters,
  onAdjustResource,
}: TeamGroupSheetProps) {
  const [newItemName, setNewItemName] = useState("");
  const [newItemQty, setNewItemQty] = useState(1);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5 lg:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="w-full sm:w-36 shrink-0">
              {editMode ? (
                <ImageUpload
                  value={draft.imageUrl}
                  onChange={(url) => setDraft((p) => ({ ...p, imageUrl: url }))}
                  label="Insígnia / Base"
                  aspect={1}
                />
              ) : sheet.imageUrl ? (
                <img
                  src={sheet.imageUrl}
                  alt={sheet.name}
                  className="h-36 w-36 rounded-xl border border-[var(--border)] object-cover"
                />
              ) : (
                <div className="flex h-36 w-36 items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg-elevated)] text-xs text-[var(--text-muted)]">
                  Sem imagem
                </div>
              )}
            </div>

            <div className="flex-1 space-y-3">
              {editMode ? (
                <>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Nome da {system === "ordem_paranormal" ? "Base / Equipe" : "Grupo"}
                    </label>
                    <input
                      value={draft.name}
                      onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {system === "ordem_paranormal" ? "Patente / Divisão" : "Classificação"}
                    </label>
                    <input
                      value={draft.team.rankOrTier}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          team: { ...p.team, rankOrTier: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                      {system === "ordem_paranormal" ? "Patente / Divisão" : "Classificação"}
                    </span>
                    <p className="text-base font-semibold text-[var(--text-primary)]">
                      {sheet.team.rankOrTier || "Não definida"}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                      Notas do Grupo
                    </span>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--text-secondary)]">
                      {sheet.notes || "Nenhuma nota registrada."}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {editMode && (
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Notas & Pistas da Equipe
              </label>
              <textarea
                rows={3}
                value={draft.notes}
                onChange={(e) => setDraft((p) => ({ ...p, notes: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
          )}
        </div>

        {/* Recursos Coletivos */}
        <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            Recursos Coletivos
          </h2>
          {sheet.team.resources.map((bar) => (
            <div
              key={bar.id}
              className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2.5"
            >
              <span className="text-xs font-medium text-[var(--text-primary)]">
                {bar.label}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => onAdjustResource(bar.id, -1)}
                  className="rounded border border-[var(--border)] p-1 text-[var(--text-primary)] disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[2.5rem] text-center text-xs font-bold text-[var(--accent)]">
                  {bar.current}/{bar.max}
                </span>
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => onAdjustResource(bar.id, 1)}
                  className="rounded border border-[var(--border)] p-1 text-[var(--text-primary)] disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Inventário Compartilhado & Integrantes */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Inventário Compartilhado
          </h2>
          {sheet.team.inventory.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">Nenhum item compartilhado.</p>
          ) : (
            <div className="space-y-2">
              {sheet.team.inventory.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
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
                          team: {
                            ...p.team,
                            inventory: p.team.inventory.filter((x) => x.id !== item.id),
                          },
                        }))
                      }
                      className="text-[var(--text-muted)] hover:text-rose-400"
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
                placeholder="Novo item..."
                className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
              />
              <input
                type="number"
                min={1}
                value={newItemQty}
                onChange={(e) => setNewItemQty(Math.max(1, Number(e.target.value) || 1))}
                className="w-20 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-1.5 text-xs text-[var(--text-primary)]"
              />
              <button
                type="button"
                disabled={!newItemName.trim()}
                onClick={() => {
                  const name = newItemName.trim();
                  if (!name) return;
                  setDraft((p) => ({
                    ...p,
                    team: {
                      ...p.team,
                      inventory: [
                        ...p.team.inventory,
                        { id: `inv-${Date.now().toString(36)}`, name, quantity: newItemQty },
                      ],
                    },
                  }));
                  setNewItemName("");
                }}
                className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Integrantes ({characters.length})
            </h2>
          </div>
          {characters.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">Nenhuma ficha na campanha.</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {characters.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)]"
                >
                  {c.name}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
