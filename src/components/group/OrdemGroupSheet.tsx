"use client";

import { Archive, Briefcase, Building2, Minus, Plus, Shield, Trash2 } from "lucide-react";
import { useState, type Dispatch, type SetStateAction } from "react";
import { InvestigationBoard } from "@/components/session/InvestigationBoard";
import {
  normalizeOrdemBaseData,
  type GroupSheetData,
  type OrdemBaseOperation,
} from "@/lib/systems/groupSheet";
import { ordemEdition, ordemEditions } from "@/lib/systems/ordemEdition";
import { safeUuid } from "@/lib/utils";
import type { CharacterData } from "@/lib/v5/types";
import { GroupMembers } from "./GroupMembers";
import "./ordem-group.css";

interface OrdemGroupSheetProps {
  campaignId: string;
  editionRaw?: unknown;
  sheet: GroupSheetData;
  draft: GroupSheetData;
  setDraft: Dispatch<SetStateAction<GroupSheetData>>;
  editMode: boolean;
  canEdit: boolean;
  characters: CharacterData[];
  onAdjustResource: (barId: string, delta: number) => void;
}

const CREDIT_TIERS = [
  "Baixo (Cat. I)",
  "Médio (Cat. II)",
  "Alto (Cat. III)",
  "Ilimitado (Cat. IV)",
];

const DEFAULT_FACILITIES = [
  "Arquivo Central",
  "Arsenal Tático",
  "Enfermaria de Campo",
  "Laboratório Ocultista",
  "Cela de Contenção",
];

