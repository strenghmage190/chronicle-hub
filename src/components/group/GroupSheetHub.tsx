"use client";

import {
  Edit3,
  ExternalLink,
  Eye,
  Lock,
  MapPin,
  Save,
  Unlock,
} from "lucide-react";
import { GroupSheetPicker } from "./GroupSheetPicker";
import { GroupImageEditor } from "./GroupImageEditor";
import { GroupHero } from "./GroupHero";
import { GroupMembers } from "./GroupMembers";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { AssimilacaoGroupSheet } from "@/components/group/AssimilacaoGroupSheet";
import { TeamGroupSheet } from "@/components/group/TeamGroupSheet";
import { VampireGroupSheet } from "@/components/group/VampireGroupSheet";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { Expeditions } from "@/components/session/Expeditions";
import { subscribeCampaignCharacters } from "@/lib/firebase/characters";
import {
  adjustAssimilacaoReserveType,
  adjustAssimilacaoStat,
  adjustRefugeBudget,
  purchaseRefugeBuilding,
  moveRefugeBuildingHex,
  updateRefugeBuilding,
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
  const { campaign } = useCampaign();
  return <CampaignGroup key={campaign.id} />;
}

function CampaignGroup() {
  const [sheetId, setSheetId] = useState("main");
  return <GroupSheetView key={sheetId} sheetId={sheetId} selectSheet={setSheetId} />;
}

