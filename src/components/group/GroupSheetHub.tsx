"use client";

import {
  Check,
  Edit3,
  ExternalLink,
  Eye,
  Lock,
  MapPin,
  Save,
  Shield,
  Unlock,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { AssimilacaoGroupSheet } from "@/components/group/AssimilacaoGroupSheet";
import { TeamGroupSheet } from "@/components/group/TeamGroupSheet";
import { VampireGroupSheet } from "@/components/group/VampireGroupSheet";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignCharacters } from "@/lib/firebase/characters";
import {
  adjustAssimilacaoReserveType,
  adjustAssimilacaoStat,
  adjustGroupNumericField,
  adjustGroupProjectStep,
  adjustGroupResourceBar,
  saveGroupSheetSection,
  setGroupSheetAllowPlayerEdit,
  subscribeGroupSheet,
} from "@/lib/firebase/groupSheet";
import { subscribeCampaignLocations, subscribeCampaignNpcs } from "@/lib/firebase/wiki";
import { getSystemMeta } from "@/lib/systems/catalog";
import {
  createDefaultGroupSheet,
  type GroupSheetData,
  type RefugioReserveTypeKey,
  type RefugioStatKey,
} from "@/lib/systems/groupSheet";
import type { CampaignLocation, CharacterData, NpcComposite } from "@/lib/v5/types";

