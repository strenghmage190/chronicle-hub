"use client";

import { BookOpen, Eye, Minus, Plus, ScrollText, ShieldAlert, Sparkles, Trash2 } from "lucide-react";
import { useState, type Dispatch, type SetStateAction } from "react";
import {
  BEYONDERS_TAROT_DECK,
  getPathwaySymbolSrc,
} from "@/lib/systems/beyondersAssets";
import {
  normalizeBeyondersGroupData,
  type BeyondersMeetingLog,
  type BeyondersSealedArtifact,
  type BeyondersTarotSeat,
  type GroupSheetData,
} from "@/lib/systems/groupSheet";
import { safeUuid } from "@/lib/utils";
import type { CharacterData } from "@/lib/v5/types";
import { GroupMembers } from "./GroupMembers";
import "./beyonders-group.css";

interface BeyondersGroupSheetProps {
  sheet: GroupSheetData;
  draft: GroupSheetData;
  setDraft: Dispatch<SetStateAction<GroupSheetData>>;
  editMode: boolean;
  canEdit: boolean;
  characters: CharacterData[];
  onAdjustResource: (barId: string, delta: number) => void;
}

const ARTIFACT_GRADES: ReadonlyArray<{ value: "0" | "1" | "2" | "3"; label: string }> = [
  { value: "3", label: "Grau 3" },
  { value: "2", label: "Grau 2" },
  { value: "1", label: "Grau 1" },
  { value: "0", label: "Grau 0" },
];

const ARTIFACT_STATUS: ReadonlyArray<{ value: "selado" | "em_uso" | "perdido"; label: string }> = [
  { value: "selado", label: "Selado" },
  { value: "em_uso", label: "Em uso" },
  { value: "perdido", label: "Perdido" },
];

