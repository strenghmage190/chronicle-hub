"use client";

import {
  Building2,
  Eye,
  EyeOff,
  HelpCircle,
  Link2,
  Lock,
  MapPin,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionText } from "@/components/wiki/MentionText";
import { MentionTextarea } from "@/components/wiki/MentionTextarea";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  createNpc,
  deleteNpc,
  setNpcVisibility,
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
  updateNpc,
} from "@/lib/firebase/wiki";
import { getSystemWikiLabels } from "@/lib/systems/catalog";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
  NpcLifeStatus,
  NpcRelationship,
  NpcVisibilityState,
} from "@/lib/v5/types";
import {
  buildCampaignMentionTargets,
  extractMentionedTargets,
} from "@/lib/wiki/mentions";

const RELATION_META: Record<
  NpcRelationship,
  { label: string; badgeClass: string }
> = {
  ally: {
    label: "Aliado",
    badgeClass: "border-emerald-700/60 bg-emerald-950/60 text-emerald-200",
  },
  neutral: {
    label: "Neutro",
    badgeClass: "border-zinc-600 bg-zinc-800 text-zinc-200",
  },
  hostile: {
    label: "Hostil",
    badgeClass: "border-red-700/60 bg-red-950/60 text-red-200",
  },
  unknown: {
    label: "Desconhecido",
    badgeClass: "border-violet-700/50 bg-violet-950/60 text-violet-200",
  },
};

