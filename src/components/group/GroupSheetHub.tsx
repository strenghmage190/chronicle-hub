"use client";

import dynamic from "next/dynamic";

import {
  Edit3,
  ImagePlus,
  ExternalLink,
  Eye,
  Lock,
  MapPin,
  Save,
  Unlock,
} from "lucide-react";
import { attachTabHideFlush } from "@/lib/firebase/optimisticWrite";
import { applySheetFields } from "@/lib/systems/sheetPatch";
import { createPatchQueue } from "../character/characterSaveQueue";
import { editableFields, mergeGroupPatch, type GroupPatch } from "./groupAutosave";
import { useGroupCounters } from "./useGroupCounters";
import { GroupSheetPicker } from "./GroupSheetPicker";
import { GroupImageEditor } from "./GroupImageEditor";
import { GroupHero } from "./GroupHero";
import { GroupMembers } from "./GroupMembers";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignCharacters } from "@/lib/firebase/characterSubscriptions";
import {
  adjustAssimilacaoReserveType,
  adjustAssimilacaoStat,
  adjustRefugeBudget,
  purchaseRefugeBuilding,
  updateRefugeBuilding,
  adjustGroupNumericField,
  adjustGroupProjectStep,
  adjustGroupResourceBar,
  saveGroupSheetSection,
  setGroupSheetAllowPlayerEdit,
  subscribeGroupSheet,
} from "@/lib/firebase/groupSheet";
import { subscribeCampaignLocations, subscribeNpcDirectory } from "@/lib/firebase/wiki";
import { getSystemMeta, normalizeCampaignTheme } from "@/lib/systems/catalog";
import {
  applyNumericDelta,applyRefugioStatDelta,createDefaultGroupSheet,
  type GroupSheetData,
  type RefugioReserveTypeKey,
  type RefugioStatKey,
} from "@/lib/systems/groupSheet";
import type { CampaignLocation, CharacterData, NpcPublic } from "@/lib/v5/types";

const AssimilacaoGroupSheet = dynamic(() => import("@/components/group/AssimilacaoGroupSheet").then(m => m.AssimilacaoGroupSheet));
const BeyondersGroupSheet = dynamic(() => import("@/components/group/BeyondersGroupSheet").then(m => m.BeyondersGroupSheet));
const EtmosGroupSheet = dynamic(() => import("@/components/group/EtmosGroupSheet").then(m => m.EtmosGroupSheet));
const OrdemGroupSheet = dynamic(() => import("@/components/group/OrdemGroupSheet").then(m => m.OrdemGroupSheet));
const TeamGroupSheet = dynamic(() => import("@/components/group/TeamGroupSheet").then(m => m.TeamGroupSheet));
const VampireGroupSheet = dynamic(() => import("@/components/group/VampireGroupSheet").then(m => m.VampireGroupSheet));
const Expeditions = dynamic(() => import("@/components/session/Expeditions").then(m => m.Expeditions));
const SecretNotesPanel = dynamic(() => import("@/components/character/SecretNotesPanel").then(m => m.SecretNotesPanel));