export function BeyondersGroupSheet({
  sheet,
  draft,
  setDraft,
  editMode,
  canEdit,
  characters,
  onAdjustResource,
}: BeyondersGroupSheetProps) {
  const current = normalizeBeyondersGroupData(editMode ? draft : sheet);
  const [seatCodename, setSeatCodename] = useState("");
  const [seatArcana, setSeatArcana] = useState(BEYONDERS_TAROT_DECK[0]?.id ?? "");
  const [seatPathway, setSeatPathway] = useState("");
  const [seatSequence, setSeatSequence] = useState("9");

  const [artifactName, setArtifactName] = useState("");
  const [artifactGrade, setArtifactGrade] = useState<"0" | "1" | "2" | "3">("3");
  const [artifactDownside, setArtifactDownside] = useState("");

  const [logDate, setLogDate] = useState("");
  const [logSummary, setLogSummary] = useState("");

  const [newItemName, setNewItemName] = useState("");
  const [newItemQty, setNewItemQty] = useState(1);

  const patchTeam = (
    updater: (prev: GroupSheetData["team"]) => GroupSheetData["team"],
  ) =>
    setDraft((prev) => ({
      ...prev,
      team: updater(prev.team),
    }));

  const addSeat = () => {
    const clean = seatCodename.trim();
    if (!clean) return;
    const seat: BeyondersTarotSeat = {
      id: safeUuid(),
      codename: clean,
      arcanaId: seatArcana,
      pathway: seatPathway.trim(),
      sequence: seatSequence.trim() || "9",
      notes: "",
    };
    patchTeam((t) => ({
      ...t,
      tarotSeats: [...(t.tarotSeats ?? []), seat],
    }));
    setSeatCodename("");
    setSeatPathway("");
  };

  const addArtifact = () => {
    const clean = artifactName.trim();
    if (!clean) return;
    const art: BeyondersSealedArtifact = {
      id: safeUuid(),
      name: clean,
      grade: artifactGrade,
      downside: artifactDownside.trim(),
      status: "selado",
    };
    patchTeam((t) => ({
      ...t,
      sealedArtifacts: [...(t.sealedArtifacts ?? []), art],
    }));
    setArtifactName("");
    setArtifactDownside("");
  };

  const addMeetingLog = () => {
    const clean = logSummary.trim();
    if (!clean) return;
    const log: BeyondersMeetingLog = {
      id: safeUuid(),
      date: logDate.trim() || "Acima da Névoa",
      summary: clean,
    };
    patchTeam((t) => ({
      ...t,
      meetingLogs: [log, ...(t.meetingLogs ?? [])],
    }));
    setLogDate("");
    setLogSummary("");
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
    <div className="beyonders-group-root space-y-6">
      <header className="beyonders-group-banner">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <span className="beyonders-group-seal">
              CLUBE DE TARÔ · {current.rankOrTier}
            </span>
            <h2 className="beyonders-group-title break-words text-lg font-bold">
              {current.headquarters || "Sede Acima da Névoa Cinzenta"}
            </h2>
          </div>
          <span className="beyonders-group-badge font-mono-num">
            <Eye className="h-4 w-4" aria-hidden />
            {current.tarotSeats.length} assento(s) · {characters.length} investigador(es)
          </span>
        </div>
      </header>

      {editMode ? (
        <section className="beyonders-group-panel grid gap-3 p-5 sm:grid-cols-3">
          <label className="space-y-1 text-xs font-semibold uppercase tracking-wider">
            <span>Nome da Organização</span>
            <input
              value={draft.name}
              onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
              className="beyonders-group-input"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold uppercase tracking-wider">
            <span>Classificação / Ordem</span>
            <input
              value={draft.team.rankOrTier}
              onChange={(e) =>
                patchTeam((t) => ({ ...t, rankOrTier: e.target.value }))
              }
              className="beyonders-group-input"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold uppercase tracking-wider">
            <span>Sede / Domínio da Névoa</span>
            <input
              value={draft.team.headquarters ?? ""}
              onChange={(e) =>
                patchTeam((t) => ({ ...t, headquarters: e.target.value }))
              }
              placeholder="Ex.: Palácio Antigo, Backlund…"
              className="beyonders-group-input"
            />
          </label>
        </section>
      ) : null}

      <section className="beyonders-group-panel space-y-4 p-5">
        <h3 className="beyonders-group-heading">
          <Sparkles className="h-4 w-4" aria-hidden />
          Assentos do Clube de Tarô
        </h3>
        {current.tarotSeats.length === 0 ? (
          <p className="text-sm opacity-80">Nenhum assento invocado ao redor da mesa.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {current.tarotSeats.map((seat) => {
              const arcana = BEYONDERS_TAROT_DECK.find((c) => c.id === seat.arcanaId);
              const symbolSrc = getPathwaySymbolSrc(seat.pathway);
              return (
                <article key={seat.id} className="beyonders-seat-card">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      {symbolSrc ? (
                        <img
                          src={symbolSrc}
                          alt=""
                          className="h-9 w-9 shrink-0 rounded-full border border-[rgba(200,155,60,0.45)] bg-[#070910] p-1 object-contain"
                        />
                      ) : null}
                      <div className="min-w-0">
                        <h4 className="beyonders-group-title break-words text-sm font-bold">
                          {seat.codename}
                        </h4>
                        <p className="text-xs opacity-80">
                          {arcana?.name ?? "Arcano"} · {seat.pathway || "Caminho oculto"} (Seq. {seat.sequence})
                        </p>
                      </div>
                    </div>
                    {editMode ? (
                      <button
                        type="button"
                        aria-label={`Remover ${seat.codename}`}
                        onClick={() =>
                          patchTeam((t) => ({
                            ...t,
                            tarotSeats: (t.tarotSeats ?? []).filter((s) => s.id !== seat.id),
                          }))
                        }
                        className="beyonders-group-ghost-btn"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                  {editMode ? (
                    <input
                      aria-label={`Notas de ${seat.codename}`}
                      value={seat.notes}
                      onChange={(e) =>
                        patchTeam((t) => ({
                          ...t,
                          tarotSeats: (t.tarotSeats ?? []).map((s) =>
                            s.id === seat.id ? { ...s, notes: e.target.value } : s,
                          ),
                        }))
                      }
                      placeholder="Votos, dívidas ou encargos do assento…"
                      className="beyonders-group-input mt-2"
                    />
                  ) : seat.notes ? (
                    <p className="mt-2 text-xs opacity-85">{seat.notes}</p>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
        {editMode ? (
          <div className="grid gap-2 sm:grid-cols-5">
            <input
              aria-label="Codinome do assento"
              value={seatCodename}
              onChange={(e) => setSeatCodename(e.target.value)}
              placeholder="Codinome (ex.: Justiça)"
              className="beyonders-group-input"
            />
            <select
              aria-label="Arcano Maior do Tarô"
              value={seatArcana}
              onChange={(e) => setSeatArcana(e.target.value)}
              className="beyonders-group-input"
            >
              {BEYONDERS_TAROT_DECK.slice(0, 22).map((card) => (
                <option key={card.id} value={card.id}>
                  {card.name}
                </option>
              ))}
            </select>
            <input
              aria-label="Caminho do assento"
              value={seatPathway}
              onChange={(e) => setSeatPathway(e.target.value)}
              placeholder="Caminho (ex.: Visionário)"
              className="beyonders-group-input"
            />
            <input
              aria-label="Sequência do assento"
              value={seatSequence}
              onChange={(e) => setSeatSequence(e.target.value)}
              placeholder="Seq."
              className="beyonders-group-input"
            />
            <button type="button" onClick={addSeat} className="beyonders-group-btn">
              Consagrar Assento
            </button>
          </div>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="beyonders-group-panel space-y-4 p-5 lg:col-span-2">
          <div>
            <h3 className="beyonders-group-heading">
              <ShieldAlert className="h-4 w-4" aria-hidden />
              Artefatos Selados Coletivos
            </h3>
            <div className="mt-3 space-y-2">
              {current.sealedArtifacts.length === 0 ? (
                <p className="text-sm opacity-75">Nenhum artefato selado na câmara.</p>
              ) : (
                current.sealedArtifacts.map((art) => (
                  <div key={art.id} className="beyonders-group-row">
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-sm">{art.name}</strong>
                        <span className="beyonders-grade-tag font-mono-num">
                          Grau {art.grade}
                        </span>
                        <span className="beyonders-status-tag" data-status={art.status}>
                          {ARTIFACT_STATUS.find((s) => s.value === art.status)?.label ?? art.status}
                        </span>
                      </div>
                      {art.downside ? (
                        <p className="text-xs opacity-80">Efeito colateral: {art.downside}</p>
                      ) : null}
                    </div>
                    {editMode ? (
                      <div className="flex items-center gap-1.5">
                        <select
                          aria-label={`Status de ${art.name}`}
                          value={art.status}
                          onChange={(e) =>
                            patchTeam((t) => ({
                              ...t,
                              sealedArtifacts: (t.sealedArtifacts ?? []).map((item) =>
                                item.id === art.id
                                  ? { ...item, status: e.target.value as typeof art.status }
                                  : item,
                              ),
                            }))
                          }
                          className="beyonders-group-input w-auto"
                        >
                          {ARTIFACT_STATUS.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          aria-label={`Remover ${art.name}`}
                          onClick={() =>
                            patchTeam((t) => ({
                              ...t,
                              sealedArtifacts: (t.sealedArtifacts ?? []).filter(
                                (item) => item.id !== art.id,
                              ),
                            }))
                          }
                          className="beyonders-group-ghost-btn"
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
                  aria-label="Nome do artefato selado"
                  value={artifactName}
                  onChange={(e) => setArtifactName(e.target.value)}
                  placeholder="Nome do Artefato…"
                  className="beyonders-group-input"
                />
                <select
                  aria-label="Grau do artefato"
                  value={artifactGrade}
                  onChange={(e) =>
                    setArtifactGrade(e.target.value as "0" | "1" | "2" | "3")
                  }
                  className="beyonders-group-input"
                >
                  {ARTIFACT_GRADES.map((g) => (
                    <option key={g.value} value={g.value}>
                      {g.label}
                    </option>
                  ))}
                </select>
                <input
                  aria-label="Efeito colateral do artefato"
                  value={artifactDownside}
                  onChange={(e) => setArtifactDownside(e.target.value)}
                  placeholder="Maldição / efeito colateral…"
                  className="beyonders-group-input"
                />
                <button type="button" onClick={addArtifact} className="beyonders-group-btn">
                  Selar Artefato
                </button>
              </div>
            ) : null}
          </div>

          <div>
            <h3 className="beyonders-group-heading">
              <ScrollText className="h-4 w-4" aria-hidden />
              Atas de Reunião &amp; Decisões
            </h3>
            {editMode ? (
              <div className="mt-2 grid gap-2 sm:grid-cols-4">
                <input
                  aria-label="Data da ata de reunião"
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  placeholder="Data (ex.: 1349-10-04)"
                  className="beyonders-group-input"
                />
                <input
                  aria-label="Resumo da ata de reunião"
                  value={logSummary}
                  onChange={(e) => setLogSummary(e.target.value)}
                  placeholder="Acordo, troca de fórmula ou missão…"
                  className="beyonders-group-input sm:col-span-2"
                />
                <button type="button" onClick={addMeetingLog} className="beyonders-group-btn">
                  Registrar Ata
                </button>
              </div>
            ) : null}
            <div className="mt-3 space-y-2">
              {current.meetingLogs.length === 0 ? (
                <p className="text-sm opacity-75">Nenhuma ata registrada.</p>
              ) : (
                current.meetingLogs.map((log) => (
                  <div key={log.id} className="beyonders-group-row">
                    <div className="min-w-0 flex-1">
                      <span className="beyonders-grade-tag font-mono-num">{log.date}</span>
                      <p className="mt-1 text-sm">{log.summary}</p>
                    </div>
                    {editMode ? (
                      <button
                        type="button"
                        aria-label="Remover ata"
                        onClick={() =>
                          patchTeam((t) => ({
                            ...t,
                            meetingLogs: (t.meetingLogs ?? []).filter(
                              (item) => item.id !== log.id,
                            ),
                          }))
                        }
                        className="beyonders-group-ghost-btn"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <h3 className="beyonders-group-heading">
              <BookOpen className="h-4 w-4" aria-hidden />
              Contatos, Cifras &amp; Notas
            </h3>
            {editMode ? (
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <textarea
                  aria-label="Contatos, cifras e pistas"
                  rows={4}
                  value={draft.team.contactsAndLeads}
                  onChange={(e) =>
                    patchTeam((t) => ({ ...t, contactsAndLeads: e.target.value }))
                  }
                  placeholder="Informantes, Igrejas, Facções e pistas abertas…"
                  className="beyonders-group-input"
                />
                <textarea
                  aria-label="Notas gerais da organização"
                  rows={4}
                  value={draft.notes}
                  onChange={(e) => setDraft((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="Protocolos e notas gerais da organização…"
                  className="beyonders-group-input"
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

        <section className="beyonders-group-panel space-y-4 p-5">
          <h3 className="beyonders-group-heading">Reservas &amp; Fundos</h3>
          {sheet.team.resources.map((bar) => (
            <div key={bar.id} className="beyonders-group-row">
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
                    className="beyonders-group-ghost-btn"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Aumentar ${bar.label}`}
                    onClick={() => onAdjustResource(bar.id, 1)}
                    className="beyonders-group-ghost-btn"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : null}
            </div>
          ))}

          <h3 className="beyonders-group-heading pt-2">Cofre &amp; Materiais</h3>
          <div className="space-y-2">
            {current.inventory.length === 0 ? (
              <p className="text-xs opacity-75">Cofre vazio.</p>
            ) : (
              current.inventory.map((item) => (
                <div key={item.id} className="beyonders-group-row">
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
                      className="beyonders-group-ghost-btn"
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
                  aria-label="Nome do item ou ingrediente"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="Ingrediente / item…"
                  className="beyonders-group-input min-w-0 flex-1"
                />
                <input
                  aria-label="Quantidade do item"
                  type="number"
                  min={1}
                  value={newItemQty}
                  onChange={(e) => setNewItemQty(Math.max(1, Number(e.target.value) || 1))}
                  className="beyonders-group-input w-16"
                />
                <button
                  type="button"
                  aria-label="Adicionar item ao cofre"
                  onClick={addItem}
                  className="beyonders-group-btn"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            ) : null}
          </div>
        </section>
      </div>

      <GroupMembers
        characters={characters}
        campaignId={sheet.campaignId}
        system="beyonders"
      />
    </div>
  );
}