export function NpcsHub() {
  const { campaign, isStoryteller } = useCampaign();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();

  const wikiLabels = getSystemWikiLabels(campaign.system ?? "vtm_v5");

  const STATUS_LABEL: Record<NpcLifeStatus, string> = {
    alive: "Vivo",
    dead: "Morto",
    missing: "Desaparecido",
    torpor: wikiLabels.incapacitatedLabel,
  };

  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filterRel, setFilterRel] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterFaction, setFilterFaction] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Create / Edit Modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingNpc, setEditingNpc] = useState<NpcComposite | null>(null);
  const [name, setName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [visibilityState, setVisibilityState] = useState<NpcVisibilityState>("hidden");
  const [status, setStatus] = useState<NpcLifeStatus>("alive");
  const [relationship, setRelationship] = useState<NpcRelationship>("unknown");
  const [roleTitle, setRoleTitle] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [factionId, setFactionId] = useState<string>("");
  const [locationId, setLocationId] = useState<string>("");
  const [publicBio, setPublicBio] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    const unsubNpcs = subscribeCampaignNpcs(
      campaign.id,
      isStoryteller,
      (list) => {
        setNpcs(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar NPCs",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
    const unsubFactions = subscribeCampaignFactions(campaign.id, isStoryteller, setFactions);
    const unsubLocations = subscribeCampaignLocations(campaign.id, isStoryteller, setLocations);

    return () => {
      unsubNpcs();
      unsubFactions();
      unsubLocations();
    };
  }, [campaign.id, isStoryteller, pushToast]);

  const querySelected = searchParams.get("selected");
  useEffect(() => {
    if (querySelected) {
      setSelectedId(querySelected);
    }
  }, [querySelected]);

  const factionMap = useMemo(
    () => new Map(factions.map((f) => [f.id, f])),
    [factions]
  );
  const locationMap = useMemo(
    () => new Map(locations.map((l) => [l.id, l])),
    [locations]
  );
  const mentionTargets = useMemo(
    () => buildCampaignMentionTargets(campaign.id, npcs, factions, locations),
    [campaign.id, npcs, factions, locations]
  );

  const filteredNpcs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return npcs.filter((n) => {
      if (filterRel !== "all" && n.relationship !== filterRel) return false;
      if (filterStatus !== "all" && n.status !== filterStatus) return false;
      if (filterFaction !== "all" && n.details?.factionId !== filterFaction) return false;
      if (!q) return true;
      return (
        n.name.toLowerCase().includes(q) ||
        (n.details?.roleTitle ?? "").toLowerCase().includes(q) ||
        (n.details?.affiliation ?? "").toLowerCase().includes(q)
      );
    });
  }, [npcs, search, filterRel, filterStatus, filterFaction]);

  const selectedNpc = useMemo(() => {
    if (filteredNpcs.length === 0) return null;
    return (
      filteredNpcs.find((n) => n.id === selectedId) ??
      npcs.find((n) => n.id === selectedId) ??
      filteredNpcs[0]
    );
  }, [filteredNpcs, npcs, selectedId]);

  const openCreateModal = () => {
    setEditingNpc(null);
    setName("");
    setAvatarUrl(null);
    setVisibilityState("hidden");
    setStatus("alive");
    setRelationship("unknown");
    setRoleTitle("");
    setAffiliation("");
    setFactionId("");
    setLocationId("");
    setPublicBio("");
    setEditorOpen(true);
  };

  const openEditModal = (npc: NpcComposite) => {
    setEditingNpc(npc);
    setName(npc.name);
    setAvatarUrl(npc.avatarUrl);
    setVisibilityState(npc.visibilityState);
    setStatus(npc.status);
    setRelationship(npc.relationship);
    setRoleTitle(npc.details?.roleTitle ?? "");
    setAffiliation(npc.details?.affiliation ?? "");
    setFactionId(npc.details?.factionId ?? "");
    setLocationId(npc.details?.locationId ?? "");
    setPublicBio(npc.details?.publicBio ?? "");
    setEditorOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!isStoryteller) return;
    setSaving(true);
    try {
      if (editingNpc) {
        await updateNpc(
          campaign.id,
          editingNpc.id,
          { name, avatarUrl, visibilityState, status, relationship },
          {
            roleTitle,
            affiliation,
            factionId: factionId || null,
            locationId: locationId || null,
            publicBio,
          }
        );
        pushToast({ title: "NPC atualizado!", variant: "success" });
      } else {
        const createdId = await createNpc(campaign.id, {
          name,
          avatarUrl,
          visibilityState,
          status,
          relationship,
          roleTitle,
          affiliation,
          factionId: factionId || null,
          locationId: locationId || null,
          publicBio,
        });
        setSelectedId(createdId);
        pushToast({ title: "NPC criado!", variant: "success" });
      }
      setEditorOpen(false);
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

  const handleDelete = async (npc: NpcComposite) => {
    if (!isStoryteller || !window.confirm(`Excluir o NPC "${npc.name}"?`)) return;
    try {
      await deleteNpc(campaign.id, npc.id);
      if (selectedId === npc.id) setSelectedId(null);
      pushToast({ title: "NPC excluído", variant: "info" });
    } catch (err) {
      pushToast({
        title: "Erro ao excluir",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const activeIsPartialForPlayer =
    Boolean(selectedNpc) && !isStoryteller && selectedNpc?.visibilityState === "partial";

  const activeFaction =
    selectedNpc && !activeIsPartialForPlayer && selectedNpc.details?.factionId
      ? factionMap.get(selectedNpc.details.factionId)
      : undefined;
  const activeLocation =
    selectedNpc && !activeIsPartialForPlayer && selectedNpc.details?.locationId
      ? locationMap.get(selectedNpc.details.locationId)
      : undefined;

  const controlledLocations = useMemo(() => {
    if (!selectedNpc || activeIsPartialForPlayer) return [];
    return locations.filter((l) => l.controllerNpcId === selectedNpc.id);
  }, [locations, selectedNpc, activeIsPartialForPlayer]);

  const bioMentions = useMemo(() => {
    if (!selectedNpc || activeIsPartialForPlayer) return [];
    return extractMentionedTargets(selectedNpc.details?.publicBio ?? "", mentionTargets);
  }, [selectedNpc, activeIsPartialForPlayer, mentionTargets]);

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            Acervo de NPCs
          </h1>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            {isStoryteller
              ? "Split-View com Infobox lateral, @menções e Névoa de Guerra em 3 estados."
              : "Personagens conhecidos pela mesa."}
          </p>
        </div>

        {isStoryteller ? (
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-lg"
          >
            <Plus className="h-4 w-4" />
            Novo NPC
          </button>
        ) : null}
      </div>

      {/* Split-View Workspace */}
      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        {/* Left Tree / Filter Drawer */}
        <aside className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/95 p-3.5 lg:max-h-[calc(100vh-11rem)]">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar NPC..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] py-2 pr-3 pl-9 text-xs text-[var(--text-primary)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <select
              value={filterRel}
              onChange={(e) => setFilterRel(e.target.value)}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1.5 text-[11px] text-[var(--text-secondary)]"
            >
              <option value="all">Relação: Todas</option>
              <option value="ally">Aliado</option>
              <option value="neutral">Neutro</option>
              <option value="hostile">Hostil</option>
              <option value="unknown">Desconhecido</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1.5 text-[11px] text-[var(--text-secondary)]"
            >
              <option value="all">Status: Todos</option>
              <option value="alive">Vivo</option>
              <option value="dead">Morto</option>
              <option value="missing">Desaparecido</option>
              <option value="torpor">{wikiLabels.incapacitatedLabel}</option>
            </select>
          </div>

          {factions.length > 0 ? (
            <select
              value={filterFaction}
              onChange={(e) => setFilterFaction(e.target.value)}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1.5 text-[11px] text-[var(--text-secondary)]"
            >
              <option value="all">{wikiLabels.groupLabel}: Todas</option>
              {factions.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          ) : null}

          <div className="flex-1 space-y-1.5 overflow-y-auto pr-0.5">
            {loading ? (
              [1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--bg-base)]"
                />
              ))
            ) : filteredNpcs.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                Nenhum NPC encontrado.
              </p>
            ) : (
              filteredNpcs.map((npc) => {
                const isSelected = selectedNpc?.id === npc.id;
                const relMeta = RELATION_META[npc.relationship];
                const isPartial = !isStoryteller && npc.visibilityState === "partial";
                return (
                  <button
                    key={npc.id}
                    type="button"
                    onClick={() => setSelectedId(npc.id)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left transition",
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] shadow-inner"
                        : "border-transparent bg-[var(--bg-base)]/60 hover:border-[var(--border)]",
                      npc.visibilityState === "hidden" && "border-dashed opacity-75"
                    )}
                  >
                    {npc.avatarUrl ? (
                      <img
                        src={npc.avatarUrl}
                        alt={npc.name}
                        className="h-10 w-10 shrink-0 rounded-lg border border-[var(--border)] object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] font-display text-sm font-bold text-[var(--text-primary)]">
                        {npc.name.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                          {npc.name}
                        </span>
                        {isStoryteller ? (
                          npc.visibilityState === "hidden" ? (
                            <EyeOff className="h-3 w-3 shrink-0 text-zinc-500" />
                          ) : npc.visibilityState === "partial" ? (
                            <HelpCircle className="h-3 w-3 shrink-0 text-amber-400" />
                          ) : (
                            <Eye className="h-3 w-3 shrink-0 text-emerald-400" />
                          )
                        ) : null}
                      </div>
                      <p className="truncate text-[11px] text-[var(--text-muted)]">
                        {isPartial
                          ? "[CONFIDENCIAL / ???]"
                          : npc.details?.roleTitle ||
                            npc.details?.affiliation ||
                            relMeta.label}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Workspace: 2-Column Article + Lateral Infobox */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/95 p-5 shadow-xl">
          {!selectedNpc ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center text-center">
              <Users className="mb-3 h-10 w-10 text-[var(--text-muted)]" />
              <p className="font-display text-lg text-[var(--text-primary)]">
                Nenhum NPC selecionado
              </p>
              <p className="mt-1 max-w-md text-xs text-[var(--text-muted)]">
                {isStoryteller
                  ? "Selecione um NPC à esquerda ou crie um novo personagem para gerenciar sua ficha de conhecimento e segredos."
                  : "Quando vocês encontrarem personagens na história, eles aparecerão aqui."}
              </p>
            </div>
          ) : (
            <div className="grid gap-6 xl:grid-cols-[1fr_290px]">
              {/* Main Article Column */}
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                        {selectedNpc.name}
                      </h2>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[10px] font-semibold",
                          RELATION_META[selectedNpc.relationship].badgeClass
                        )}
                      >
                        {RELATION_META[selectedNpc.relationship].label}
                      </span>
                      <span className="rounded-full border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-0.5 text-[10px] text-[var(--text-secondary)]">
                        {STATUS_LABEL[selectedNpc.status]}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {activeIsPartialForPlayer
                        ? "[CONFIDENCIAL / ???]"
                        : [selectedNpc.details?.roleTitle, selectedNpc.details?.affiliation]
                            .filter(Boolean)
                            .join(" · ") || "Sem título ou afiliação pública"}
                    </p>
                  </div>

                  {isStoryteller ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(selectedNpc)}
                        className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(selectedNpc)}
                        className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] p-1.5 text-[var(--text-muted)] hover:text-red-400"
                        title="Excluir NPC"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ) : null}
                </div>

                {/* Storyteller 3-State Fog of War Bar */}
                {isStoryteller ? (
                  <div className="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/80 p-3">
                    <span className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                      Névoa de Guerra (Visibilidade no Servidor)
                    </span>
                    <div className="grid grid-cols-3 gap-1.5 text-xs font-semibold">
                      {(
                        [
                          { id: "hidden", label: "Oculto", icon: EyeOff },
                          { id: "partial", label: "Parcial ???", icon: HelpCircle },
                          { id: "revealed", label: "Revelado", icon: Eye },
                        ] as const
                      ).map((opt) => {
                        const Icon = opt.icon;
                        const active = selectedNpc.visibilityState === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              void setNpcVisibility(campaign.id, selectedNpc.id, opt.id)
                            }
                            className={cn(
                              "inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 transition",
                              active
                                ? opt.id === "hidden"
                                  ? "bg-zinc-800 text-zinc-100"
                                  : opt.id === "partial"
                                    ? "bg-amber-950 text-amber-200"
                                    : "bg-emerald-950 text-emerald-200"
                                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            )}
                          >
                            <Icon className="h-3.5 w-3.5" />
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {/* Body Content vs Confidential Partial Lock */}
                {activeIsPartialForPlayer ? (
                  <div className="rounded-xl border border-amber-700/50 bg-amber-950/30 p-5 text-sm text-amber-100">
                    <p className="flex items-center gap-2 font-semibold">
                      <Lock className="h-4 w-4 text-amber-300" />
                      [CONFIDENCIAL / ???]
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-amber-200/80">
                      Este personagem foi visto pela mesa, mas sua ocupação, afiliação,
                      conexões e história continuam protegidas sob Névoa de Guerra no
                      servidor.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div>
                      <h3 className="mb-2 text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                        Dossiê & História Pública
                      </h3>
                      <MentionText
                        text={selectedNpc.details?.publicBio ?? ""}
                        targets={mentionTargets}
                        emptyFallback="Nenhuma descrição pública registrada."
                      />
                    </div>

                    {/* Automatic Backlinks & @Mentions */}
                    {controlledLocations.length > 0 || bioMentions.length > 0 ? (
                      <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/60 p-3.5">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                          <Link2 className="h-3.5 w-3.5" /> Conexões & Backlinks
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {controlledLocations.map((loc) => (
                            <Link
                              key={loc.id}
                              href={`/c/${campaign.id}/locations?selected=${encodeURIComponent(loc.id)}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-cyan-700/50 bg-cyan-950/40 px-2.5 py-1 text-xs text-cyan-200 hover:border-cyan-500"
                            >
                              <MapPin className="h-3 w-3" /> Controla: {loc.name}
                            </Link>
                          ))}
                          {bioMentions.map((m) => (
                            <Link
                              key={`${m.type}-${m.id}`}
                              href={m.href}
                              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)]"
                            >
                              @{m.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}

                {isStoryteller ? (
                  <SecretNotesPanel
                    campaignId={campaign.id}
                    entityType="npc"
                    entityId={selectedNpc.id}
                    entityTitle={selectedNpc.name}
                  />
                ) : null}
              </div>

              {/* Lateral Infobox */}
              <aside className="h-fit space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-base)]/90 p-4">
                {selectedNpc.avatarUrl ? (
                  <img
                    src={selectedNpc.avatarUrl}
                    alt={selectedNpc.name}
                    className="aspect-square w-full rounded-xl border border-[var(--border)] object-cover"
                  />
                ) : (
                  <div className="flex aspect-square w-full items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] font-display text-5xl font-bold text-[var(--accent-muted)]">
                    {selectedNpc.name.slice(0, 1).toUpperCase()}
                  </div>
                )}

                <div className="space-y-2.5 border-t border-[var(--border)] pt-3 text-xs">
                  <InfoboxRow label="Status" value={STATUS_LABEL[selectedNpc.status]} />
                  <InfoboxRow
                    label="Relação"
                    value={RELATION_META[selectedNpc.relationship].label}
                  />
                  <InfoboxRow
                    label="Cargo / Título"
                    value={
                      activeIsPartialForPlayer
                        ? "[CONFIDENCIAL / ???]"
                        : selectedNpc.details?.roleTitle || "—"
                    }
                  />
                  <InfoboxRow
                    label={wikiLabels.affiliationLabel}
                    value={
                      activeIsPartialForPlayer
                        ? "[CONFIDENCIAL / ???]"
                        : selectedNpc.details?.affiliation || "—"
                    }
                  />

                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[var(--text-muted)]">{wikiLabels.groupLabel}:</span>
                    {activeIsPartialForPlayer ? (
                      <span className="font-mono-num text-amber-300">[CONFIDENCIAL / ???]</span>
                    ) : activeFaction ? (
                      <Link
                        href={`/c/${campaign.id}/factions?selected=${encodeURIComponent(activeFaction.id)}`}
                        className="inline-flex items-center gap-1 text-right font-semibold text-amber-300 hover:underline"
                      >
                        <Building2 className="h-3 w-3 shrink-0" />
                        {activeFaction.name}
                      </Link>
                    ) : (
                      <span className="text-[var(--text-secondary)]">—</span>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[var(--text-muted)]">{wikiLabels.locationLabel}:</span>
                    {activeIsPartialForPlayer ? (
                      <span className="font-mono-num text-amber-300">[CONFIDENCIAL / ???]</span>
                    ) : activeLocation ? (
                      <Link
                        href={`/c/${campaign.id}/locations?selected=${encodeURIComponent(activeLocation.id)}`}
                        className="inline-flex items-center gap-1 text-right font-semibold text-cyan-300 hover:underline"
                      >
                        <MapPin className="h-3 w-3 shrink-0" />
                        {activeLocation.name}
                      </Link>
                    ) : (
                      <span className="text-[var(--text-secondary)]">—</span>
                    )}
                  </div>
                </div>
              </aside>
            </div>
          )}
        </section>
      </div>

      {/* Create / Edit NPC Modal (Storyteller) */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingNpc ? `Editar ${editingNpc.name}` : "Novo NPC"}
        subtitle="Configure os dados públicos, Infobox e Névoa de Guerra."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Nome</label>
              <input
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Visibilidade</label>
              <select
                value={visibilityState}
                onChange={(e) => setVisibilityState(e.target.value as NpcVisibilityState)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              >
                <option value="hidden">Oculto (apenas Mestre)</option>
                <option value="partial">Parcial (só Foto + Nome + Status)</option>
                <option value="revealed">Totalmente Revelado</option>
              </select>
            </div>
          </div>

          <ImageUpload
            label="Foto / Retrato (opcional)"
            value={avatarUrl}
            onChange={setAvatarUrl}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as NpcLifeStatus)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              >
                <option value="alive">Vivo</option>
                <option value="dead">Morto</option>
                <option value="missing">Desaparecido</option>
                <option value="torpor">{wikiLabels.incapacitatedLabel}</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Relação com o Grupo</label>
              <select
                value={relationship}
                onChange={(e) => setRelationship(e.target.value as NpcRelationship)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              >
                <option value="unknown">Desconhecido</option>
                <option value="ally">Aliado</option>
                <option value="neutral">Neutro</option>
                <option value="hostile">Hostil</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Título / Cargo</label>
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder={wikiLabels.rolePlaceholder}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">
                {wikiLabels.affiliationLabel}
              </label>
              <input
                type="text"
                value={affiliation}
                onChange={(e) => setAffiliation(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">
                {wikiLabels.groupLabel}
              </label>
              <select
                value={factionId}
                onChange={(e) => setFactionId(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              >
                <option value="">Nenhuma</option>
                {factions.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">
                {wikiLabels.locationLabel}
              </label>
              <select
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              >
                <option value="">Nenhum</option>
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-zinc-300">
              História / Descrição Pública (use @ para vincular)
            </label>
            <MentionTextarea
              rows={4}
              value={publicBio}
              onChange={setPublicBio}
              targets={mentionTargets}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="rounded-xl border border-[#2a2a2e] px-4 py-2 text-sm text-zinc-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="btn-accent rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar NPC"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function InfoboxRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <span className="text-[var(--text-muted)]">{label}:</span>
      <span className="text-right font-medium text-[var(--text-primary)]">{value}</span>
    </div>
  );
}
