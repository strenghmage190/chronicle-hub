"use client";

import {
  Building2,
  Eye,
  EyeOff,
  Handshake,
  MapPin,
  Plus,
  Search,
  Swords,
  User,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { FogSeal } from "@/components/rpg";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { PageHeroHeader } from "@/components/ui/PageHeroHeader";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionText } from "@/components/wiki/MentionText";
import { BacklinksPanel, type BacklinkItem } from "@/components/wiki/studio/BacklinksPanel";
import { EntityCoverHeader } from "@/components/wiki/studio/EntityCoverHeader";
import { EntityGallery } from "@/components/wiki/studio/EntityGallery";
import { EntityLinkPicker } from "@/components/wiki/studio/EntityLinkPicker";
import { RichWikiEditor } from "@/components/wiki/studio/RichWikiEditor";
import { WorldSplitWorkspace } from "@/components/wiki/studio/WorldSplitWorkspace";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { runOptimisticWrite } from "@/lib/firebase/optimisticWrite";
import { publishSpotlight } from "@/lib/firebase/live";
import {
  createFaction,
  createLocation,
  createNpc,
  deleteFaction,
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
  updateFaction,
} from "@/lib/firebase/wiki";
import { getSystemWikiLabels } from "@/lib/systems/catalog";
import type {
  CampaignFaction,
  CampaignLocation,
  EntityGalleryImage,
  NpcComposite,
} from "@/lib/v5/types";
import { buildCampaignMentionTargets } from "@/lib/wiki/mentions";

interface FactionDraft {
  name: string;
  motto: string;
  crestUrl: string | null;
  coverUrl: string | null;
  leaderNpcId: string | null;
  leaderName: string;
  headquartersLocationId: string | null;
  territoryLocationIds: string[];
  territories: string;
  alliedFactionIds: string[];
  rivalFactionIds: string[];
  philosophy: string;
  tagsText: string;
  gallery: EntityGalleryImage[];
  isVisible: boolean;
}

function emptyDraft(): FactionDraft {
  return {
    name: "",
    motto: "",
    crestUrl: null,
    coverUrl: null,
    leaderNpcId: null,
    leaderName: "",
    headquartersLocationId: null,
    territoryLocationIds: [],
    territories: "",
    alliedFactionIds: [],
    rivalFactionIds: [],
    philosophy: "",
    tagsText: "",
    gallery: [],
    isVisible: true,
  };
}

function draftFromFaction(f: CampaignFaction): FactionDraft {
  return {
    name: f.name,
    motto: f.motto ?? "",
    crestUrl: f.crestUrl,
    coverUrl: f.coverUrl ?? null,
    leaderNpcId: f.leaderNpcId ?? null,
    leaderName: f.leaderName,
    headquartersLocationId: f.headquartersLocationId ?? null,
    territoryLocationIds: f.territoryLocationIds ?? [],
    territories: f.territories,
    alliedFactionIds: f.alliedFactionIds ?? [],
    rivalFactionIds: f.rivalFactionIds ?? [],
    philosophy: f.philosophy,
    tagsText: (f.tags ?? []).join(", "),
    gallery: f.gallery ?? [],
    isVisible: f.isVisible,
  };
}