export function OrdemGroupSheet({
  campaignId,
  editionRaw,
  sheet,
  draft,
  setDraft,
  editMode,
  canEdit,
  characters,
  onAdjustResource,
}: OrdemGroupSheetProps) {
  const edition = ordemEdition(editionRaw);
  const current = normalizeOrdemBaseData(editMode ? draft : sheet);
  const [newItemName, setNewItemName] = useState("");
  const [newItemQty, setNewItemQty] = useState(1);
  const [newOpTitle, setNewOpTitle] = useState("");
  const [newFacility, setNewFacility] = useState("");

  const patchTeam = (
    updater: (prev: GroupSheetData["team"]) => GroupSheetData["team"],
  ) =>
    setDraft((prev) => ({
      ...prev,
      team: updater(prev.team),
    }));

  const addItem = () => {
    const clean = newItemName.trim();
    if (!clean) return;
    patchTeam((t) => ({
      ...t,
      inventory: [
        ...t.inventory,
        { id: safeUuid(), name: clean, quantity: Math.max(1, newItemQty) },
      ],
    }));
    setNewItemName("");
    setNewItemQty(1);
  };

  const addOperation = () => {
    const clean = newOpTitle.trim();
    if (!clean) return;
    const nextOp: OrdemBaseOperation = {
      id: safeUuid(),
      title: clean,
      status: "ativa",
      notes: "",
    };
    patchTeam((t) => ({
      ...t,
      operations: [...(t.operations ?? []), nextOp],
    }));
    setNewOpTitle("");
  };

  const addFacility = (label: string) => {
    const clean = label.trim();
    if (!clean || current.facilities.includes(clean)) return;
    patchTeam((t) => ({
      ...t,
      facilities: [...(t.facilities ?? []), clean],
    }));
    setNewFacility("");
  };

  return (
    <div className="ordem-group-root space-y-6" data-ordem-edition={edition}>
      <header className="ordem-group-banner">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="ordem-group-stamp font-mono-num">
              ORDO REALITAS · {ordemEditions[edition]}
            </span>
            <h2 className="text-lg font-bold text-[var(--og-ink)]">
              {current.rankOrTier} · Crédito {current.creditTier}
            </h2>
          </div>
          <span className="ordem-group-badge font-mono-num">
            <Shield className="h-4 w-4" aria-hidden />
            {characters.length} agente(s)
          </span>
        </div>
      </header>

      <details className="ordem-group-panel">
        <summary className="ordem-group-summary">
          <Archive className="h-4 w-4" aria-hidden />
          Quadro de Investigação da Base
        </summary>
        <div className="p-4 pt-2">
          <InvestigationBoard />
        </div>
      </details>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="ordem-group-panel space-y-4 p-5 lg:col-span-2">
          {editMode ? (
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="space-y-1 text-xs font-semibold uppercase tracking-wider">
                <span>Nome da Base / Equipe</span>
                <input
                  value={draft.name}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, name: e.target.value }))
                  }
                  className="ordem-group-input"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold uppercase tracking-wider">
                <span>Patente da Equipe</span>
                <input
                  value={draft.team.rankOrTier}
                  onChange={(e) =>
                    patchTeam((t) => ({ ...t, rankOrTier: e.target.value }))
                  }
                  className="ordem-group-input"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold uppercase tracking-wider">
                <span>Limite de Crédito</span>
                <select
                  value={current.creditTier}
                  onChange={(e) =>
                    patchTeam((t) => ({ ...t, creditTier: e.target.value }))
                  }
                  className="ordem-group-input"
                >
                  {CREDIT_TIERS.map((tier) => (
                    <option key={tier} value={tier}>
                      {tier}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ) : null}

          <div>
            <h3 className="ordem-group-heading">
              <Building2 className="h-4 w-4" aria-hidden />
              Instalações da Base
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {current.facilities.length === 0 ? (
                <p className="text-xs opacity-75">Nenhuma ala registrada.</p>
              ) : (
                current.facilities.map((fac) => (
                  <span key={fac} className="ordem-group-chip">
                    {fac}
                    {editMode ? (
                      <button
                        type="button"
                        aria-label={`Remover ${fac}`}
                        onClick={() =>
                          patchTeam((t) => ({
                            ...t,
                            facilities: (t.facilities ?? []).filter((f) => f !== fac),
                          }))
                        }
                        className="ml-1 inline-flex min-h-11 min-w-11 items-center justify-center"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    ) : null}
                  </span>
                ))
              )}
            </div>
            {editMode ? (
              <div className="mt-3 space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {DEFAULT_FACILITIES.filter((f) => !current.facilities.includes(f)).map(
                    (preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => addFacility(preset)}
                        className="ordem-group-ghost-btn"
                      >
                        + {preset}
                      </button>
                    ),
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    value={newFacility}
                    onChange={(e) => setNewFacility(e.target.value)}
                    placeholder="Nova ala ou recurso da base…"
                    className="ordem-group-input flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => addFacility(newFacility)}
                    className="ordem-group-btn"
                  >
                    Adicionar
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <div>
            <h3 className="ordem-group-heading">Contatos, Dossiês & Notas</h3>
            {editMode ? (
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <textarea
                  rows={4}
                  value={draft.team.contactsAndLeads}
                  onChange={(e) =>
                    patchTeam((t) => ({ ...t, contactsAndLeads: e.target.value }))
                  }
                  placeholder="Contatos da Ordo, informantes, canais de apoio…"
                  className="ordem-group-input"
                />
                <textarea
                  rows={4}
                  value={draft.notes}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, notes: e.target.value }))
                  }
                  placeholder="Notas gerais da base e protocolos ativos…"
                  className="ordem-group-input"
                />
              </div>
            ) : (
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <p className="whitespace-pre-wrap text-sm opacity-90">
                  {current.contactsAndLeads || "Sem contatos registrados."}
                </p>
                <p className="whitespace-pre-wrap text-sm opacity-90">
                  {sheet.notes || "Sem notas da base."}
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="ordem-group-panel space-y-3 p-5">
          <h3 className="ordem-group-heading">Reservas da Equipe</h3>
          {current.resources.map((bar) => (
            <div key={bar.id} className="ordem-group-resource">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold">{bar.label}</span>
                <span className="font-mono-num">
                  {bar.current}/{bar.max}
                </span>
              </div>
              {canEdit ? (
                <div className="mt-2 flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Diminuir ${bar.label}`}
                    onClick={() => onAdjustResource(bar.id, -1)}
                    className="ordem-group-step-btn"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Aumentar ${bar.label}`}
                    onClick={() => onAdjustResource(bar.id, 1)}
                    className="ordem-group-step-btn"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : null}
            </div>
          ))}
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="ordem-group-panel space-y-3 p-5">
          <h3 className="ordem-group-heading">
            <Briefcase className="h-4 w-4" aria-hidden />
            Operações & Missões
          </h3>
          {current.operations.length === 0 ? (
            <p className="text-xs opacity-75">Nenhuma operação registrada.</p>
          ) : (
            <ul className="space-y-2">
              {current.operations.map((op) => (
                <li key={op.id} className="ordem-group-row">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{op.title}</p>
                    {editMode ? (
                      <select
                        value={op.status}
                        onChange={(e) =>
                          patchTeam((t) => ({
                            ...t,
                            operations: (t.operations ?? []).map((item) =>
                              item.id === op.id
                                ? {
                                    ...item,
                                    status: e.target.value as OrdemBaseOperation["status"],
                                  }
                                : item,
                            ),
                          }))
                        }
                        className="ordem-group-input mt-1"
                      >
                        <option value="ativa">Ativa</option>
                        <option value="concluida">Concluída</option>
                        <option value="arquivada">Arquivada</option>
                      </select>
                    ) : (
                      <span className="ordem-group-stamp font-mono-num">
                        {{ ativa: "Ativa", concluida: "Concluída", arquivada: "Arquivada" }[op.status]}
                      </span>
                    )}
                  </div>
                  {editMode ? (
                    <button
                      type="button"
                      aria-label={`Remover operação ${op.title}`}
                      onClick={() =>
                        patchTeam((t) => ({
                          ...t,
                          operations: (t.operations ?? []).filter((o) => o.id !== op.id),
                        }))
                      }
                      className="ordem-group-step-btn"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
          {editMode ? (
            <div className="flex gap-2">
              <input
                value={newOpTitle}
                onChange={(e) => setNewOpTitle(e.target.value)}
                placeholder="Nova operação…"
                className="ordem-group-input flex-1"
              />
              <button type="button" onClick={addOperation} className="ordem-group-btn">
                Registrar
              </button>
            </div>
          ) : null}
        </section>

        <section className="ordem-group-panel space-y-3 p-5">
          <h3 className="ordem-group-heading">Arsenal & Estoque da Base</h3>
          {current.inventory.length === 0 ? (
            <p className="text-xs opacity-75">Nenhum item no arsenal da base.</p>
          ) : (
            <ul className="space-y-2">
              {current.inventory.map((item) => (
                <li key={item.id} className="ordem-group-row">
                  <span className="min-w-0 flex-1 text-sm font-medium">
                    {item.name}
                  </span>
                  <span className="font-mono-num text-xs">×{item.quantity}</span>
                  {editMode ? (
                    <button
                      type="button"
                      aria-label={`Remover ${item.name}`}
                      onClick={() =>
                        patchTeam((t) => ({
                          ...t,
                          inventory: t.inventory.filter((i) => i.id !== item.id),
                        }))
                      }
                      className="ordem-group-step-btn"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
          {editMode ? (
            <div className="flex flex-wrap gap-2">
              <input
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="Equipamento / item…"
                className="ordem-group-input min-w-0 flex-1"
              />
              <input
                type="number"
                min={1}
                value={newItemQty}
                onChange={(e) => setNewItemQty(Number(e.target.value) || 1)}
                className="ordem-group-input w-20 font-mono-num"
              />
              <button type="button" onClick={addItem} className="ordem-group-btn">
                Adicionar
              </button>
            </div>
          ) : null}
        </section>
      </div>

      <GroupMembers
        characters={characters}
        campaignId={campaignId}
        system="ordem_paranormal"
      />
    </div>
  );
}
