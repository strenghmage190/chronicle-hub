"use client";

import { Plus, ScrollText, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useState, type Dispatch, type SetStateAction } from "react";
import { DotRating } from "@/components/ui/DotRating";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { updateCampaignSettings } from "@/lib/firebase/campaigns";
import {
  BOON_TYPE_LABELS,
  toggleBoonStatus,
  type BoonType,
  type GroupSheetData,
} from "@/lib/systems/groupSheet";
import type { Campaign, CharacterData } from "@/lib/v5/types";

interface VampireGroupSheetProps {
  campaign: Campaign;
  sheet: GroupSheetData;
  draft: GroupSheetData;
  setDraft: Dispatch<SetStateAction<GroupSheetData>>;
  editMode: boolean;
  canEdit: boolean;
  isStoryteller: boolean;
  characters: CharacterData[];
  onAdjustNumeric: (fieldPath: string, delta: number, min: number, max: number) => void;
  onSaveFields: (fields: Record<string, unknown>) => Promise<void>;
}

export function VampireGroupSheet({
  campaign,
  sheet,
  draft,
  setDraft,
  editMode,
  canEdit,
  isStoryteller,
  characters,
  onAdjustNumeric,
  onSaveFields,
}: VampireGroupSheetProps) {
  const { pushToast } = useToast();
  const [newTenet, setNewTenet] = useState("");
  const [savingTenets, setSavingTenets] = useState(false);

  const [newDebtor, setNewDebtor] = useState("");
  const [newCreditor, setNewCreditor] = useState("");
  const [newBoonType, setNewBoonType] = useState<BoonType>("minor");
  const [newBoonReason, setNewBoonReason] = useState("");

  const activeTenets = campaign.chronicleTenets ?? [];

  const handleSaveTenets = async (nextTenets: string[]) => {
    if (!isStoryteller) return;
    setSavingTenets(true);
    try {
      await updateCampaignSettings(campaign.id, { chronicleTenets: nextTenets });
      pushToast({ title: "Princípios da Crônica atualizados", variant: "success" });
    } catch (err) {
      pushToast({
        title: "Erro ao atualizar princípios",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSavingTenets(false);
    }
  };

  const handleAddBoon = async () => {
    if (!canEdit || !newDebtor.trim() || !newCreditor.trim()) return;
    const nextBoon = {
      id: `boon-${Date.now().toString(36)}`,
      debtor: newDebtor.trim(),
      creditor: newCreditor.trim(),
      type: newBoonType,
      reason: newBoonReason.trim(),
      status: "active" as const,
      createdAt: new Date().toISOString(),
    };
    const nextBoons = [...sheet.vampire.boons, nextBoon];
    if (editMode) {
      setDraft((prev) => ({
        ...prev,
        vampire: { ...prev.vampire, boons: [...prev.vampire.boons, nextBoon] },
      }));
    } else {
      await onSaveFields({ "vampire.boons": nextBoons });
    }
    setNewDebtor("");
    setNewCreditor("");
    setNewBoonReason("");
  };

  const handleToggleBoon = async (boonId: string) => {
    if (!canEdit) return;
    if (editMode) {
      setDraft((prev) => ({
        ...prev,
        vampire: {
          ...prev.vampire,
          boons: toggleBoonStatus(prev.vampire.boons, boonId),
        },
      }));
      return;
    }
    await onSaveFields({
      "vampire.boons": toggleBoonStatus(sheet.vampire.boons, boonId),
    });
  };

  const handleRemoveBoon = async (boonId: string) => {
    if (!canEdit) return;
    if (editMode) {
      setDraft((prev) => ({
        ...prev,
        vampire: {
          ...prev.vampire,
          boons: prev.vampire.boons.filter((b) => b.id !== boonId),
        },
      }));
      return;
    }
    await onSaveFields({
      "vampire.boons": sheet.vampire.boons.filter((b) => b.id !== boonId),
    });
  };

  return (
    <div className="space-y-6">
      {/* Identidade & Princípios */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5 lg:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="w-full sm:w-36 shrink-0">
              {editMode ? (
                <ImageUpload
                  value={draft.imageUrl}
                  onChange={(url) => setDraft((prev) => ({ ...prev, imageUrl: url }))}
                  label="Brasão"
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
                  Sem brasão
                </div>
              )}
            </div>

            <div className="flex-1 space-y-3">
              {editMode ? (
                <>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Nome da Coterie
                    </label>
                    <input
                      value={draft.name}
                      onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Tipo de Coterie
                    </label>
                    <input
                      value={draft.vampire.coterieType}
                      placeholder="Ex: Cérberos, Sanguessugas, Fang Gang, Vehme..."
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          vampire: { ...p.vampire, coterieType: e.target.value },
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
                      Tipo de Coterie
                    </span>
                    <p className="text-base font-semibold text-[var(--text-primary)]">
                      {sheet.vampire.coterieType || "Não definido"}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                      Notas da Coterie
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
                Notas Gerais da Coterie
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

        {/* Princípios da Crônica */}
        <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center gap-2">
            <ScrollText className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Princípios da Crônica
            </h2>
          </div>

          {activeTenets.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Nenhum princípio definido pelo Mestre.
            </p>
          ) : (
            <ul className="space-y-2">
              {activeTenets.map((tenet, idx) => (
                <li
                  key={`${tenet}-${idx}`}
                  className="flex items-start justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
                >
                  <span>{tenet}</span>
                  {isStoryteller && (
                    <button
                      type="button"
                      disabled={savingTenets}
                      onClick={() =>
                        handleSaveTenets(activeTenets.filter((_, i) => i !== idx))
                      }
                      className="text-[var(--text-muted)] hover:text-rose-400"
                      title="Remover princípio"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}

          {isStoryteller && (
            <div className="flex gap-2 pt-1">
              <input
                value={newTenet}
                onChange={(e) => setNewTenet(e.target.value)}
                placeholder="Novo princípio..."
                className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
              />
              <button
                type="button"
                disabled={savingTenets || !newTenet.trim()}
                onClick={async () => {
                  const clean = newTenet.trim();
                  if (!clean) return;
                  await handleSaveTenets([...activeTenets, clean]);
                  setNewTenet("");
                }}
                className="rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Domínio & Membros */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Domínio Compartilhado
          </h2>
          <div className="space-y-3">
            {(
              [
                ["chasse", "Caçada (Chasse)"],
                ["lien", "Vínculo (Lien)"],
                ["portillon", "Porteira (Portillon)"],
              ] as const
            ).map(([key, label]) => {
              const val = sheet.vampire.domain[key];
              return (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5"
                >
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    {label}
                  </span>
                  <DotRating
                    value={val}
                    max={5}
                    disabled={!canEdit}
                    label={label}
                    onChange={(next) =>
                      onAdjustNumeric(`vampire.domain.${key}`, next - val, 0, 5)
                    }
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Membros da Coterie */}
        <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Membros ({characters.length})
            </h2>
          </div>
          {characters.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Nenhuma ficha criada nesta crônica ainda.
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {characters.map((char) => (
                <Link
                  key={char.id}
                  href={`/c/${campaign.id}/characters/${char.id}`}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm hover:border-[var(--accent)]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[var(--text-primary)]">
                      {char.name}
                    </p>
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {char.clan || "Sem clã"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Antecedentes Coletivos */}
      <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Antecedentes Coletivos
          </h2>
          {editMode && (
            <button
              type="button"
              onClick={() =>
                setDraft((p) => ({
                  ...p,
                  vampire: {
                    ...p.vampire,
                    backgrounds: [
                      ...p.vampire.backgrounds,
                      { id: `bg-${Date.now().toString(36)}`, name: "Novo Antecedente", dots: 1 },
                    ],
                  },
                }))
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              <Plus className="h-3.5 w-3.5" />
              Adicionar
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sheet.vampire.backgrounds.map((bg, idx) => (
            <div
              key={bg.id || idx}
              className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2.5"
            >
              {editMode ? (
                <input
                  value={bg.name}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      vampire: {
                        ...p.vampire,
                        backgrounds: p.vampire.backgrounds.map((item, i) =>
                          i === idx ? { ...item, name: e.target.value } : item
                        ),
                      },
                    }))
                  }
                  className="min-w-0 flex-1 rounded border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-primary)]"
                />
              ) : (
                <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                  {bg.name}
                </span>
              )}

              <DotRating
                value={bg.dots}
                max={5}
                disabled={!canEdit}
                onChange={(next) => {
                  if (editMode) {
                    setDraft((p) => ({
                      ...p,
                      vampire: {
                        ...p.vampire,
                        backgrounds: p.vampire.backgrounds.map((item, i) =>
                          i === idx ? { ...item, dots: next } : item
                        ),
                      },
                    }));
                  } else {
                    const updated = sheet.vampire.backgrounds.map((item, i) =>
                      i === idx ? { ...item, dots: next } : item
                    );
                    void onSaveFields({ "vampire.backgrounds": updated });
                  }
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Livro de Prestações (Boon Tracker) */}
      <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
          Livro de Prestações (Boon Tracker)
        </h2>

        {sheet.vampire.boons.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            Nenhuma prestação registrada.
          </p>
        ) : (
          <div className="space-y-2">
            {sheet.vampire.boons.map((boon) => (
              <div
                key={boon.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[var(--text-primary)]">
                    <span className="text-rose-300">{boon.debtor}</span>{" "}
                    <span className="text-[var(--text-muted)]">deve a</span>{" "}
                    <span className="text-amber-300">{boon.creditor}</span>
                    <span className="ml-2 rounded bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                      {BOON_TYPE_LABELS[boon.type]}
                    </span>
                  </p>
                  {boon.reason && (
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {boon.reason}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() => handleToggleBoon(boon.id)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                      boon.status === "active"
                        ? "border-amber-700/60 bg-amber-950/30 text-amber-300"
                        : "border-emerald-700/60 bg-emerald-950/30 text-emerald-300"
                    }`}
                  >
                    {boon.status === "active" ? "Ativa" : "Quitada"}
                  </button>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => handleRemoveBoon(boon.id)}
                      className="text-[var(--text-muted)] hover:text-rose-400"
                      title="Remover prestação"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {canEdit && (
          <div className="grid gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3 sm:grid-cols-5">
            <input
              value={newDebtor}
              onChange={(e) => setNewDebtor(e.target.value)}
              placeholder="Devedor"
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            />
            <input
              value={newCreditor}
              onChange={(e) => setNewCreditor(e.target.value)}
              placeholder="Credor"
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            />
            <select
              value={newBoonType}
              onChange={(e) => setNewBoonType(e.target.value as BoonType)}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="trivial">Trivial</option>
              <option value="minor">Menor</option>
              <option value="major">Maior</option>
              <option value="blood">De Sangue</option>
            </select>
            <input
              value={newBoonReason}
              onChange={(e) => setNewBoonReason(e.target.value)}
              placeholder="Motivo..."
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            />
            <button
              type="button"
              disabled={!newDebtor.trim() || !newCreditor.trim()}
              onClick={handleAddBoon}
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Registrar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