export function GroupSheetHub() {
  const { campaign,member,isStoryteller } = useCampaign();
  return <CampaignGroup key={JSON.stringify([campaign.id,campaign.system,member.uid,isStoryteller])} />;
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

  const [remote, setSheet] = useState<GroupSheetData>(() =>
    createDefaultGroupSheet(campaign.id, system, sheetId)
  );
  const [draft, setDraft] = useState<GroupSheetData>(() =>
    createDefaultGroupSheet(campaign.id, system, sheetId)
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const baseline=useRef(remote);
  const queue=useMemo(()=>createPatchQueue(async (patch:GroupPatch)=>{
    if(!user)throw Error("Entre na campanha para editar.");
    try {
      await saveGroupSheetSection(campaign.id,user.uid,patch.fields,system,sheetId,patch.before);
    } catch (err) {
      pushToast({title:"Erro ao salvar ficha coletiva",description:formatFirebaseError(err),variant:"error"});
      throw err;
    }
  },mergeGroupPatch),[campaign.id,sheetId,system,user?.uid,pushToast]);
  useSyncExternalStore(queue.subscribe,queue.getVersion,queue.getVersion);
  const status=queue.getState();
  const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const {sheet,adjust,pending}=useGroupCounters(applySheetFields(remote,queue.getPatch().fields??{}) as unknown as GroupSheetData);
  useEffect(()=>{
    const flush=()=>{clearTimeout(timer.current);void queue.flush()};
    const detach=attachTabHideFlush(flush);
    return ()=>{detach();flush()};
  },[queue]);
  const [focusImage, setFocusImage] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);


  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [npcs, setNpcs] = useState<NpcPublic[]>([]);

  useEffect(() => {
    setLoading(true);
    setLoadError("");
    const unsubSheet = subscribeGroupSheet(
      campaign.id,
      system,
      (next) => {
        setSheet(next);
        if(!isStoryteller && !next.allowPlayerEdit){
          queue.discard();
          setEditMode(false);
          setDraft(next);
        }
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
        ? subscribeNpcDirectory(campaign.id, isStoryteller, setNpcs, error =>
          pushToast({ title: "Erro ao carregar NPCs", description: formatFirebaseError(error), variant: "error" }))
        : () => {};

    return () => {
      unsubSheet();
      unsubChars();
      unsubLocs();
      unsubNpcs();
    };
  }, [campaign.id, system, isStoryteller, queue, pushToast, sheetId, retry]);

  const canEdit = Boolean(user) && (isStoryteller || sheet.allowPlayerEdit);
  const activeSheet = editMode ? {
    ...draft,
    team:{...draft.team,resources:sheet.team.resources},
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
      const current = fieldPath === "vampire.havenDots" ? sheet.vampire.havenDots
        : sheet.vampire.domain[fieldPath.split(".").at(-1) as keyof typeof sheet.vampire.domain];
      await adjust(fieldPath,current,v=>applyNumericDelta(v,delta,min,max),
        ()=>adjustGroupNumericField(campaign.id,user.uid,fieldPath,delta,min,max,system,sheetId));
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
      await adjust("team.resources",sheet.team.resources,
        bars=>bars.map(bar=>bar.id===barId?{...bar,current:applyNumericDelta(bar.current,delta,0,bar.max)}:bar),
        ()=>adjustGroupResourceBar(campaign.id,user.uid,barId,delta,system,sheetId));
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
      await adjust("assimilacao.stats",sheet.assimilacao.stats,
        stats=>applyRefugioStatDelta(stats,statKey,bound,delta),
        ()=>adjustAssimilacaoStat(campaign.id,user.uid,statKey,bound,delta,system,sheetId));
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
      await adjust("assimilacao.reserveBreakdown."+resourceKey,sheet.assimilacao.reserveBreakdown[resourceKey],
        value=>applyNumericDelta(value,delta,0,999),
        ()=>adjustAssimilacaoReserveType(campaign.id,user.uid,resourceKey,delta,system,sheetId));
    } catch (err) {
      pushToast({
        title: "Erro ao atualizar reserva",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleSaveFields = async (fields:Record<string,unknown>)=>{
    if(!user || !canEdit)return;
    queue.add({fields,before:fields["vampire.boons"]?sheet.vampire.boons:undefined});
    void queue.flush();
  };
  useEffect(()=>{
    if (!editMode || !canEdit || imageUploading) return;
    const previous=baseline.current;
    const fields=editableFields(previous,draft,system,membersEdited.current);
    if(!Object.keys(fields).length)return;
    baseline.current=draft;
    queue.add({fields,before:fields["vampire.boons"]?previous.vampire.boons:undefined});
    clearTimeout(timer.current);
    timer.current=setTimeout(()=>void queue.flush(),400);
  },[draft,editMode,canEdit,imageUploading,system,queue]);
  function handleCommitEditMode(){
    clearTimeout(timer.current);
    void queue.flush();
    setEditMode(false);
  }

  function startEditing(image: boolean) {
    membersEdited.current = false;
    baseline.current=sheet;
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
      data-system={system}
      data-theme={system === "vtm_v20" ? normalizeCampaignTheme(campaign.theme, system)
        : system === "generic" || system === "etmos" || system === "beyonders" ? campaign.theme : sysMeta.defaultTheme}>
      <GroupSheetPicker campaignId={campaign.id} system={system} selected={sheet} onSelect={selectSheet}
        locked={editMode} canCreate={isStoryteller} />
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
                  Jogadores podem editar
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  Jogadores não podem editar
                </>
              )}
            </button>

          {canEdit && <span role="status">
            {status==="error"?<>
              <button onClick={()=>void queue.flush()}>Falha ao salvar · Tentar novamente</button>
              <button onClick={()=>{queue.discard();setEditMode(false);}}>Descartar pendências</button>
            </> :pending||status==="saving"?"Salvando…":editMode?"Salvamento automático":status==="saved"?"Salvo":null}
          </span>}
          {canEdit ? (
            editMode ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={imageUploading}
                  onClick={handleCommitEditMode}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-foreground)] hover:opacity-90 disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  Concluir
                </button>
              </div>
            ) : (
              <>
                <button type="button" onClick={() => startEditing(true)}
                  aria-label="Trocar imagem" title="Trocar imagem"
                  className="btn-ghost-glass grid size-11 place-items-center rounded-lg">
                  <ImagePlus className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => startEditing(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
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
        <GroupImageEditor value={draft.imageUrl} focus={focusImage} disabled={!canEdit}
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

      {system === "ordem_paranormal" && (
        <OrdemGroupSheet
          campaignId={campaign.id}
          editionRaw={campaign.ordemEdition}
          sheet={activeSheet}
          draft={draft}
          setDraft={setDraft}
          editMode={editMode}
          canEdit={canEdit}
          characters={members}
          onAdjustResource={handleResourceStep}
        />
      )}

      {system === "beyonders" && (
        <BeyondersGroupSheet
          sheet={activeSheet}
          draft={draft}
          setDraft={setDraft}
          editMode={editMode}
          canEdit={canEdit}
          characters={members}
          onAdjustResource={handleResourceStep}
        />
      )}

      {system === "etmos" && (
        <EtmosGroupSheet
          proezas={campaign.etmosProezas}
          sheet={activeSheet}
          draft={draft}
          setDraft={setDraft}
          editMode={editMode}
          canEdit={canEdit}
          characters={members}
          onAdjustResource={handleResourceStep}
        />
      )}

      {system === "generic" && (
        <TeamGroupSheet proezas={campaign.etmosProezas}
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
        <SecretNotesPanel
          campaignId={campaign.id}
          entityType="group"
          entityId={sheetId}
          entityTitle={sheet.name}
        />
      )}
    </div>
  );
}
