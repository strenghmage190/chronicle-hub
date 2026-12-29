"use client";

import { Compass, Flame, Minus, Plus, Sparkles, Trash2 } from "lucide-react";
import { useState, type Dispatch, type SetStateAction } from "react";
import {
  normalizeEtmosGroupData,
  type EtmosSanctuaryCharm,
  type EtmosSanctuaryPortal,
  type GroupSheetData,
} from "@/lib/systems/groupSheet";
import { safeUuid } from "@/lib/utils";
import type { CharacterData } from "@/lib/v5/types";
import { GroupMembers } from "./GroupMembers";
import "./etmos-group.css";

interface EtmosGroupSheetProps {
  proezas?: boolean;
  sheet: GroupSheetData;
  draft: GroupSheetData;
  setDraft: Dispatch<SetStateAction<GroupSheetData>>;
  editMode: boolean;
  canEdit: boolean;
  characters: CharacterData[];
  onAdjustResource: (barId: string, delta: number) => void;
}

const WORLDS = ["Mundano", "Fronteira", "Fantástico"] as const;

export function EtmosGroupSheet({
  proezas,
  sheet,
  draft,
  setDraft,
  editMode,
  canEdit,
  characters,
  onAdjustResource,
}: EtmosGroupSheetProps) {
  const current = normalizeEtmosGroupData(editMode ? draft : sheet);
  const [portalName, setPortalName] = useState("");
  const [portalDest, setPortalDest] = useState("");
  const [portalCondition, setPortalCondition] = useState("");

  const [charmName, setCharmName] = useState("");
  const [charmEffect, setCharmEffect] = useState("");

  const [newItemName, setNewItemName] = useState("");
  const [newItemQty, setNewItemQty] = useState(1);

  const patchTeam = (
    updater: (prev: GroupSheetData["team"]) => GroupSheetData["team"],
  ) =>
    setDraft((prev) => ({
      ...prev,
      team: updater(prev.team),
    }));

  const addPortal = () => {
    const clean = portalName.trim();
    if (!clean) return;
    const portal: EtmosSanctuaryPortal = {
      id: safeUuid(),
      name: clean,
      destination: portalDest.trim() || "Travessia incerta",
      condition: portalCondition.trim(),
    };
    patchTeam((t) => ({
      ...t,
      portals: [...(t.portals ?? []), portal],
    }));
    setPortalName("");
    setPortalDest("");
    setPortalCondition("");
  };

  const addCharm = () => {
    const clean = charmName.trim();
    if (!clean) return;
    const charm: EtmosSanctuaryCharm = {
      id: safeUuid(),
      name: clean,
      effect: charmEffect.trim(),
      active: true,
    };
    patchTeam((t) => ({
      ...t,
      localCharms: [...(t.localCharms ?? []), charm],
    }));
    setCharmName("");
    setCharmEffect("");
  };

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

  return (
    <div className="etmos-group-root space-y-6">
      <header className="etmos-group-banner">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="etmos-group-stamp">
              SANTUÁRIO · {current.sanctuaryWorld}
            </span>
            <h2 className="etmos-group-title text-xl font-bold">
              {current.sanctuaryRank}
            </h2>
          </div>
          <span className="etmos-group-badge font-mono-num">
            <Flame className="h-4 w-4" aria-hidden />
            {characters.length} orador(es)
          </span>
        </div>
      </header>

      {editMode ? (
        <section className="etmos-group-panel grid gap-3 p-5 sm:grid-cols-3">
          <label className="space-y-1 text-xs font-semibold uppercase tracking-wider">
            <span>Nome do Santuário</span>
            <input
              value={draft.name}
              onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
              className="etmos-group-input"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold uppercase tracking-wider">
            <span>Escola / Grau do Santuário</span>
            <input
              value={draft.team.sanctuaryRank ?? draft.team.rankOrTier}
              onChange={(e) =>
                patchTeam((t) => ({ ...t, sanctuaryRank: e.target.value }))
              }
              className="etmos-group-input"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold uppercase tracking-wider">
            <span>Plano do Santuário</span>
            <select
              value={current.sanctuaryWorld}
              onChange={(e) =>
                patchTeam((t) => ({ ...t, sanctuaryWorld: e.target.value }))
              }
              className="etmos-group-input"
            >
              {WORLDS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
              {!WORLDS.includes(current.sanctuaryWorld as (typeof WORLDS)[number]) && (
                <option value={current.sanctuaryWorld}>{current.sanctuaryWorld}</option>
              )}
            </select>
          </label>
        </section>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="etmos-group-panel space-y-5 p-5 lg:col-span-2">
          <div>
            <h3 className="etmos-group-heading">
              <Compass className="h-4 w-4" aria-hidden />
              Portais &amp; Travessias
            </h3>
            <div className="mt-3 space-y-2">
              {current.portals.length === 0 ? (
                <p className="text-sm opacity-80">Nenhum portal riscado na parede.</p>
              ) : (
                current.portals.map((portal) => (
                  <div key={portal.id} className="etmos-group-row">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-sm">{portal.name}</strong>
                        <span className="etmos-group-tag">{portal.destination}</span>
                      </div>
                      {portal.condition ? (
                        <p className="mt-1 text-xs opacity-85">Condição: {portal.condition}</p>
                      ) : null}
                    </div>
                    {editMode ? (
                      <button
                        type="button"
                        aria-label={`Remover portal ${portal.name}`}
                        onClick={() =>
                          patchTeam((t) => ({
                            ...t,
                            portals: (t.portals ?? []).filter((p) => p.id !== portal.id),
                          }))
                        }
                        className="etmos-group-ghost-btn"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                ))
              )}
            </div>
            {editMode ? (
              <div className="mt-3 grid gap-2 sm:grid-cols-4">
                <input
                  aria-label="Nome do portal"
                  value={portalName}
                  onChange={(e) => setPortalName(e.target.value)}
                  placeholder="Nome do portal…"
                  className="etmos-group-input"
                />
                <input
                  aria-label="Destino do portal"
                  value={portalDest}
                  onChange={(e) => setPortalDest(e.target.value)}
                  placeholder="Destino…"
                  className="etmos-group-input"
                />
                <input
                  aria-label="Condição do portal"
                  value={portalCondition}
                  onChange={(e) => setPortalCondition(e.target.value)}
                  placeholder="Senha, senha-gesto ou custo…"
                  className="etmos-group-input"
                />
                <button type="button" onClick={addPortal} className="etmos-group-btn">
                  Abrir Portal
                </button>
              </div>
            ) : null}
          </div>

          <div>
            <h3 className="etmos-group-heading">
              <Sparkles className="h-4 w-4" aria-hidden />
              Encantamentos Locais
            </h3>
            <div className="mt-3 space-y-2">
              {current.localCharms.length === 0 ? (
                <p className="text-sm opacity-80">Nenhum encantamento firmado.</p>
              ) : (
                current.localCharms.map((charm) => (
                  <div key={charm.id} className="etmos-group-row">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-sm">{charm.name}</strong>
                        <span className="etmos-group-tag" data-active={charm.active}>
                          {charm.active ? "Aceso" : "Adormecido"}
                        </span>
                      </div>
                      {charm.effect ? (
                        <p className="mt-1 text-xs opacity-85">{charm.effect}</p>
                      ) : null}
                    </div>
                    {editMode ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={`${charm.active ? "Apagar" : "Acender"} ${charm.name}`}
                          onClick={() =>
                            patchTeam((t) => ({
                              ...t,
                              localCharms: (t.localCharms ?? []).map((item) =>
                                item.id === charm.id ? { ...item, active: !item.active } : item,
                              ),
                            }))
                          }
                          className="etmos-group-ghost-btn"
                        >
                          {charm.active ? "Apagar" : "Acender"}
                        </button>
                        <button
                          type="button"
                          aria-label={`Remover encantamento ${charm.name}`}
                          onClick={() =>
                            patchTeam((t) => ({
                              ...t,
                              localCharms: (t.localCharms ?? []).filter(
                                (item) => item.id !== charm.id,
                              ),
                            }))
                          }
                          className="etmos-group-ghost-btn"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ) : null}
                  </div>
                ))
              )}
            </div>
            {editMode ? (
              <div className="mt-3 grid gap-2 sm:grid-cols-4">
                <input
                  aria-label="Nome do encantamento local"
                  value={charmName}
                  onChange={(e) => setCharmName(e.target.value)}
                  placeholder="Nome do encantamento…"
                  className="etmos-group-input"
                />
                <input
                  aria-label="Efeito do encantamento local"
                  value={charmEffect}
                  onChange={(e) => setCharmEffect(e.target.value)}
                  placeholder="O que protege ou transforma…"
                  className="etmos-group-input sm:col-span-2"
                />
                <button type="button" onClick={addCharm} className="etmos-group-btn">
                  Firmar Encanto
                </button>
              </div>
            ) : null}
          </div>

          <div>
            <h3 className="etmos-group-heading">Contatos da Rua &amp; Crônica do Lugar</h3>
            {editMode ? (
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <textarea
                  aria-label="Contatos da rua e passagens"
                  rows={4}
                  value={draft.team.contactsAndLeads}
                  onChange={(e) =>
                    patchTeam((t) => ({ ...t, contactsAndLeads: e.target.value }))
                  }
                  placeholder="Aliados, vizinhos, passagens secretas…"
                  className="etmos-group-input"
                />
                <textarea
                  aria-label="Notas e acordos do Santuário"
                  rows={4}
                  value={draft.notes}
                  onChange={(e) => setDraft((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="Acordos e regras do Santuário…"
                  className="etmos-group-input"
                />
              </div>
            ) : (
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <p className="whitespace-pre-wrap text-sm opacity-90">
                  {current.contactsAndLeads || "Sem contatos registrados."}
                </p>
                <p className="whitespace-pre-wrap text-sm opacity-90">
                  {sheet.notes || "Sem notas registradas."}
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="etmos-group-panel space-y-4 p-5">
          {sheet.team.resources.length > 0 ? (
            <>
              <h3 className="etmos-group-heading">Reservas do Santuário</h3>
              {sheet.team.resources.map((bar) => (
                <div key={bar.id} className="etmos-group-row">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold">{bar.label}</span>
                      <span className="font-mono-num">
                        {bar.current}/{bar.max}
                      </span>
                    </div>
                  </div>
                  {canEdit ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={`Diminuir ${bar.label}`}
                        onClick={() => onAdjustResource(bar.id, -1)}
                        className="etmos-group-ghost-btn"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Aumentar ${bar.label}`}
                        onClick={() => onAdjustResource(bar.id, 1)}
                        className="etmos-group-ghost-btn"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : null}
                </div>
              ))}
            </>
          ) : null}

          <h3 className="etmos-group-heading">Acervo &amp; Provisões</h3>
          <div className="space-y-2">
            {current.inventory.length === 0 ? (
              <p className="text-xs opacity-75">Despensa vazia.</p>
            ) : (
              current.inventory.map((item) => (
                <div key={item.id} className="etmos-group-row">
                  <span className="text-sm">
                    {item.name} <small className="font-mono-num">×{item.quantity}</small>
                  </span>
                  {editMode ? (
                    <button
                      type="button"
                      aria-label={`Remover ${item.name}`}
                      onClick={() =>
                        patchTeam((t) => ({
                          ...t,
                          inventory: t.inventory.filter((x) => x.id !== item.id),
                        }))
                      }
                      className="etmos-group-ghost-btn"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              ))
            )}
            {editMode ? (
              <div className="flex flex-wrap gap-2">
                <input
                  aria-label="Nome da provisão ou talismã"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="Provisão / talismã…"
                  className="etmos-group-input min-w-0 flex-1"
                />
                <input
                  aria-label="Quantidade da provisão"
                  type="number"
                  min={1}
                  value={newItemQty}
                  onChange={(e) => setNewItemQty(Math.max(1, Number(e.target.value) || 1))}
                  className="etmos-group-input w-16"
                />
                <button
                  type="button"
                  aria-label="Adicionar item ao acervo"
                  onClick={addItem}
                  className="etmos-group-btn"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            ) : null}
          </div>
        </section>
      </div>

      <GroupMembers
        proezas={proezas}
        characters={characters}
        campaignId={sheet.campaignId}
        system="etmos"
      />
    </div>
  );
}