function GroupSheetView({ sheetId, selectSheet }: { sheetId: string; selectSheet: (id: string) => void }) {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const { pushToast } = useToast();

  const system = campaign.system ?? "vtm_v5";
  const sysMeta = getSystemMeta(system);

  const [sheet, setSheet] = useState<GroupSheetData>(() =>
    createDefaultGroupSheet(campaign.id, system, sheetId)
  );
  const [draft, setDraft] = useState<GroupSheetData>(() =>
    createDefaultGroupSheet(campaign.id, system, sheetId)
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const initialBoons = useRef(sheet.vampire.boons);
  const initialDomain = useRef(sheet.vampire.domain);
  const [focusImage, setFocusImage] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);

  useEffect(() => {
    setLoading(true);
    setLoadError("");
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
        setLoadError(formatFirebaseError(err));
        pushToast({
          title: "Erro ao carregar ficha coletiva",
          description: formatFirebaseError(err),
          variant: "error",
        });
      },
      sheetId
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
  }, [campaign.id, system, isStoryteller, editMode, pushToast, sheetId, retry]);

  const canEdit = Boolean(user) && (isStoryteller || sheet.allowPlayerEdit);
  const activeSheet = editMode ? {
    ...draft,
    vampire: { ...draft.vampire, havenDots: sheet.vampire.havenDots },
    assimilacao: {
      ...draft.assimilacao,
      projects: sheet.assimilacao.projects, buildings: sheet.assimilacao.buildings, creationPointsTotal: sheet.assimilacao.creationPointsTotal,
      stats: sheet.assimilacao.stats,
      reserveBreakdown: sheet.assimilacao.reserveBreakdown,
    },
  } : sheet;

  const members = characters.filter((character) => activeSheet.memberIds?.includes(character.id) ?? true);
  const membersEdited = useRef(false);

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
        system,
        sheetId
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
        system,
        sheetId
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
      const completed = await adjustGroupProjectStep(campaign.id, user.uid, projectId, delta, system, sheetId);
      if (completed) pushToast({title: "Obra concluída", description: "A estrutura já está disponível no Refúgio.", variant: "success"});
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
      await adjustGroupResourceBar(campaign.id, user.uid, barId, delta, system, sheetId);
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
      await adjustAssimilacaoStat(campaign.id, user.uid, statKey, bound, delta, system, sheetId);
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
      await adjustAssimilacaoReserveType(campaign.id, user.uid, resourceKey, delta, system, sheetId);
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
      await saveGroupSheetSection(campaign.id, user.uid, fields, system, sheetId, sheet.vampire.boons);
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
      if (membersEdited.current) payload.memberIds = draft.memberIds;
      if (system === "vtm_v5" || system === "vtm_v20") {
        for (const key of ["chasse", "lien", "portillon"] as const) {
          if (draft.vampire.domain[key] !== initialDomain.current[key]) {
            payload[`vampire.domain.${key}`] = draft.vampire.domain[key];
          }
        }
        payload["vampire.coterieType"] = draft.vampire.coterieType;
        payload["vampire.coteriePointsTotal"] = draft.vampire.coteriePointsTotal;
        payload["vampire.backgrounds"] = draft.vampire.backgrounds;
        payload["vampire.meritsAndFlaws"] = draft.vampire.meritsAndFlaws;
        if(JSON.stringify(initialBoons.current)!==JSON.stringify(draft.vampire.boons)) payload["vampire.boons"] = draft.vampire.boons;
      } else if (system === "assimilacao") {
        payload["assimilacao.residentNpcIds"] = draft.assimilacao.residentNpcIds;
        payload["assimilacao.threats"] = draft.assimilacao.threats;
        payload["assimilacao.stockpile"] = draft.assimilacao.stockpile;
      } else {
        payload["team.rankOrTier"] = draft.team.rankOrTier;
        payload["team.resources"] = draft.team.resources;
        payload["team.inventory"] = draft.team.inventory;
        payload["team.contactsAndLeads"] = draft.team.contactsAndLeads;
      }

      await saveGroupSheetSection(campaign.id, user.uid, payload, system, sheetId, initialBoons.current);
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

  function startEditing(image: boolean) {
    membersEdited.current = false;
    initialDomain.current = sheet.vampire.domain; initialBoons.current = sheet.vampire.boons;
    setFocusImage(image);
    setImageUploading(false);
    setDraft(sheet);
    setEditMode(true);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-6 sm:px-6">
        <div className="h-36 animate-pulse rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]" />
        <div className="h-80 animate-pulse rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div role="alert" className="mx-auto max-w-6xl space-y-2 p-6">
        <p>Falha ao carregar a ficha coletiva. {loadError}</p>
        <button type="button" onClick={() => setRetry((attempt) => attempt + 1)}>Tentar novamente</button>
      </div>
    );
  }

  return (
    <div className="group-sheet mx-auto max-w-6xl space-y-6 px-4 pt-6 pb-24 sm:px-6"
      data-theme={system === "assimilacao" ? "assimilacao-overgrown" : system === "ordem_paranormal" ? "terminal-ecdise" : system === "generic" ? campaign.theme : "crimson-gothic"}>
      <GroupSheetPicker campaignId={campaign.id} system={system} selected={sheet} onSelect={selectSheet}
        locked={editMode || saving} canCreate={isStoryteller} />
      <GroupHero campaign={campaign} sheet={activeSheet} label={sysMeta.groupSheetLabel}>
          {linkedLocation && (
            <>
              <Link
                href={`/c/${campaign.id}/map?location=${linkedLocation.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
              >
                <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" />
                Ver no Mapa
              </Link>
              {linkedLocation.linkedSubMapId && (
                <Link
                  href={`/c/${campaign.id}/map?submap=${linkedLocation.linkedSubMapId}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Planta Interna
                </Link>
              )}
            </>
          )}

          <button data-player-edit={sheet.allowPlayerEdit} disabled={!isStoryteller}
              type="button"
              onClick={handleToggleAllowPlayerEdit}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                sheet.allowPlayerEdit
                  ? "border-[var(--accent)] text-[var(--text-primary)]"
                  : "border-[var(--border)] text-[var(--text-secondary)]"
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

          {canEdit ? (
            editMode ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={saving || imageUploading}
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
                  disabled={saving || imageUploading}
                  onClick={handleCommitEditMode}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-foreground)] hover:opacity-90 disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  {saving ? "Salvando..." : "Salvar"}
                </button>
              </div>
            ) : (
              <>
                <button type="button" onClick={() => startEditing(true)}
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium">
                  Trocar imagem
                </button>
                <button
                  type="button"
                  onClick={() => startEditing(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  <span className="border-r border-current/30 pr-2">Leitura</span>
                  <Edit3 className="h-3.5 w-3.5" />
                  Editar
                </button>
              </>
            )
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs text-[var(--text-muted)]">
              <Eye className="h-3.5 w-3.5" />
              Somente Leitura
            </span>
          )}
      </GroupHero>

      {editMode && (
        <GroupImageEditor value={draft.imageUrl} focus={focusImage} disabled={saving}
          onUploadingChange={setImageUploading}
          onChange={(imageUrl) => setDraft((prev) => ({ ...prev, imageUrl }))} />
      )}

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
            className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-3 py-2 text-sm text-[var(--text-primary)]"
          >
            <option value="">Nenhum local vinculado</option>
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}{loc.locationType ? ` (${loc.locationType})` : ""}
              </option>
            ))}
          </select>
          <fieldset className="mt-4">
            <legend className="text-sm font-semibold">Membros desta ficha</legend>
            {characters.length === 0 && <p className="text-sm text-[var(--text-muted)]">Nenhum personagem na campanha.</p>}
            <div className="mt-2 flex flex-wrap gap-3">
              {characters.map((character) => (
                <label key={character.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={draft.memberIds?.includes(character.id) ?? true}
                    onChange={(event) => {
                      const checked = event.target.checked;
                      membersEdited.current = true;
                      setDraft((previous) => {
                        const ids = previous.memberIds ?? characters.map(({ id }) => id);
                        return { ...previous, memberIds: checked ? [...ids, character.id] : ids.filter((id) => id !== character.id) };
                      });
                    }} />
                  {character.name}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {/* System-specific Body */}
      {(system === "vtm_v5" || system === "vtm_v20") && (
        <VampireGroupSheet npcs={npcs}
          campaign={campaign}
          sheet={activeSheet}
          draft={draft}
          setDraft={setDraft}
          editMode={editMode}
          canEdit={canEdit}
          isStoryteller={isStoryteller}
          characters={members}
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
          isStoryteller={isStoryteller}
          onBudget={async (delta) => {
            if (!user || !isStoryteller) return;
            try {
              await adjustRefugeBudget(campaign.id, user.uid, delta, sheetId);
            } catch (error) {
              pushToast({ title: "Erro ao atualizar orçamento", description: formatFirebaseError(error), variant: "error" });
            }
          }}
          onEditBuilding={async (id, action) => {
            if (!user || !canEdit) return;
            try {
              await updateRefugeBuilding(campaign.id, user.uid, sheetId, id, action);
            } catch (error) {
              pushToast({title: "Falha ao atualizar construção", description: formatFirebaseError(error), variant: "error"});
            }
          }}
          onMoveBuildingHex={async (buildingId, q, r) => {
            if (!user || !canEdit) return;
            try {
              await moveRefugeBuildingHex(campaign.id, user.uid, sheetId, buildingId, q, r);
              pushToast({ title: "Posição no Refúgio atualizada", variant: "success" });
            } catch (error) {
              pushToast({
                title: "Falha ao mover construção",
                description: formatFirebaseError(error),
                variant: "error",
              });
            }
          }}
          buy={async (plan, payment, completed, steps) => {
            if (!user || !canEdit || ((payment === "grant" || completed) && !isStoryteller)) return false;
            try {
              await purchaseRefugeBuilding(campaign.id, user.uid, sheetId, plan, payment, completed, steps);
              pushToast({title: completed ? "Construção instalada" : "Obra iniciada", description: plan.name, variant: "success"});
              return true;
            } catch (error) {
              pushToast({title: "Falha ao iniciar construção", description: formatFirebaseError(error), variant: "error"});
              return false;
            }
          }}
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
          characters={members}
          onAdjustResource={handleResourceStep}
        />
      )}

      {system === "assimilacao" && <Expeditions key={sheetId} sheet={activeSheet} characters={members} canEdit={canEdit} />}
      {system === "assimilacao" && <GroupMembers characters={members} campaignId={campaign.id} system={system} />}

      {/* Storyteller Secret Notes */}
      {isStoryteller && (
        <div className={system === "assimilacao" ? "refuge-secrets" : undefined}><SecretNotesPanel
          campaignId={campaign.id}
          entityType="group"
          entityId={sheetId}
          entityTitle={sheet.name}
        /></div>
      )}
    </div>
  );
}
