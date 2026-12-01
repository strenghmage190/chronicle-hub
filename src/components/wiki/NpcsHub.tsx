"use client";

import {
  Building2,
  Lock,
  MapPin,
  Plus,
  Quote,
  Search,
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
import {
  BacklinksPanel,
  type BacklinkItem,
  type TreeReferenceItem,
} from "@/components/wiki/studio/BacklinksPanel";
import { EntityCoverHeader } from "@/components/wiki/studio/EntityCoverHeader";
import { EntityGallery } from "@/components/wiki/studio/EntityGallery";
import { EntityLinkPicker } from "@/components/wiki/studio/EntityLinkPicker";
import { RichWikiEditor } from "@/components/wiki/studio/RichWikiEditor";
import { WorldSplitWorkspace } from "@/components/wiki/studio/WorldSplitWorkspace";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { runOptimisticWrite } from "@/lib/firebase/optimisticWrite";
import { subscribeFamilyTrees } from "@/lib/firebase/familyTrees";
import { publishSpotlight } from "@/lib/firebase/live";
import {
  createFaction,
  createLocation,
  createNpc,
  deleteNpc,
  setNpcVisibility,
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
  updateNpc,
} from "@/lib/firebase/wiki";
import { getSystemWikiLabels } from "@/lib/systems/catalog";
import type {
  CampaignFaction,
  CampaignLocation,
  EntityGalleryImage,
  FamilyTreeRecord,
  NpcComposite,
  NpcLifeStatus,
  NpcRelationship,
  NpcVisibilityState,
} from "@/lib/v5/types";
import { buildCampaignMentionTargets } from "@/lib/wiki/mentions";

interface NpcDraft {
  name: string;
  avatarUrl: string | null;
  coverUrl: string | null;
  visibilityState: NpcVisibilityState;
  status: NpcLifeStatus;
  relationship: NpcRelationship;
  roleTitle: string;
  affiliation: string;
  factionId: string | null;
  secondaryFactionIds: string[];
  locationId: string | null;
  frequentLocationIds: string[];
  quote: string;
  publicBio: string;
  appearance: string;
  personality: string;
  motivations: string;
  quickStats: string;
  tagsText: string;
  gallery: EntityGalleryImage[];
}

function emptyDraft(): NpcDraft {
  return {
    name: "",
    avatarUrl: null,
    coverUrl: null,
    visibilityState: "revealed",
    status: "alive",
    relationship: "neutral",
    roleTitle: "",
    affiliation: "",
    factionId: null,
    secondaryFactionIds: [],
    locationId: null,
    frequentLocationIds: [],
    quote: "",
    publicBio: "",
    appearance: "",
    personality: "",
    motivations: "",
    quickStats: "",
    tagsText: "",
    gallery: [],
  };
}

function draftFromNpc(npc: NpcComposite): NpcDraft {
  const d = npc.details;
  return {
    name: npc.name,
    avatarUrl: npc.avatarUrl,
    coverUrl: d?.coverUrl ?? null,
    visibilityState: npc.visibilityState,
    status: npc.status,
    relationship: npc.relationship,
    roleTitle: d?.roleTitle ?? "",
    affiliation: d?.affiliation ?? "",
    factionId: d?.factionId ?? null,
    secondaryFactionIds: d?.secondaryFactionIds ?? [],
    locationId: d?.locationId ?? null,
    frequentLocationIds: d?.frequentLocationIds ?? [],
    quote: d?.quote ?? "",
    publicBio: d?.publicBio ?? "",
    appearance: d?.appearance ?? "",
    personality: d?.personality ?? "",
    motivations: d?.motivations ?? "",
    quickStats: d?.quickStats ?? "",
    tagsText: (d?.tags ?? []).join(", "),
    gallery: d?.gallery ?? [],
  };
}

const STATUS_LABELS: Record<NpcLifeStatus, string> = {
  alive: "Vivo",
  dead: "Morto",
  missing: "Desaparecido",
  torpor: "Torpor",
};

const REL_LABELS: Record<NpcRelationship, string> = {
  ally: "Aliado",
  neutral: "Neutro",
  hostile: "Hostil",
  unknown: "Desconhecido",
};

export function NpcsHub() {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();
  const sysLabels = getSystemWikiLabels(campaign.system);
  const currentUid = user?.uid ?? "";

  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [familyTrees, setFamilyTrees] = useState<FamilyTreeRecord[]>([]);

  const [search, setSearch] = useState("");
  const [visFilter, setVisFilter] = useState<"all" | NpcVisibilityState>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [draft, setDraft] = useState<NpcDraft>(emptyDraft());
  const [saving, setSaving] = useState(false);
  const [openBlocks, setOpenBlocks] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const u1 = subscribeCampaignNpcs(campaign.id, isStoryteller, setNpcs);
    const u2 = subscribeCampaignFactions(campaign.id, isStoryteller, setFactions);
    const u3 = subscribeCampaignLocations(campaign.id, isStoryteller, setLocations);
    const u4 = subscribeFamilyTrees(campaign.id, isStoryteller, currentUid, setFamilyTrees);
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, [campaign.id, isStoryteller, currentUid]);

  useEffect(() => {
    const paramId = searchParams.get("select") ?? searchParams.get("id");
    if (paramId && npcs.some((n) => n.id === paramId)) {
      setSelectedId(paramId);
      setIsCreating(false);
    }
  }, [searchParams, npcs]);

  const selectedNpc = useMemo(
    () => npcs.find((n) => n.id === selectedId) ?? null,
    [npcs, selectedId]
  );

  useEffect(() => {
    if (selectedNpc && !isCreating) {
      const next = draftFromNpc(selectedNpc);
      setDraft(next);
      const active = new Set<string>();
      if (next.quote) active.add("quote");
      if (next.appearance) active.add("appearance");
      if (next.personality) active.add("personality");
      if (next.motivations) active.add("motivations");
      if (next.quickStats) active.add("quickStats");
      if (next.gallery.length > 0) active.add("gallery");
      setOpenBlocks(active);
    }
  }, [selectedNpc, isCreating]);

  const mentionTargets = useMemo(
    () => buildCampaignMentionTargets(campaign.id, npcs, factions, locations),
    [campaign.id, npcs, factions, locations]
  );

  const factionById = useMemo(() => new Map(factions.map((f) => [f.id, f])), [factions]);
  const locationById = useMemo(
    () => new Map(locations.map((l) => [l.id, l])),
    [locations]
  );

  const filteredNpcs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return npcs.filter((n) => {
      if (isStoryteller && visFilter !== "all" && n.visibilityState !== visFilter) {
        return false;
      }
      if (!q) return true;
      return (
        n.name.toLowerCase().includes(q) ||
        (n.details?.roleTitle ?? "").toLowerCase().includes(q) ||
        (n.details?.tags ?? []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [npcs, search, visFilter, isStoryteller]);

  const backlinks = useMemo<BacklinkItem[]>(() => {
    if (!selectedNpc) return [];
    const token = `@${selectedNpc.name.toLowerCase()}`;
    const list: BacklinkItem[] = [];
    for (const n of npcs) {
      if (n.id !== selectedNpc.id && (n.details?.publicBio ?? "").toLowerCase().includes(token)) {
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
    return list;
  }, [selectedNpc, npcs, factions, locations, campaign.id, sysLabels.groupLabel]);

  const treeRefs = useMemo<TreeReferenceItem[]>(() => {
    if (!selectedNpc) return [];
    const refs: TreeReferenceItem[] = [];
    for (const t of familyTrees) {
      for (const m of t.members) {
        if (m.linkedType === "npc" && m.linkedId === selectedNpc.id) {
          refs.push({ treeId: t.id, treeName: t.name, memberId: m.id });
        }
      }
    }
    return refs;
  }, [selectedNpc, familyTrees]);

  const startNew = () => {
    setIsCreating(true);
    setSelectedId(null);
    setDraft(emptyDraft());
    setOpenBlocks(new Set());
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

      if (isCreating) {
        const newId = await createNpc(campaign.id, {
          name: draft.name,
          avatarUrl: draft.avatarUrl,
          visibilityState: draft.visibilityState,
          status: draft.status,
          relationship: draft.relationship,
          roleTitle: draft.roleTitle,
          affiliation: draft.affiliation,
          factionId: draft.factionId,
          locationId: draft.locationId,
          publicBio: draft.publicBio,
          coverUrl: draft.coverUrl,
          quote: draft.quote,
          appearance: draft.appearance,
          personality: draft.personality,
          motivations: draft.motivations,
          quickStats: draft.quickStats,
          secondaryFactionIds: draft.secondaryFactionIds,
          frequentLocationIds: draft.frequentLocationIds,
          tags,
          gallery: draft.gallery,
        });
        setIsCreating(false);
        setSelectedId(newId);
        setEditMode(false);
        pushToast({ title: "NPC criado", variant: "success" });
      } else if (selectedNpc) {
        runOptimisticWrite(
          updateNpc(
            campaign.id,
            selectedNpc.id,
            {
              name: draft.name,
              avatarUrl: draft.avatarUrl,
              visibilityState: draft.visibilityState,
              status: draft.status,
              relationship: draft.relationship,
            },
            {
              roleTitle: draft.roleTitle,
              affiliation: draft.affiliation,
              factionId: draft.factionId,
              locationId: draft.locationId,
              publicBio: draft.publicBio,
              coverUrl: draft.coverUrl,
              quote: draft.quote,
              appearance: draft.appearance,
              personality: draft.personality,
              motivations: draft.motivations,
              quickStats: draft.quickStats,
              secondaryFactionIds: draft.secondaryFactionIds,
              frequentLocationIds: draft.frequentLocationIds,
              tags,
              gallery: draft.gallery,
            }
          ),
          (err) =>
            pushToast({
              title: "Erro ao salvar NPC",
              description: formatFirebaseError(err),
              variant: "error",
            })
        );
        setEditMode(false);
        pushToast({ title: "NPC atualizado", variant: "success" });
      }
    } catch (err) {
      pushToast({
        title: "Erro ao salvar NPC",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!selectedNpc) return;
    const npcId = selectedNpc.id;
    setSelectedId(null);
    setEditMode(false);
    pushToast({ title: "NPC removido", variant: "info" });
    runOptimisticWrite(deleteNpc(campaign.id, npcId), (err) =>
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
      kind: "npc",
      title: selectedNpc?.name ?? "NPC",
      subtitle: caption || selectedNpc?.details?.roleTitle,
      imageUrl: url,
      triggeredBy: user.uid,
    });
    pushToast({ title: "Imagem projetada no Spotlight", variant: "success" });
  };

  const toggleBlock = (key: string) => {
    setOpenBlocks((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const isPartialOnly =
    !isCreating && selectedNpc && !isStoryteller && selectedNpc.details === null;

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-3 py-4 sm:px-6 sm:py-6">
      <PageHeroHeader
        title="Personagens & NPCs"
        subtitle="Perfis completos com Névoa de Guerra em 3 estados, galeria, blocos modulares e linhagens."
        actions={
          isStoryteller && (
            <button
              type="button"
              onClick={startNew}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 text-xs font-semibold text-white shadow-sm hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Novo NPC
            </button>
          )
        }
      />

      <WorldSplitWorkspace
        hasSelection={Boolean(selectedNpc) || isCreating}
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
                placeholder="Buscar NPC, título ou #tag..."
                className="w-full bg-transparent text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
              />
            </div>

            {isStoryteller && (
              <div className="grid grid-cols-4 gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-1 text-[10px] font-semibold">
                {(
                  [
                    ["all", "Todos"],
                    ["revealed", "Visíveis"],
                    ["partial", "Parcial"],
                    ["hidden", "Ocultos"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setVisFilter(key)}
                    className={`rounded-lg py-1.5 transition ${
                      visFilter === key
                        ? "bg-[var(--accent)] text-white"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}

            {filteredNpcs.length === 0 ? (
              <p className="p-4 text-center text-xs text-[var(--text-muted)]">
                Nenhum NPC encontrado.
              </p>
            ) : (
              <div className="space-y-1">
                {filteredNpcs.map((npc) => {
                  const active = !isCreating && selectedId === npc.id;
                  return (
                    <button
                      key={npc.id}
                      type="button"
                      onClick={() => {
                        setIsCreating(false);
                        setSelectedId(npc.id);
                        setEditMode(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition ${
                        active
                          ? "border border-[var(--accent)] bg-[var(--accent)]/15"
                          : "hover:bg-[var(--bg-raised)]"
                      }`}
                    >
                      {npc.avatarUrl ? (
                        <img
                          src={npc.avatarUrl}
                          alt={npc.name}
                          className={`h-9 w-9 shrink-0 rounded-full object-cover ${
                            npc.status === "dead" ? "grayscale" : ""
                          }`}
                        />
                      ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-raised)] text-xs font-bold text-[var(--text-primary)]">
                          {npc.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                          {npc.name}
                        </p>
                        <p className="truncate text-[10px] text-[var(--text-muted)]">
                          {npc.details?.roleTitle || STATUS_LABELS[npc.status]}
                        </p>
                      </div>
                      <FogSeal state={npc.visibilityState} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        }
        detail={
          !selectedNpc && !isCreating ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center text-center">
              <Users className="h-10 w-10 text-[var(--text-muted)]" />
              <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                Selecione um NPC
              </h3>
              <p className="mt-1 max-w-sm text-xs text-[var(--text-secondary)]">
                Consulte biografia, aparência, motivações, galeria e conexões na árvore.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <EntityCoverHeader
                title={isCreating ? draft.name || "Novo NPC" : selectedNpc!.name}
                subtitle={
                  isPartialOnly
                    ? `${STATUS_LABELS[selectedNpc!.status]} · ${REL_LABELS[selectedNpc!.relationship]}`
                    : draft.roleTitle || draft.affiliation || STATUS_LABELS[draft.status]
                }
                coverUrl={isPartialOnly ? null : draft.coverUrl}
                avatarUrl={draft.avatarUrl}
                avatarFallback={draft.name || "N"}
                tags={
                  isPartialOnly
                    ? []
                    : draft.tagsText
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean)
                }
                badges={<FogSeal state={draft.visibilityState} />}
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
                extraActions={
                  isStoryteller && selectedNpc && !editMode ? (
                    <select
                      value={selectedNpc.visibilityState}
                      onChange={async (e) => {
                        const nextVis = e.target.value as NpcVisibilityState;
                        await setNpcVisibility(campaign.id, selectedNpc.id, nextVis);
                        pushToast({ title: "Visibilidade atualizada", variant: "info" });
                      }}
                      className="min-h-[36px] rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] outline-none"
                    >
                      <option value="hidden">Oculto</option>
                      <option value="partial">Parcial (???)</option>
                      <option value="revealed">Revelado</option>
                    </select>
                  ) : undefined
                }
                onSpotlight={
                  isStoryteller && selectedNpc && user
                    ? async () => {
                        await publishSpotlight(campaign.id, {
                          kind: "npc",
                          title: selectedNpc.name,
                          subtitle: selectedNpc.details?.roleTitle || undefined,
                          imageUrl: selectedNpc.avatarUrl ?? selectedNpc.details?.coverUrl,
                          body: selectedNpc.details?.publicBio,
                          triggeredBy: user.uid,
                        });
                        pushToast({ title: "NPC enviado para Spotlight", variant: "success" });
                      }
                    : undefined
                }
                onDelete={selectedNpc && isStoryteller ? handleDelete : undefined}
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
                        Título / Função
                      </span>
                      <input
                        type="text"
                        maxLength={120}
                        value={draft.roleTitle}
                        onChange={(e) => setDraft({ ...draft, roleTitle: e.target.value })}
                        placeholder="Ex: Xerife de São Paulo"
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                      />
                    </label>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Névoa de Guerra
                      </span>
                      <select
                        value={draft.visibilityState}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            visibilityState: e.target.value as NpcVisibilityState,
                          })
                        }
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none"
                      >
                        <option value="hidden">Oculto</option>
                        <option value="partial">Parcial (???)</option>
                        <option value="revealed">Revelado</option>
                      </select>
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Status
                      </span>
                      <select
                        value={draft.status}
                        onChange={(e) =>
                          setDraft({ ...draft, status: e.target.value as NpcLifeStatus })
                        }
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none"
                      >
                        {Object.entries(STATUS_LABELS).map(([k, label]) => (
                          <option key={k} value={k}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Relação com a Mesa
                      </span>
                      <select
                        value={draft.relationship}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            relationship: e.target.value as NpcRelationship,
                          })
                        }
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none"
                      >
                        {Object.entries(REL_LABELS).map(([k, label]) => (
                          <option key={k} value={k}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <ImageUpload
                      value={draft.avatarUrl}
                      onChange={(url) => setDraft({ ...draft, avatarUrl: url })}
                      label="Retrato (1:1)"
                      aspect={1}
                    />
                    <ImageUpload
                      value={draft.coverUrl}
                      onChange={(url) => setDraft({ ...draft, coverUrl: url })}
                      label="Banner de Capa (16:9)"
                      aspect={16 / 9}
                    />
                  </div>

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
                          isVisible: draft.visibilityState !== "hidden",
                        });
                        pushToast({
                          title: `${sysLabels.groupLabel} "${name}" criada`,
                          variant: "success",
                        });
                        return id;
                      }}
                    />

                    <EntityLinkPicker
                      label="Local Principal / Refúgio"
                      options={locations.map((l) => ({
                        id: l.id,
                        label: l.name,
                        subtitle: l.district,
                      }))}
                      selectedIds={draft.locationId ? [draft.locationId] : []}
                      onChange={(ids) => setDraft({ ...draft, locationId: ids[0] ?? null })}
                      onQuickCreate={async (name) => {
                        const id = await createLocation(campaign.id, {
                          name,
                          district: "",
                          imageUrl: null,
                          factionId: draft.factionId,
                          controllerNpcId: selectedNpc?.id ?? null,
                          rules: "",
                          description: "",
                          isVisible: draft.visibilityState !== "hidden",
                        });
                        pushToast({ title: `Local "${name}" criado`, variant: "success" });
                        return id;
                      }}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <EntityLinkPicker
                      label={`${sysLabels.groupLabel} (Secundárias)`}
                      multiple
                      options={factions
                        .filter((f) => f.id !== draft.factionId)
                        .map((f) => ({ id: f.id, label: f.name }))}
                      selectedIds={draft.secondaryFactionIds}
                      onChange={(ids) => setDraft({ ...draft, secondaryFactionIds: ids })}
                    />

                    <EntityLinkPicker
                      label="Locais Frequentados"
                      multiple
                      options={locations
                        .filter((l) => l.id !== draft.locationId)
                        .map((l) => ({ id: l.id, label: l.name, subtitle: l.district }))}
                      selectedIds={draft.frequentLocationIds}
                      onChange={(ids) => setDraft({ ...draft, frequentLocationIds: ids })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-xs font-medium text-[var(--text-secondary)]">
                      Biografia & Histórico
                    </span>
                    <RichWikiEditor
                      value={draft.publicBio}
                      onChange={(val) => setDraft({ ...draft, publicBio: val })}
                      targets={mentionTargets}
                      rows={6}
                    />
                  </div>

                  {/* Progressive Disclosure Optional Sections */}
                  <div className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--bg-raised)]/30 p-3">
                    <p className="text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                      Blocos Opcionais
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          ["quote", "+ Citação"],
                          ["appearance", "+ Aparência"],
                          ["personality", "+ Personalidade & Voz"],
                          ["motivations", "+ Motivações"],
                          ["quickStats", "+ Ficha Rápida"],
                          ["gallery", "+ Galeria"],
                        ] as const
                      ).map(([key, label]) => {
                        const active = openBlocks.has(key);
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => toggleBlock(key)}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                              active
                                ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]"
                                : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>

                    {openBlocks.has("quote") && (
                      <label className="block space-y-1 pt-2">
                        <span className="text-xs font-medium text-[var(--text-secondary)]">
                          Frase Marcante / Epígrafe
                        </span>
                        <input
                          type="text"
                          maxLength={400}
                          value={draft.quote}
                          onChange={(e) => setDraft({ ...draft, quote: e.target.value })}
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none"
                        />
                      </label>
                    )}

                    {openBlocks.has("appearance") && (
                      <label className="block space-y-1 pt-2">
                        <span className="text-xs font-medium text-[var(--text-secondary)]">
                          Aparência
                        </span>
                        <textarea
                          rows={3}
                          maxLength={5000}
                          value={draft.appearance}
                          onChange={(e) => setDraft({ ...draft, appearance: e.target.value })}
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3 text-sm text-[var(--text-primary)] outline-none"
                        />
                      </label>
                    )}

                    {openBlocks.has("personality") && (
                      <label className="block space-y-1 pt-2">
                        <span className="text-xs font-medium text-[var(--text-secondary)]">
                          Personalidade, Trejeitos & Voz
                        </span>
                        <textarea
                          rows={3}
                          maxLength={5000}
                          value={draft.personality}
                          onChange={(e) => setDraft({ ...draft, personality: e.target.value })}
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3 text-sm text-[var(--text-primary)] outline-none"
                        />
                      </label>
                    )}

                    {openBlocks.has("motivations") && (
                      <label className="block space-y-1 pt-2">
                        <span className="text-xs font-medium text-[var(--text-secondary)]">
                          Motivações & Medos
                        </span>
                        <textarea
                          rows={3}
                          maxLength={5000}
                          value={draft.motivations}
                          onChange={(e) => setDraft({ ...draft, motivations: e.target.value })}
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3 text-sm text-[var(--text-primary)] outline-none"
                        />
                      </label>
                    )}

                    {openBlocks.has("quickStats") && (
                      <label className="block space-y-1 pt-2">
                        <span className="text-xs font-medium text-[var(--text-secondary)]">
                          Ficha Rápida de Combate / Paradas
                        </span>
                        <textarea
                          rows={3}
                          maxLength={4000}
                          value={draft.quickStats}
                          onChange={(e) => setDraft({ ...draft, quickStats: e.target.value })}
                          placeholder="Ex: Parada Social 8, Físico 6, Dominação 3, Presença 2"
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3 text-sm text-[var(--text-primary)] outline-none"
                        />
                      </label>
                    )}

                    {openBlocks.has("gallery") && (
                      <div className="pt-2">
                        <EntityGallery
                          images={draft.gallery}
                          editMode={true}
                          onChange={(gallery) => setDraft({ ...draft, gallery })}
                        />
                      </div>
                    )}
                  </div>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">
                      Tags (separadas por vírgula)
                    </span>
                    <input
                      type="text"
                      value={draft.tagsText}
                      onChange={(e) => setDraft({ ...draft, tagsText: e.target.value })}
                      placeholder="ventrue, xerife, camarilla"
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none"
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
                      {saving ? "Salvando..." : "Salvar NPC"}
                    </button>
                  </div>
                </form>
              ) : isPartialOnly ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--bg-raised)]/40 p-8 text-center">
                  <Lock className="h-8 w-8 text-[var(--text-muted)]" />
                  <p className="mt-2 text-sm font-semibold text-[var(--text-primary)]">
                    Informações ainda ocultas na Névoa de Guerra
                  </p>
                  <p className="mt-1 max-w-sm text-xs text-[var(--text-secondary)]">
                    Seu personagem conhece apenas o rosto e a existência deste indivíduo.
                  </p>
                </div>
              ) : (
                selectedNpc && (
                  <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
                    <div className="space-y-5">
                      {selectedNpc.details?.quote && (
                        <blockquote className="flex items-start gap-2.5 rounded-xl border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-4 py-3 text-sm text-[var(--text-primary)] italic">
                          <Quote className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                          <span>&ldquo;{selectedNpc.details.quote}&rdquo;</span>
                        </blockquote>
                      )}

                      <MentionText
                        text={selectedNpc.details?.publicBio ?? ""}
                        targets={mentionTargets}
                        onSpotlightImage={isStoryteller ? handleSpotlightImage : undefined}
                      />

                      {selectedNpc.details?.appearance && (
                        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-raised)]/40 p-4">
                          <h4 className="mb-1 text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                            Aparência
                          </h4>
                          <MentionText text={selectedNpc.details.appearance} targets={mentionTargets} />
                        </div>
                      )}

                      {selectedNpc.details?.personality && (
                        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-raised)]/40 p-4">
                          <h4 className="mb-1 text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                            Personalidade & Voz
                          </h4>
                          <MentionText text={selectedNpc.details.personality} targets={mentionTargets} />
                        </div>
                      )}

                      {selectedNpc.details?.motivations && (
                        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-raised)]/40 p-4">
                          <h4 className="mb-1 text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                            Motivações
                          </h4>
                          <MentionText text={selectedNpc.details.motivations} targets={mentionTargets} />
                        </div>
                      )}

                      {selectedNpc.details?.quickStats && (
                        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-raised)]/40 p-4">
                          <h4 className="mb-1 text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                            Ficha Rápida
                          </h4>
                          <p className="whitespace-pre-wrap text-sm text-[var(--text-primary)]">
                            {selectedNpc.details.quickStats}
                          </p>
                        </div>
                      )}

                      <EntityGallery
                        images={selectedNpc.details?.gallery ?? []}
                        editMode={false}
                        onSpotlightImage={isStoryteller ? handleSpotlightImage : undefined}
                      />

                      {isStoryteller && (
                        <SecretNotesPanel
                          campaignId={campaign.id}
                          entityType="npc"
                          entityId={selectedNpc.id}
                          entityTitle={selectedNpc.name}
                        />
                      )}
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-raised)]/40 p-4 text-xs">
                        <h3 className="font-bold tracking-wider text-[var(--text-muted)] uppercase">
                          Resumo
                        </h3>
                        <div className="flex justify-between">
                          <span className="text-[var(--text-muted)]">Status</span>
                          <span className="font-semibold text-[var(--text-primary)]">
                            {STATUS_LABELS[selectedNpc.status]}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[var(--text-muted)]">Relação</span>
                          <span className="font-semibold text-[var(--text-primary)]">
                            {REL_LABELS[selectedNpc.relationship]}
                          </span>
                        </div>

                        {selectedNpc.details?.factionId &&
                          factionById.get(selectedNpc.details.factionId) && (
                            <div>
                              <span className="text-[11px] text-[var(--text-muted)]">
                                {sysLabels.groupLabel}
                              </span>
                              <Link
                                href={`/c/${campaign.id}/factions?select=${selectedNpc.details.factionId}`}
                                className="mt-0.5 flex items-center gap-1.5 font-semibold text-[var(--accent)] hover:underline"
                              >
                                <Building2 className="h-3.5 w-3.5" />
                                {factionById.get(selectedNpc.details.factionId)!.name}
                              </Link>
                            </div>
                          )}

                        {selectedNpc.details?.locationId &&
                          locationById.get(selectedNpc.details.locationId) && (
                            <div>
                              <span className="text-[11px] text-[var(--text-muted)]">
                                Local Principal
                              </span>
                              <Link
                                href={`/c/${campaign.id}/locations?select=${selectedNpc.details.locationId}`}
                                className="mt-0.5 flex items-center gap-1.5 font-semibold text-[var(--accent)] hover:underline"
                              >
                                <MapPin className="h-3.5 w-3.5" />
                                {locationById.get(selectedNpc.details.locationId)!.name}
                              </Link>
                            </div>
                          )}

                        {(selectedNpc.details?.frequentLocationIds ?? []).length > 0 && (
                          <div>
                            <span className="text-[11px] text-[var(--text-muted)]">
                              Locais Frequentados
                            </span>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                              {selectedNpc.details!.frequentLocationIds!.map((lid) => {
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
                      </div>

                      <BacklinksPanel
                        campaignId={campaign.id}
                        mentions={backlinks}
                        trees={treeRefs}
                      />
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