export function GroupSheetHub() {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const { pushToast } = useToast();

  const system = campaign.system ?? "vtm_v5";
  const sysMeta = getSystemMeta(system);

  const [sheet, setSheet] = useState<GroupSheetData>(() =>
    createDefaultGroupSheet(campaign.id, system)
  );
  const [draft, setDraft] = useState<GroupSheetData>(() =>
    createDefaultGroupSheet(campaign.id, system)
  );
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);

  useEffect(() => {
    setLoading(true);
    const unsubSheet = subscribeGroupSheet(
      campaign.id,
      system,
      (next) => {
        setSheet(next);
        setDraft((prev) => (editMode ? prev : next));
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar ficha coletiva",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
    const unsubChars = subscribeCampaignCharacters(campaign.id, setCharacters);
    const unsubLocs = subscribeCampaignLocations(campaign.id, isStoryteller, setLocations);
    const unsubNpcs =
      system === "assimilacao"
        ? subscribeCampaignNpcs(campaign.id, isStoryteller, setNpcs)
        : () => {};

    return () => {
      unsubSheet();
      unsubChars();
      unsubLocs();
      unsubNpcs();
    };
  }, [campaign.id, system, isStoryteller, editMode, pushToast]);

  const canEdit = isStoryteller || sheet.allowPlayerEdit;
  const activeSheet = editMode ? draft : sheet;

  const linkedLocation = useMemo(
    () => locations.find((loc) => loc.id === activeSheet.locationId) ?? null,
    [locations, activeSheet.locationId]
  );

  const handleToggleAllowPlayerEdit = async () => {
    if (!user || !isStoryteller) return;
    try {
      await setGroupSheetAllowPlayerEdit(
        campaign.id,
        user.uid,
        !sheet.allowPlayerEdit,
        system
      );
      pushToast({
        title: !sheet.allowPlayerEdit
          ? "Jogadores podem editar a ficha coletiva"
          : "Edição restrita ao Mestre",
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: "Erro ao alterar permissão",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleAdjustNumeric = async (
    fieldPath: string,
    delta: number,
    min: number,
    max: number
  ) => {
    if (!user || !canEdit) return;
    try {
      await adjustGroupNumericField(
        campaign.id,
        user.uid,
        fieldPath,
        delta,
        min,
        max,
        system
      );
    } catch (err) {
      pushToast({
        title: "Erro ao atualizar valor",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleProjectStep = async (projectId: string, delta: number) => {
    if (!user || !canEdit) return;
    try {
      await adjustGroupProjectStep(campaign.id, user.uid, projectId, delta, system);
    } catch (err) {
      pushToast({
        title: "Erro ao atualizar projeto",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleResourceStep = async (barId: string, delta: number) => {
    if (!user || !canEdit) return;
    try {
      await adjustGroupResourceBar(campaign.id, user.uid, barId, delta, system);
    } catch (err) {
      pushToast({
        title: "Erro ao atualizar recurso",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleAdjustAssimilacaoStat = async (
    statKey: RefugioStatKey,
    bound: "current" | "max",
    delta: number
  ) => {
    if (!user || !canEdit) return;
    try {
      await adjustAssimilacaoStat(campaign.id, user.uid, statKey, bound, delta, system);
    } catch (err) {
      pushToast({
        title: "Erro ao atualizar característica",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleAdjustAssimilacaoReserveType = async (
    resourceKey: RefugioReserveTypeKey,
    delta: number
  ) => {
    if (!user || !canEdit) return;
    try {
      await adjustAssimilacaoReserveType(campaign.id, user.uid, resourceKey, delta, system);
    } catch (err) {
      pushToast({
        title: "Erro ao atualizar reserva",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleSaveFields = async (fields: Record<string, unknown>) => {
    if (!user || !canEdit) return;
    setSaving(true);
    try {
      await saveGroupSheetSection(campaign.id, user.uid, fields, system);
      pushToast({ title: "Ficha coletiva salva", variant: "success" });
    } catch (err) {
      pushToast({
        title: "Erro ao salvar",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCommitEditMode = async () => {
    if (!user || !canEdit) return;
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        name: draft.name.trim() || sheet.name,
        subtitle: draft.subtitle,
        imageUrl: draft.imageUrl,
        locationId: draft.locationId,
        notes: draft.notes,
      };
      if (system === "vtm_v5" || system === "vtm_v20") {
        payload["vampire.coterieType"] = draft.vampire.coterieType;
        payload["vampire.coteriePointsTotal"] = draft.vampire.coteriePointsTotal;
        payload["vampire.backgrounds"] = draft.vampire.backgrounds;
        payload["vampire.meritsAndFlaws"] = draft.vampire.meritsAndFlaws;
        payload["vampire.boons"] = draft.vampire.boons;
      } else if (system === "assimilacao") {
        payload["assimilacao.creationPointsTotal"] = draft.assimilacao.creationPointsTotal;
        payload["assimilacao.stats"] = draft.assimilacao.stats;
        payload["assimilacao.population"] = draft.assimilacao.stats.population.current;
        payload["assimilacao.morale"] = draft.assimilacao.stats.morale.current;
        payload["assimilacao.reserveBreakdown"] = draft.assimilacao.reserveBreakdown;
        payload["assimilacao.buildings"] = draft.assimilacao.buildings;
        payload["assimilacao.projects"] = draft.assimilacao.projects;
        payload["assimilacao.residentNpcIds"] = draft.assimilacao.residentNpcIds;
        payload["assimilacao.threats"] = draft.assimilacao.threats;
        payload["assimilacao.stockpile"] = draft.assimilacao.stockpile;
      } else {
        payload["team.rankOrTier"] = draft.team.rankOrTier;
        payload["team.resources"] = draft.team.resources;
        payload["team.inventory"] = draft.team.inventory;
        payload["team.contactsAndLeads"] = draft.team.contactsAndLeads;
      }

      await saveGroupSheetSection(campaign.id, user.uid, payload, system);
      setEditMode(false);
      pushToast({ title: "Alterações salvas", variant: "success" });
    } catch (err) {
      pushToast({
        title: "Erro ao salvar ficha coletiva",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-6 sm:px-6">
        <div className="h-36 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]" />
        <div className="h-80 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/90 p-4 backdrop-blur-sm">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            {sysMeta.shortName} · Ficha Coletiva
          </p>
          <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            {activeSheet.name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {linkedLocation && (
            <>
              <Link
                href={`/c/${campaign.id}/map?location=${linkedLocation.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
              >
                <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" />
                Ver no Mapa
              </Link>
              {linkedLocation.linkedSubMapId && (
                <Link
                  href={`/c/${campaign.id}/map?submap=${linkedLocation.linkedSubMapId}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Planta Interna
                </Link>
              )}
            </>
          )}

          {isStoryteller && (
            <button
              type="button"
              onClick={handleToggleAllowPlayerEdit}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                sheet.allowPlayerEdit
                  ? "border-emerald-700/60 bg-emerald-950/30 text-emerald-300"
                  : "border-amber-700/60 bg-amber-950/30 text-amber-300"
              }`}
            >
              {sheet.allowPlayerEdit ? (
                <>
                  <Unlock className="h-3.5 w-3.5" />
                  Edição de jogadores: Liberada
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  Edição de jogadores: Bloqueada
                </>
              )}
            </button>
          )}

          {canEdit ? (
            editMode ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraft(sheet);
                    setEditMode(false);
                  }}
                  className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleCommitEditMode}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  {saving ? "Salvando..." : "Salvar textos & listas"}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setDraft(sheet);
                  setEditMode(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Modo Edição
              </button>
            )
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs text-[var(--text-muted)]">
              <Eye className="h-3.5 w-3.5" />
              Somente Leitura
            </span>
          )}
        </div>
      </div>

      {/* Location selector when in edit mode */}
      {editMode && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Local / Sede vinculada no Mapa
          </label>
          <select
            value={draft.locationId ?? ""}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                locationId: e.target.value || null,
              }))
            }
            className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)]"
          >
            <option value="">Nenhum local vinculado</option>
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}{loc.locationType ? ` (${loc.locationType})` : ""}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* System-specific Body */}
      {(system === "vtm_v5" || system === "vtm_v20") && (
        <VampireGroupSheet
          campaign={campaign}
          sheet={activeSheet}
          draft={draft}
          setDraft={setDraft}
          editMode={editMode}
          canEdit={canEdit}
          isStoryteller={isStoryteller}
          characters={characters}
          onAdjustNumeric={handleAdjustNumeric}
          onSaveFields={handleSaveFields}
        />
      )}

      {system === "assimilacao" && (
        <AssimilacaoGroupSheet
          sheet={activeSheet}
          draft={draft}
          setDraft={setDraft}
          editMode={editMode}
          canEdit={canEdit}
          npcs={npcs}
          onAdjustStat={handleAdjustAssimilacaoStat}
          onAdjustReserveType={handleAdjustAssimilacaoReserveType}
          onAdjustProject={handleProjectStep}
          onSaveFields={handleSaveFields}
        />
      )}

      {(system === "ordem_paranormal" || system === "generic") && (
        <TeamGroupSheet
          system={system}
          sheet={activeSheet}
          draft={draft}
          setDraft={setDraft}
          editMode={editMode}
          canEdit={canEdit}
          characters={characters}
          onAdjustResource={handleResourceStep}
        />
      )}

      {/* Quick status footer */}
      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <Shield className="h-3.5 w-3.5" />
          Ajustes numéricos (+/- e pontos) sincronizam automaticamente via transação atômica.
        </span>
        {!editMode && canEdit && (
          <span className="inline-flex items-center gap-1 text-emerald-400">
            <Check className="h-3.5 w-3.5" />
            Pronto para uso em cena
          </span>
        )}
      </div>

      {/* Storyteller Secret Notes */}
      {isStoryteller && (
        <SecretNotesPanel
          campaignId={campaign.id}
          entityType="group"
          entityId="main"
          entityTitle={sysMeta.groupSheetLabel}
        />
      )}
    </div>
  );
}
