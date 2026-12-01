"use client";

import {
  Building2,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  MapPin,
  Plus,
  Search,
  User,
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
import { subscribeMapPins } from "@/lib/firebase/map";
import {
  createFaction,
  createLocation,
  createNpc,
  deleteLocation,
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
  updateLocation,
} from "@/lib/firebase/wiki";
import { getSystemWikiLabels } from "@/lib/systems/catalog";
import type {
  CampaignFaction,
  CampaignLocation,
  CampaignMapPin,
  EntityGalleryImage,
  LocationType,
  NpcComposite,
} from "@/lib/v5/types";
import {
  buildLocationTree,
  getLocationAncestors,
  getLocationDescendantIds,
  LOCATION_TYPE_LABELS,
  wouldCreateLocationCycle,
  type LocationTreeNode,
} from "@/lib/wiki/locationHierarchy";
import { buildCampaignMentionTargets } from "@/lib/wiki/mentions";

interface LocationDraft {
  name: string;
  locationType: LocationType;
  parentLocationId: string | null;
  district: string;
  imageUrl: string | null;
  factionId: string | null;
  controllerNpcId: string | null;
  description: string;
  atmosphere: string;
  hooks: string;
  rules: string;
  linkedSubMapId: string | null;
  tagsText: string;
  gallery: EntityGalleryImage[];
  isVisible: boolean;
}

function emptyDraft(parentLocationId: string | null = null): LocationDraft {
  return {
    name: "",
    locationType: parentLocationId ? "building" : "district",
    parentLocationId,
    district: "",
    imageUrl: null,
    factionId: null,
    controllerNpcId: null,
    description: "",
    atmosphere: "",
    hooks: "",
    rules: "",
    linkedSubMapId: null,
    tagsText: "",
    gallery: [],
    isVisible: true,
  };
}

function draftFromLocation(loc: CampaignLocation): LocationDraft {
  return {
    name: loc.name,
    locationType: loc.locationType ?? "district",
    parentLocationId: loc.parentLocationId ?? null,
    district: loc.district,
    imageUrl: loc.imageUrl,
    factionId: loc.factionId,
    controllerNpcId: loc.controllerNpcId,
    description: loc.description,
    atmosphere: loc.atmosphere ?? "",
    hooks: loc.hooks ?? "",
    rules: loc.rules,
    linkedSubMapId: loc.linkedSubMapId ?? null,
    tagsText: (loc.tags ?? []).join(", "),
    gallery: loc.gallery ?? [],
    isVisible: loc.isVisible,
  };
}

export function LocationsHub() {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();
  const sysLabels = getSystemWikiLabels(campaign.system);

  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [mapPins, setMapPins] = useState<CampaignMapPin[]>([]);

  const [search, setSearch] = useState("");
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [draft, setDraft] = useState<LocationDraft>(emptyDraft());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const u1 = subscribeCampaignLocations(campaign.id, isStoryteller, setLocations);
    const u2 = subscribeCampaignNpcs(campaign.id, isStoryteller, setNpcs);
    const u3 = subscribeCampaignFactions(campaign.id, isStoryteller, setFactions);
    const u4 = subscribeMapPins(campaign.id, isStoryteller, setMapPins);
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, [campaign.id, isStoryteller]);

  useEffect(() => {
    const paramId = searchParams.get("select") ?? searchParams.get("id");
    if (paramId && locations.some((l) => l.id === paramId)) {
      setSelectedId(paramId);
      setIsCreating(false);
    }
  }, [searchParams, locations]);

  const selectedLocation = useMemo(
    () => locations.find((l) => l.id === selectedId) ?? null,
    [locations, selectedId]
  );

  useEffect(() => {
    if (selectedLocation && !isCreating) {
      setDraft(draftFromLocation(selectedLocation));
    }
  }, [selectedLocation, isCreating]);

  const mentionTargets = useMemo(
    () => buildCampaignMentionTargets(campaign.id, npcs, factions, locations),
    [campaign.id, npcs, factions, locations]
  );

  const locationTree = useMemo(() => buildLocationTree(locations), [locations]);

  const filteredFlat = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return null;
    return locations.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.district.toLowerCase().includes(q) ||
        (l.tags ?? []).some((t) => t.toLowerCase().includes(q))
    );
  }, [locations, search]);

  const npcById = useMemo(() => new Map(npcs.map((n) => [n.id, n])), [npcs]);
  const factionById = useMemo(() => new Map(factions.map((f) => [f.id, f])), [factions]);

  const ancestors = useMemo(
    () => (selectedLocation ? getLocationAncestors(locations, selectedLocation.id) : []),
    [locations, selectedLocation]
  );

  const subLocations = useMemo(
    () =>
      selectedLocation
        ? locations.filter((l) => l.parentLocationId === selectedLocation.id)
        : [],
    [locations, selectedLocation]
  );

  const descendantIds = useMemo(
    () =>
      selectedLocation ? getLocationDescendantIds(locations, selectedLocation.id) : new Set<string>(),
    [locations, selectedLocation]
  );

  const backlinks = useMemo<BacklinkItem[]>(() => {
    if (!selectedLocation) return [];
    const token = `@${selectedLocation.name.toLowerCase()}`;
    const list: BacklinkItem[] = [];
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
    for (const f of factions) {
      if (f.philosophy.toLowerCase().includes(token)) {
        list.push({
          id: `fac-${f.id}`,
          label: f.name,
          kindLabel: sysLabels.groupLabel,
          href: `/c/${campaign.id}/factions?select=${f.id}`,
        });
      }
    }
    return list;
  }, [selectedLocation, npcs, factions, campaign.id, sysLabels.groupLabel]);

  const linkedPins = useMemo(
    () => (selectedLocation ? mapPins.filter((p) => p.locationId === selectedLocation.id) : []),
    [mapPins, selectedLocation]
  );

  const startNew = (parentId: string | null = null) => {
    setIsCreating(true);
    setSelectedId(null);
    setDraft(emptyDraft(parentId));
    setEditMode(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    if (
      selectedLocation &&
      wouldCreateLocationCycle(locations, selectedLocation.id, draft.parentLocationId)
    ) {
      pushToast({
        title: "Hierarquia inválida",
        description: "Um local não pode ficar dentro de si mesmo ou de um sub-local.",
        variant: "error",
      });
      return;
    }

    setSaving(true);
    try {
      const tags = draft.tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const payload = {
        name: draft.name,
        locationType: draft.locationType,
        parentLocationId: draft.parentLocationId,
        district: draft.district,
        imageUrl: draft.imageUrl,
        factionId: draft.factionId,
        controllerNpcId: draft.controllerNpcId,
        description: draft.description,
        atmosphere: draft.atmosphere,
        hooks: draft.hooks,
        rules: draft.rules,
        linkedSubMapId: draft.linkedSubMapId,
        tags,
        gallery: draft.gallery,
        isVisible: draft.isVisible,
      };

      if (isCreating) {
        const newId = await createLocation(campaign.id, payload);
        setIsCreating(false);
        setSelectedId(newId);
        setEditMode(false);
        pushToast({ title: "Local criado", variant: "success" });
      } else if (selectedLocation) {
        runOptimisticWrite(updateLocation(campaign.id, selectedLocation.id, payload), (err) =>
          pushToast({
            title: "Erro ao salvar local",
            description: formatFirebaseError(err),
            variant: "error",
          })
        );
        setEditMode(false);
        pushToast({ title: "Local atualizado", variant: "success" });
      }
    } catch (err) {
      pushToast({
        title: "Erro ao salvar local",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!selectedLocation) return;
    const locationId = selectedLocation.id;
    setSelectedId(null);
    setEditMode(false);
    pushToast({ title: "Local removido", variant: "info" });
    runOptimisticWrite(deleteLocation(campaign.id, locationId), (err) =>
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
      kind: "location",
      title: selectedLocation?.name ?? "Cena",
      subtitle: caption || undefined,
      imageUrl: url,
      triggeredBy: user.uid,
    });
    pushToast({ title: "Imagem projetada no Spotlight", variant: "success" });
  };

  const renderTreeNodes = (nodes: LocationTreeNode[]) =>
    nodes.map((node) => {
      const loc = node.location;
      const isSelected = !isCreating && selectedId === loc.id;
      const hasKids = node.children.length > 0;
      const isCollapsed = collapsedIds.has(loc.id);

      return (
        <div key={loc.id} className="space-y-0.5">
          <div
            className={`group flex items-center gap-1 rounded-xl px-2 py-1.5 transition ${
              isSelected
                ? "border border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--text-primary)]"
                : "hover:bg-[var(--bg-raised)] text-[var(--text-secondary)]"
            }`}
            style={{ paddingLeft: `${8 + node.depth * 14}px` }}
          >
            {hasKids ? (
              <button
                type="button"
                onClick={() =>
                  setCollapsedIds((prev) => {
                    const next = new Set(prev);
                    if (next.has(loc.id)) next.delete(loc.id);
                    else next.add(loc.id);
                    return next;
                  })
                }
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                {isCollapsed ? (
                  <ChevronRight className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            ) : (
              <MapPin className="mx-1.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]/80" />
            )}

            <button
              type="button"
              onClick={() => {
                setIsCreating(false);
                setSelectedId(loc.id);
                setEditMode(false);
              }}
              className="min-w-0 flex-1 text-left"
            >
              <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                {loc.name}
              </p>
              <p className="truncate text-[10px] text-[var(--text-muted)]">
                {LOCATION_TYPE_LABELS[loc.locationType ?? "district"]}
                {hasKids ? ` · ${node.children.length} sub` : ""}
              </p>
            </button>

            {!loc.isVisible && <FogSeal state="hidden" />}

            {isStoryteller && (
              <button
                type="button"
                title="Adicionar sub-local"
                onClick={(e) => {
                  e.stopPropagation();
                  startNew(loc.id);
                }}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] opacity-80 hover:bg-[var(--bg-surface)] hover:text-[var(--accent)] lg:opacity-0 lg:group-hover:opacity-100"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {hasKids && !isCollapsed && renderTreeNodes(node.children)}
        </div>
      );
    });

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-3 py-4 sm:px-6 sm:py-6">
      <PageHeroHeader
        title="Atlas & Locais"
        subtitle="Organize regiões, cidades, bairros, edifícios e salas em hierarquia conectada ao Mapa."
        actions={
          isStoryteller && (
            <button
              type="button"
              onClick={() => startNew(null)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 text-xs font-semibold text-white shadow-sm hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Novo Local
            </button>
          )
        }
      />

      <WorldSplitWorkspace
        hasSelection={Boolean(selectedLocation) || isCreating}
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
                placeholder="Buscar local, bairro ou #tag..."
                className="w-full bg-transparent text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
              />
            </div>

            {filteredFlat ? (
              <div className="space-y-1">
                {filteredFlat.length === 0 ? (
                  <p className="p-3 text-center text-xs text-[var(--text-muted)]">
                    Nenhum local encontrado.
                  </p>
                ) : (
                  filteredFlat.map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        setIsCreating(false);
                        setSelectedId(loc.id);
                        setEditMode(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs ${
                        selectedId === loc.id
                          ? "border border-[var(--accent)] bg-[var(--accent)]/15 font-semibold text-[var(--text-primary)]"
                          : "hover:bg-[var(--bg-raised)] text-[var(--text-secondary)]"
                      }`}
                    >
                      <span className="truncate">{loc.name}</span>
                      {!loc.isVisible && <FogSeal state="hidden" />}
                    </button>
                  ))
                )}
              </div>
            ) : locationTree.length === 0 ? (
              <p className="p-4 text-center text-xs text-[var(--text-muted)]">
                Nenhum local cadastrado ainda.
              </p>
            ) : (
              <div className="space-y-0.5">{renderTreeNodes(locationTree)}</div>
            )}
          </div>
        }
        detail={
          !selectedLocation && !isCreating ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center text-center">
              <MapPin className="h-10 w-10 text-[var(--text-muted)]" />
              <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                Selecione um local na árvore
              </h3>
              <p className="mt-1 max-w-sm text-xs text-[var(--text-secondary)]">
                Explore regiões, edifícios, atmosferas e vínculos com o mapa.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Breadcrumb */}
              {!isCreating && ancestors.length > 0 && (
                <nav className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  {ancestors.map((anc) => (
                    <span key={anc.id} className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(anc.id);
                          setEditMode(false);
                        }}
                        className="hover:text-[var(--accent)] hover:underline"
                      >
                        {anc.name}
                      </button>
                      <span>/</span>
                    </span>
                  ))}
                  <span className="font-semibold text-[var(--text-primary)]">
                    {selectedLocation?.name}
                  </span>
                </nav>
              )}

              <EntityCoverHeader
                title={isCreating ? draft.name || "Novo Local" : selectedLocation!.name}
                subtitle={`${LOCATION_TYPE_LABELS[draft.locationType]}${draft.district ? ` · ${draft.district}` : ""}`}
                coverUrl={draft.imageUrl}
                avatarFallback={draft.name || "L"}
                tags={draft.tagsText
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean)}
                badges={
                  <FogSeal state={draft.isVisible ? "revealed" : "hidden"} />
                }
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
                  isStoryteller && selectedLocation && user
                    ? async () => {
                        await publishSpotlight(campaign.id, {
                          kind: "location",
                          title: selectedLocation.name,
                          subtitle:
                            selectedLocation.district ||
                            LOCATION_TYPE_LABELS[selectedLocation.locationType ?? "district"],
                          imageUrl: selectedLocation.imageUrl,
                          body: selectedLocation.description,
                          triggeredBy: user.uid,
                        });
                        pushToast({ title: "Local enviado para Spotlight", variant: "success" });
                      }
                    : undefined
                }
                onDelete={selectedLocation && isStoryteller ? handleDelete : undefined}
              />

              {editMode || isCreating ? (
                <form onSubmit={handleSave} className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Nome do Local *
                      </span>
                      <input
                        type="text"
                        required
                        autoFocus={isCreating}
                        maxLength={120}
                        value={draft.name}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        placeholder="Ex: Teatro Municipal"
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Tipo de Local
                      </span>
                      <select
                        value={draft.locationType}
                        onChange={(e) =>
                          setDraft({ ...draft, locationType: e.target.value as LocationType })
                        }
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                      >
                        {Object.entries(LOCATION_TYPE_LABELS).map(([k, label]) => (
                          <option key={k} value={k}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Local Pai (Hierarquia)
                      </span>
                      <select
                        value={draft.parentLocationId ?? ""}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            parentLocationId: e.target.value || null,
                          })
                        }
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                      >
                        <option value="">Raiz (nenhum local pai)</option>
                        {locations
                          .filter(
                            (l) =>
                              l.id !== selectedLocation?.id && !descendantIds.has(l.id)
                          )
                          .map((l) => (
                            <option key={l.id} value={l.id}>
                              {l.name}
                            </option>
                          ))}
                      </select>
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Região / Bairro (texto rápido)
                      </span>
                      <input
                        type="text"
                        maxLength={120}
                        value={draft.district}
                        onChange={(e) => setDraft({ ...draft, district: e.target.value })}
                        placeholder="Ex: Centro Histórico"
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                      />
                    </label>
                  </div>

                  <ImageUpload
                    value={draft.imageUrl}
                    onChange={(url) => setDraft({ ...draft, imageUrl: url })}
                    label="Imagem de Capa (16:9)"
                    aspect={16 / 9}
                  />

                  <div className="grid gap-3 sm:grid-cols-2">
                    <EntityLinkPicker
                      label={sysLabels.groupLabel}
                      options={factions.map((f) => ({ id: f.id, label: f.name }))}
                      selectedIds={draft.factionId ? [draft.factionId] : []}
                      onChange={(ids) => setDraft({ ...draft, factionId: ids[0] ?? null })}
                      onQuickCreate={async (name) => {
                        const id = await createFaction(campaign.id, {
                          name,
                          crestUrl: null,
                          philosophy: "",
                          leaderName: "",
                          territories: "",
                          isVisible: draft.isVisible,
                        });
                        pushToast({ title: `${sysLabels.groupLabel} "${name}" criada`, variant: "success" });
                        return id;
                      }}
                    />

                    <EntityLinkPicker
                      label="Controlador / Regente (NPC)"
                      options={npcs.map((n) => ({
                        id: n.id,
                        label: n.name,
                        subtitle: n.details?.roleTitle,
                      }))}
                      selectedIds={draft.controllerNpcId ? [draft.controllerNpcId] : []}
                      onChange={(ids) =>
                        setDraft({ ...draft, controllerNpcId: ids[0] ?? null })
                      }
                      onQuickCreate={async (name) => {
                        const id = await createNpc(campaign.id, {
                          name,
                          avatarUrl: null,
                          visibilityState: draft.isVisible ? "revealed" : "hidden",
                          status: "alive",
                          relationship: "neutral",
                          roleTitle: "",
                          affiliation: "",
                          factionId: draft.factionId,
                          locationId: selectedLocation?.id ?? null,
                          publicBio: "",
                        });
                        pushToast({ title: `NPC "${name}" criado`, variant: "success" });
                        return id;
                      }}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-xs font-medium text-[var(--text-secondary)]">
                      Descrição & História
                    </span>
                    <RichWikiEditor
                      value={draft.description}
                      onChange={(val) => setDraft({ ...draft, description: val })}
                      targets={mentionTargets}
                      rows={6}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Atmosfera Sensorial
                      </span>
                      <textarea
                        rows={3}
                        maxLength={5000}
                        value={draft.atmosphere}
                        onChange={(e) => setDraft({ ...draft, atmosphere: e.target.value })}
                        placeholder="Cheiros, sons, iluminação, clima..."
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Ganchos & Rumores
                      </span>
                      <textarea
                        rows={3}
                        maxLength={5000}
                        value={draft.hooks}
                        onChange={(e) => setDraft({ ...draft, hooks: e.target.value })}
                        placeholder="Boatos locais ou oportunidades de cena..."
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                      />
                    </label>
                  </div>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">
                      Regras da Casa / Etiqueta
                    </span>
                    <textarea
                      rows={2}
                      maxLength={3000}
                      value={draft.rules}
                      onChange={(e) => setDraft({ ...draft, rules: e.target.value })}
                      placeholder="Ex: Trégua absoluta de Elísio; proibido uso de disciplinas."
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">
                      Tags (separadas por vírgula)
                    </span>
                    <input
                      type="text"
                      value={draft.tagsText}
                      onChange={(e) => setDraft({ ...draft, tagsText: e.target.value })}
                      placeholder="elísio, subterrâneo, neutro"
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
                      {saving ? "Salvando..." : "Salvar Local"}
                    </button>
                  </div>
                </form>
              ) : (
                selectedLocation && (
                  <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
                    <div className="space-y-5">
                      <MentionText
                        text={selectedLocation.description}
                        targets={mentionTargets}
                        onSpotlightImage={isStoryteller ? handleSpotlightImage : undefined}
                      />

                      {selectedLocation.atmosphere && (
                        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-raised)]/40 p-4">
                          <h4 className="mb-1.5 text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                            Atmosfera Sensorial
                          </h4>
                          <MentionText text={selectedLocation.atmosphere} targets={mentionTargets} />
                        </div>
                      )}

                      {selectedLocation.hooks && (
                        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-raised)]/40 p-4">
                          <h4 className="mb-1.5 text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                            Ganchos & Rumores
                          </h4>
                          <MentionText text={selectedLocation.hooks} targets={mentionTargets} />
                        </div>
                      )}

                      {selectedLocation.rules && (
                        <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/10 p-4">
                          <h4 className="mb-1 text-xs font-bold tracking-wider text-[var(--accent)] uppercase">
                            Regras da Casa / Etiqueta
                          </h4>
                          <p className="whitespace-pre-wrap text-sm text-[var(--text-primary)]">
                            {selectedLocation.rules}
                          </p>
                        </div>
                      )}

                      <EntityGallery
                        images={selectedLocation.gallery ?? []}
                        editMode={false}
                        onSpotlightImage={isStoryteller ? handleSpotlightImage : undefined}
                      />

                      {isStoryteller && (
                        <SecretNotesPanel
                          campaignId={campaign.id}
                          entityType="location"
                          entityId={selectedLocation.id}
                          entityTitle={selectedLocation.name}
                        />
                      )}
                    </div>

                    {/* Right Infobox */}
                    <div className="space-y-4">
                      <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-raised)]/40 p-4 text-xs">
                        <h3 className="font-bold tracking-wider text-[var(--text-muted)] uppercase">
                          Ficha do Local
                        </h3>

                        {selectedLocation.factionId && factionById.get(selectedLocation.factionId) && (
                          <div>
                            <span className="text-[11px] text-[var(--text-muted)]">
                              {sysLabels.groupLabel}
                            </span>
                            <Link
                              href={`/c/${campaign.id}/factions?select=${selectedLocation.factionId}`}
                              className="mt-0.5 flex items-center gap-1.5 font-semibold text-[var(--accent)] hover:underline"
                            >
                              <Building2 className="h-3.5 w-3.5" />
                              {factionById.get(selectedLocation.factionId)!.name}
                            </Link>
                          </div>
                        )}

                        {selectedLocation.controllerNpcId &&
                          npcById.get(selectedLocation.controllerNpcId) && (
                            <div>
                              <span className="text-[11px] text-[var(--text-muted)]">
                                Controlador
                              </span>
                              <Link
                                href={`/c/${campaign.id}/npcs?select=${selectedLocation.controllerNpcId}`}
                                className="mt-0.5 flex items-center gap-1.5 font-semibold text-[var(--accent)] hover:underline"
                              >
                                <User className="h-3.5 w-3.5" />
                                {npcById.get(selectedLocation.controllerNpcId)!.name}
                              </Link>
                            </div>
                          )}

                        {subLocations.length > 0 && (
                          <div>
                            <span className="text-[11px] text-[var(--text-muted)]">
                              Sub-locais ({subLocations.length})
                            </span>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                              {subLocations.map((sub) => (
                                <button
                                  key={sub.id}
                                  type="button"
                                  onClick={() => setSelectedId(sub.id)}
                                  className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-primary)] hover:border-[var(--accent)]"
                                >
                                  {sub.name}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="border-t border-[var(--border)] pt-2">
                          <span className="text-[11px] text-[var(--text-muted)]">No Mapa</span>
                          <div className="mt-1.5 flex flex-col gap-1.5">
                            {linkedPins.length > 0 ? (
                              <Link
                                href={`/c/${campaign.id}/map?pin=${linkedPins[0].id}`}
                                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)]/15 px-3 font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/25"
                              >
                                <MapPin className="h-3.5 w-3.5" />
                                Abrir no Mapa ({linkedPins.length})
                              </Link>
                            ) : isStoryteller ? (
                              <Link
                                href={`/c/${campaign.id}/map?placeLocation=${selectedLocation.id}`}
                                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
                              >
                                <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" />
                                Marcar no Mapa
                              </Link>
                            ) : (
                              <span className="text-[11px] text-[var(--text-muted)]">
                                Sem marcador no mapa
                              </span>
                            )}
                          </div>
                        </div>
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