export function FactionsHub() {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();
  const sysLabels = getSystemWikiLabels(campaign.system);

  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);

  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [draft, setDraft] = useState<FactionDraft>(emptyDraft());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const u1 = subscribeCampaignFactions(campaign.id, isStoryteller, setFactions);
    const u2 = subscribeCampaignNpcs(campaign.id, isStoryteller, setNpcs);
    const u3 = subscribeCampaignLocations(campaign.id, isStoryteller, setLocations);
    return () => {
      u1();
      u2();
      u3();
    };
  }, [campaign.id, isStoryteller]);

  useEffect(() => {
    const paramId = searchParams.get("select") ?? searchParams.get("id");
    if (paramId && factions.some((f) => f.id === paramId)) {
      setSelectedId(paramId);
      setIsCreating(false);
    }
  }, [searchParams, factions]);

  const selectedFaction = useMemo(
    () => factions.find((f) => f.id === selectedId) ?? null,
    [factions, selectedId]
  );

  useEffect(() => {
    if (selectedFaction && !isCreating) {
      setDraft(draftFromFaction(selectedFaction));
    }
  }, [selectedFaction, isCreating]);

  const mentionTargets = useMemo(
    () => buildCampaignMentionTargets(campaign.id, npcs, factions, locations),
    [campaign.id, npcs, factions, locations]
  );

  const npcById = useMemo(() => new Map(npcs.map((n) => [n.id, n])), [npcs]);
  const locationById = useMemo(
    () => new Map(locations.map((l) => [l.id, l])),
    [locations]
  );
  const factionById = useMemo(
    () => new Map(factions.map((f) => [f.id, f])),
    [factions]
  );

  const filteredFactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return factions;
    return factions.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        (f.motto ?? "").toLowerCase().includes(q) ||
        (f.tags ?? []).some((t) => t.toLowerCase().includes(q))
    );
  }, [factions, search]);

  const membersOfSelected = useMemo(() => {
    if (!selectedFaction) return [];
    return npcs.filter(
      (n) =>
        n.details?.factionId === selectedFaction.id ||
        (n.details?.secondaryFactionIds ?? []).includes(selectedFaction.id)
    );
  }, [npcs, selectedFaction]);

  const backlinks = useMemo<BacklinkItem[]>(() => {
    if (!selectedFaction) return [];
    const token = `@${selectedFaction.name.toLowerCase()}`;
    const list: BacklinkItem[] = [];
    for (const l of locations) {
      if (l.description.toLowerCase().includes(token)) {
        list.push({
          id: `loc-${l.id}`,
          label: l.name,
          kindLabel: "Local",
          href: `/c/${campaign.id}/locations?select=${l.id}`,
        });
      }
    }
    for (const n of npcs) {
      if ((n.details?.publicBio ?? "").toLowerCase().includes(token)) {
        list.push({
          id: `npc-${n.id}`,
          label: n.name,
          kindLabel: "NPC",
          href: `/c/${campaign.id}/npcs?select=${n.id}`,
        });
      }
    }
    return list;
  }, [selectedFaction, locations, npcs, campaign.id]);

  const startNew = () => {
    setIsCreating(true);
    setSelectedId(null);
    setDraft(emptyDraft());
    setEditMode(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    setSaving(true);
    try {
      const tags = draft.tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const leaderFallback = draft.leaderNpcId
        ? npcById.get(draft.leaderNpcId)?.name ?? draft.leaderName
        : draft.leaderName;

      const payload = {
        name: draft.name,
        motto: draft.motto,
        crestUrl: draft.crestUrl,
        coverUrl: draft.coverUrl,
        leaderNpcId: draft.leaderNpcId,
        leaderName: leaderFallback,
        headquartersLocationId: draft.headquartersLocationId,
        territoryLocationIds: draft.territoryLocationIds,
        territories: draft.territories,
        alliedFactionIds: draft.alliedFactionIds,
        rivalFactionIds: draft.rivalFactionIds,
        philosophy: draft.philosophy,
        tags,
        gallery: draft.gallery,
        isVisible: draft.isVisible,
      };

      if (isCreating) {
        const newId = await createFaction(campaign.id, payload);
        setIsCreating(false);
        setSelectedId(newId);
        setEditMode(false);
        pushToast({ title: `${sysLabels.groupLabel} criada`, variant: "success" });
      } else if (selectedFaction) {
        runOptimisticWrite(updateFaction(campaign.id, selectedFaction.id, payload), (err) =>
          pushToast({
            title: "Erro ao salvar",
            description: formatFirebaseError(err),
            variant: "error",
          })
        );
        setEditMode(false);
        pushToast({ title: `${sysLabels.groupLabel} atualizada`, variant: "success" });
      }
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

  const handleDelete = () => {
    if (!selectedFaction) return;
    const factionId = selectedFaction.id;
    setSelectedId(null);
    setEditMode(false);
    pushToast({ title: `${sysLabels.groupLabel} removida`, variant: "info" });
    runOptimisticWrite(deleteFaction(campaign.id, factionId), (err) =>
      pushToast({
        title: "Erro ao remover",
        description: formatFirebaseError(err),
        variant: "error",
      })
    );
  };

  const handleSpotlightImage = async (url: string, caption: string) => {
    if (!isStoryteller || !user) return;
    await publishSpotlight(campaign.id, {
      kind: "faction",
      title: selectedFaction?.name ?? sysLabels.groupLabel,
      subtitle: caption || undefined,
      imageUrl: url,
      triggeredBy: user.uid,
    });
    pushToast({ title: "Imagem projetada no Spotlight", variant: "success" });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-3 py-4 sm:px-6 sm:py-6">
      <PageHeroHeader
        title={sysLabels.groupLabel}
        subtitle="Gerencie organizações, lideranças, sedes, territórios e alianças diplomáticas."
        actions={
          isStoryteller && (
            <button
              type="button"
              onClick={startNew}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 text-xs font-semibold text-white shadow-sm hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Nova {sysLabels.groupLabel}
            </button>
          )
        }
      />

      <WorldSplitWorkspace
        hasSelection={Boolean(selectedFaction) || isCreating}
        onClearSelection={() => {
          setSelectedId(null);
          setIsCreating(false);
          setEditMode(false);
        }}
        sidebar={
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2">
              <Search className="h-4 w-4 text-[var(--text-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Buscar ${sysLabels.groupLabel.toLowerCase()}...`}
                className="w-full bg-transparent text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
              />
            </div>

            {filteredFactions.length === 0 ? (
              <p className="p-4 text-center text-xs text-[var(--text-muted)]">
                Nenhuma organização encontrada.
              </p>
            ) : (
              <div className="space-y-1">
                {filteredFactions.map((fac) => {
                  const active = !isCreating && selectedId === fac.id;
                  return (
                    <button
                      key={fac.id}
                      type="button"
                      onClick={() => {
                        setIsCreating(false);
                        setSelectedId(fac.id);
                        setEditMode(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition ${
                        active
                          ? "border border-[var(--accent)] bg-[var(--accent)]/15"
                          : "hover:bg-[var(--bg-raised)]"
                      }`}
                    >
                      {fac.crestUrl ? (
                        <img
                          src={fac.crestUrl}
                          alt={fac.name}
                          className="h-9 w-9 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-raised)] text-xs font-bold text-[var(--text-primary)]">
                          <Building2 className="h-4 w-4 text-[var(--accent)]" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                          {fac.name}
                        </p>
                        {fac.motto && (
                          <p className="truncate text-[10px] text-[var(--text-muted)] italic">
                            {fac.motto}
                          </p>
                        )}
                      </div>
                      {!fac.isVisible && <FogSeal state="hidden" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        }
        detail={
          !selectedFaction && !isCreating ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center text-center">
              <Building2 className="h-10 w-10 text-[var(--text-muted)]" />
              <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                Selecione uma {sysLabels.groupLabel.toLowerCase()}
              </h3>
              <p className="mt-1 max-w-sm text-xs text-[var(--text-secondary)]">
                Veja membros, liderança, territórios e relações diplomáticas.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <EntityCoverHeader
                title={isCreating ? draft.name || `Nova ${sysLabels.groupLabel}` : selectedFaction!.name}
                subtitle={draft.motto || undefined}
                coverUrl={draft.coverUrl}
                avatarUrl={draft.crestUrl}
                avatarFallback={draft.name || "F"}
                tags={draft.tagsText
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean)}
                badges={<FogSeal state={draft.isVisible ? "revealed" : "hidden"} />}
                canEdit={isStoryteller}
                editMode={editMode || isCreating}
                onToggleEditMode={(next) => {
                  if (isCreating && !next) {
                    setIsCreating(false);
                    setEditMode(false);
                    return;
                  }
                  setEditMode(next);
                }}
                onSpotlight={
                  isStoryteller && selectedFaction && user
                    ? async () => {
                        await publishSpotlight(campaign.id, {
                          kind: "faction",
                          title: selectedFaction.name,
                          subtitle: selectedFaction.motto || sysLabels.groupLabel,
                          imageUrl: selectedFaction.coverUrl ?? selectedFaction.crestUrl,
                          body: selectedFaction.philosophy,
                          triggeredBy: user.uid,
                        });
                        pushToast({ title: "Spotlight enviado", variant: "success" });
                      }
                    : undefined
                }
                onDelete={selectedFaction && isStoryteller ? handleDelete : undefined}
              />

              {editMode || isCreating ? (
                <form onSubmit={handleSave} className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Nome *
                      </span>
                      <input
                        type="text"
                        required
                        autoFocus={isCreating}
                        maxLength={120}
                        value={draft.name}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Lema / Epígrafe
                      </span>
                      <input
                        type="text"
                        maxLength={300}
                        value={draft.motto}
                        onChange={(e) => setDraft({ ...draft, motto: e.target.value })}
                        placeholder="Ex: Ordem acima do sangue"
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                      />
                    </label>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <ImageUpload
                      value={draft.crestUrl}
                      onChange={(url) => setDraft({ ...draft, crestUrl: url })}
                      label="Brasão / Símbolo (1:1)"
                      aspect={1}
                    />
                    <ImageUpload
                      value={draft.coverUrl}
                      onChange={(url) => setDraft({ ...draft, coverUrl: url })}
                      label="Capa / Banner (16:9)"
                      aspect={16 / 9}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <EntityLinkPicker
                      label="Líder (NPC)"
                      options={npcs.map((n) => ({
                        id: n.id,
                        label: n.name,
                        subtitle: n.details?.roleTitle,
                      }))}
                      selectedIds={draft.leaderNpcId ? [draft.leaderNpcId] : []}
                      onChange={(ids) => setDraft({ ...draft, leaderNpcId: ids[0] ?? null })}
                      onQuickCreate={async (name) => {
                        const id = await createNpc(campaign.id, {
                          name,
                          avatarUrl: null,
                          visibilityState: draft.isVisible ? "revealed" : "hidden",
                          status: "alive",
                          relationship: "neutral",
                          roleTitle: `Líder — ${draft.name || "Facção"}`,
                          affiliation: draft.name,
                          factionId: selectedFaction?.id ?? null,
                          locationId: draft.headquartersLocationId,
                          publicBio: "",
                        });
                        pushToast({ title: `NPC "${name}" criado`, variant: "success" });
                        return id;
                      }}
                    />

                    <EntityLinkPicker
                      label="Sede Principal (Local)"
                      options={locations.map((l) => ({
                        id: l.id,
                        label: l.name,
                        subtitle: l.district,
                      }))}
                      selectedIds={
                        draft.headquartersLocationId ? [draft.headquartersLocationId] : []
                      }
                      onChange={(ids) =>
                        setDraft({ ...draft, headquartersLocationId: ids[0] ?? null })
                      }
                      onQuickCreate={async (name) => {
                        const id = await createLocation(campaign.id, {
                          name,
                          district: "",
                          imageUrl: null,
                          factionId: selectedFaction?.id ?? null,
                          controllerNpcId: draft.leaderNpcId,
                          rules: "",
                          description: "",
                          isVisible: draft.isVisible,
                        });
                        pushToast({ title: `Local "${name}" criado`, variant: "success" });
                        return id;
                      }}
                    />
                  </div>

                  <EntityLinkPicker
                    label="Territórios Controlados (Locais)"
                    multiple
                    options={locations.map((l) => ({
                      id: l.id,
                      label: l.name,
                      subtitle: l.district,
                    }))}
                    selectedIds={draft.territoryLocationIds}
                    onChange={(ids) => setDraft({ ...draft, territoryLocationIds: ids })}
                    onQuickCreate={async (name) => {
                      const id = await createLocation(campaign.id, {
                        name,
                        district: "",
                        imageUrl: null,
                        factionId: selectedFaction?.id ?? null,
                        controllerNpcId: null,
                        rules: "",
                        description: "",
                        isVisible: draft.isVisible,
                      });
                      pushToast({ title: `Local "${name}" criado`, variant: "success" });
                      return id;
                    }}
                  />

                  <div className="grid gap-3 sm:grid-cols-2">
                    <EntityLinkPicker
                      label="Facções Aliadas"
                      multiple
                      options={factions
                        .filter((f) => f.id !== selectedFaction?.id)
                        .map((f) => ({ id: f.id, label: f.name }))}
                      selectedIds={draft.alliedFactionIds}
                      onChange={(ids) => setDraft({ ...draft, alliedFactionIds: ids })}
                    />
                    <EntityLinkPicker
                      label="Facções Rivais"
                      multiple
                      options={factions
                        .filter((f) => f.id !== selectedFaction?.id)
                        .map((f) => ({ id: f.id, label: f.name }))}
                      selectedIds={draft.rivalFactionIds}
                      onChange={(ids) => setDraft({ ...draft, rivalFactionIds: ids })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-xs font-medium text-[var(--text-secondary)]">
                      Filosofia, Doutrina & História
                    </span>
                    <RichWikiEditor
                      value={draft.philosophy}
                      onChange={(val) => setDraft({ ...draft, philosophy: val })}
                      targets={mentionTargets}
                      rows={6}
                    />
                  </div>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">
                      Tags (separadas por vírgula)
                    </span>
                    <input
                      type="text"
                      value={draft.tagsText}
                      onChange={(e) => setDraft({ ...draft, tagsText: e.target.value })}
                      placeholder="camarilla, seita, política"
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                    />
                  </label>

                  <EntityGallery
                    images={draft.gallery}
                    editMode={true}
                    onChange={(gallery) => setDraft({ ...draft, gallery })}
                  />

                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2.5">
                    <span className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
                      {draft.isVisible ? (
                        <Eye className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <EyeOff className="h-4 w-4 text-amber-400" />
                      )}
                      {draft.isVisible ? "Visível para jogadores" : "Oculto na Névoa de Guerra"}
                    </span>
                    <input
                      type="checkbox"
                      checked={draft.isVisible}
                      onChange={(e) => setDraft({ ...draft, isVisible: e.target.checked })}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                  </label>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (isCreating) setIsCreating(false);
                        setEditMode(false);
                      }}
                      className="min-h-[42px] rounded-xl border border-[var(--border)] px-4 text-sm font-medium text-[var(--text-secondary)]"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={saving || !draft.name.trim()}
                      className="min-h-[42px] rounded-xl bg-[var(--accent)] px-5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
                    >
                      {saving ? "Salvando..." : "Salvar"}
                    </button>
                  </div>
                </form>
              ) : (
                selectedFaction && (
                  <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
                    <div className="space-y-5">
                      <MentionText
                        text={selectedFaction.philosophy}
                        targets={mentionTargets}
                        onSpotlightImage={isStoryteller ? handleSpotlightImage : undefined}
                      />

                      <EntityGallery
                        images={selectedFaction.gallery ?? []}
                        editMode={false}
                        onSpotlightImage={isStoryteller ? handleSpotlightImage : undefined}
                      />

                      {isStoryteller && (
                        <SecretNotesPanel
                          campaignId={campaign.id}
                          entityType="faction"
                          entityId={selectedFaction.id}
                          entityTitle={selectedFaction.name}
                        />
                      )}
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-raised)]/40 p-4 text-xs">
                        <h3 className="font-bold tracking-wider text-[var(--text-muted)] uppercase">
                          Estrutura & Poder
                        </h3>

                        {(selectedFaction.leaderNpcId &&
                          npcById.get(selectedFaction.leaderNpcId)) ||
                        selectedFaction.leaderName ? (
                          <div>
                            <span className="text-[11px] text-[var(--text-muted)]">
                              Liderança
                            </span>
                            {selectedFaction.leaderNpcId &&
                            npcById.get(selectedFaction.leaderNpcId) ? (
                              <Link
                                href={`/c/${campaign.id}/npcs?select=${selectedFaction.leaderNpcId}`}
                                className="mt-0.5 flex items-center gap-1.5 font-semibold text-[var(--accent)] hover:underline"
                              >
                                <User className="h-3.5 w-3.5" />
                                {npcById.get(selectedFaction.leaderNpcId)!.name}
                              </Link>
                            ) : (
                              <p className="mt-0.5 font-medium text-[var(--text-primary)]">
                                {selectedFaction.leaderName}
                              </p>
                            )}
                          </div>
                        ) : null}

                        {selectedFaction.headquartersLocationId &&
                          locationById.get(selectedFaction.headquartersLocationId) && (
                            <div>
                              <span className="text-[11px] text-[var(--text-muted)]">
                                Sede
                              </span>
                              <Link
                                href={`/c/${campaign.id}/locations?select=${selectedFaction.headquartersLocationId}`}
                                className="mt-0.5 flex items-center gap-1.5 font-semibold text-[var(--accent)] hover:underline"
                              >
                                <MapPin className="h-3.5 w-3.5" />
                                {locationById.get(selectedFaction.headquartersLocationId)!.name}
                              </Link>
                            </div>
                          )}

                        {(selectedFaction.territoryLocationIds ?? []).length > 0 && (
                          <div>
                            <span className="text-[11px] text-[var(--text-muted)]">
                              Territórios
                            </span>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                              {selectedFaction.territoryLocationIds!.map((lid) => {
                                const loc = locationById.get(lid);
                                if (!loc) return null;
                                return (
                                  <Link
                                    key={lid}
                                    href={`/c/${campaign.id}/locations?select=${lid}`}
                                    className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-primary)] hover:border-[var(--accent)]"
                                  >
                                    {loc.name}
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {(selectedFaction.alliedFactionIds ?? []).length > 0 && (
                          <div>
                            <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                              <Handshake className="h-3 w-3" /> Aliadas
                            </span>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                              {selectedFaction.alliedFactionIds!.map((fid) => {
                                const fac = factionById.get(fid);
                                if (!fac) return null;
                                return (
                                  <button
                                    key={fid}
                                    type="button"
                                    onClick={() => setSelectedId(fid)}
                                    className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
                                  >
                                    {fac.name}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {(selectedFaction.rivalFactionIds ?? []).length > 0 && (
                          <div>
                            <span className="flex items-center gap-1 text-[11px] text-red-400">
                              <Swords className="h-3 w-3" /> Rivais
                            </span>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                              {selectedFaction.rivalFactionIds!.map((fid) => {
                                const fac = factionById.get(fid);
                                if (!fac) return null;
                                return (
                                  <button
                                    key={fid}
                                    type="button"
                                    onClick={() => setSelectedId(fid)}
                                    className="rounded-lg border border-red-500/30 bg-red-500/10 px-2 py-1 text-xs font-medium text-red-300 hover:bg-red-500/20"
                                  >
                                    {fac.name}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {membersOfSelected.length > 0 && (
                          <div className="border-t border-[var(--border)] pt-2">
                            <span className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                              <Users className="h-3 w-3" /> Membros ({membersOfSelected.length})
                            </span>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {membersOfSelected.map((m) => (
                                <Link
                                  key={m.id}
                                  href={`/c/${campaign.id}/npcs?select=${m.id}`}
                                  className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-primary)] hover:border-[var(--accent)]"
                                >
                                  {m.name}
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <BacklinksPanel campaignId={campaign.id} mentions={backlinks} />
                    </div>
                  </div>
                )
              )}
            </div>
          )
        }
      />
    </div>
  );
}
