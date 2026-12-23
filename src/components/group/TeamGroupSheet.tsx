"use client";

import { RpgPanel } from "@/components/rpg";
import { InvestigationBoard } from "@/components/session/InvestigationBoard";
import { GroupMembers } from "./GroupMembers";

import { Minus, Plus, Trash2 } from "lucide-react";
import { useState, type Dispatch, type SetStateAction } from "react";
import type { GroupSheetData } from "@/lib/systems/groupSheet";
import type { CampaignSystem } from "@/lib/systems/types";
import type { CharacterData } from "@/lib/v5/types";

interface TeamGroupSheetProps {
  proezas?: boolean;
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
  proezas,
  system,
  sheet,
  draft,
  setDraft,
  editMode,
  canEdit,
  characters,
  onAdjustResource,
}: TeamGroupSheetProps) {
  const hasResources = sheet.team.resources.length > 0;
  const [newItemName, setNewItemName] = useState("");
  const [newItemQty, setNewItemQty] = useState(1);

  return (
    <div className="space-y-6">
      {system==="ordem_paranormal" && <details className="scene-tool"><summary>Investigação da campanha</summary><InvestigationBoard/></details>}
      <div className={hasResources ? "grid gap-6 lg:grid-cols-3" : "grid gap-6"}>
        <RpgPanel className={hasResources ? "space-y-4 p-5 lg:col-span-2" : "space-y-4 p-5"}>
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex-1 space-y-3">
              {editMode ? (
                <>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {system === "ordem_paranormal" ? "Nome da Base / Equipe" : system === "etmos" ? "Nome do Santuário" : system === "beyonders" ? "Nome da Organização" : "Nome do Grupo"}
                    </label>
                    <input
                      value={draft.name}
                      onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {system === "ordem_paranormal" ? "Patente / Divisão" : system === "etmos" ? "Escola" : "Classificação"}
                    </label>
                    <input
                      value={draft.team.rankOrTier}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          team: { ...p.team, rankOrTier: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                      {system === "ordem_paranormal" ? "Patente / Divisão" : system === "etmos" ? "Escola" : "Classificação"}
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
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
          )}
        </RpgPanel>

        {/* Recursos Coletivos */}
        {hasResources && (
          <RpgPanel className="space-y-3 p-5">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Recursos Coletivos
            </h2>
            {sheet.team.resources.map((bar) => (
              <div
                key={bar.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-3 py-2.5"
              >
                <span className="text-xs font-medium text-[var(--text-primary)]">
                  {bar.label}
                </span>
                <div className="ml-auto flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!canEdit}
                    aria-label={`Diminuir ${bar.label}`}
                    onClick={() => onAdjustResource(bar.id, -1)}
                    className="btn-ghost-glass grid size-11 place-items-center rounded-lg border border-[var(--border)] text-[var(--text-primary)] disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[2.5rem] text-center text-xs font-bold text-[var(--accent)]">
                    {bar.current}/{bar.max}
                  </span>
                  <button
                    type="button"
                    disabled={!canEdit}
                    aria-label={`Aumentar ${bar.label}`}
                    onClick={() => onAdjustResource(bar.id, 1)}
                    className="btn-ghost-glass grid size-11 place-items-center rounded-lg border border-[var(--border)] text-[var(--text-primary)] disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </RpgPanel>
        )}
      </div>

      {/* Inventário Compartilhado & Integrantes */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RpgPanel className="space-y-3 p-5">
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
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
                >
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    {item.name} <strong>×{item.quantity}</strong>
                  </span>
                  {editMode && (
                    <button
                      type="button"
                      aria-label={`Remover ${item.name}`}
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          team: {
                            ...p.team,
                            inventory: p.team.inventory.filter((x) => x.id !== item.id),
                          },
                        }))
                      }
                      className="grid size-11 place-items-center rounded-lg text-[var(--text-muted)] hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {editMode && (
            <div className="grid grid-cols-[minmax(0,1fr)_4rem_2.75rem] gap-2 pt-1">
              <input
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                aria-label="Nome do item"
                placeholder="Novo item..."
                className="min-h-11 min-w-0 rounded-lg border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
              />
              <input
                type="number"
                aria-label="Quantidade"
                min={1}
                value={newItemQty}
                onChange={(e) => setNewItemQty(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-2 py-1.5 text-xs text-[var(--text-primary)]"
              />
              <button
                type="button"
                aria-label="Adicionar item"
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
                className="grid size-11 place-items-center rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-foreground)] disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </RpgPanel>

        <GroupMembers proezas={proezas} characters={characters} campaignId={sheet.campaignId} system={system} />
      </div>
    </div>
  );
}
