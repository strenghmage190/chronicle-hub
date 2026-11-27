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
  Radio,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { CampaignHero, FogSeal, Portrait, RpgPanel, type FogState } from "@/components/rpg";
import { DetailDrawer, InfoboxRow } from "@/components/ui/DetailDrawer";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionText } from "@/components/wiki/MentionText";
import { MentionTextarea } from "@/components/wiki/MentionTextarea";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { publishSpotlight } from "@/lib/firebase/live";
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

const RELATION_COLOR: Record<NpcRelationship, string> = {
  ally: "#34d399",
  neutral: "#a1a1aa",
  hostile: "#f87171",
  unknown: "#a78bfa",
};

export function NpcsHub() {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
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
    if (!selectedId) return null;
    return npcs.find((n) => n.id === selectedId) ?? null;
  }, [npcs, selectedId]);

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

  const selectedFogState: FogState = selectedNpc?.visibilityState ?? "hidden";

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-5 sm:px-6 sm:py-7">
      <CampaignHero
        title="Acervo de NPCs"
        epigraph={
          isStoryteller
            ? "Cada rosto da crônica, do aliado conhecido ao segredo que ainda dorme sob a Névoa de Guerra."
            : "Os personagens que a mesa já conheceu."
        }
        icon={<Users className="h-7 w-7" strokeWidth={1.5} />}
        stats={[
          { label: npcs.length === 1 ? "NPC" : "NPCs", value: npcs.length },
          { label: "Revelados", value: npcs.filter((n) => n.visibilityState === "revealed").length },
          { label: factions.length === 1 ? "Organização" : "Organizações", value: factions.length },
          { label: locations.length === 1 ? "Local" : "Locais", value: locations.length },
        ]}
        actions={
          isStoryteller ? (
            <button
              type="button"
              onClick={openCreateModal}
              className="btn-accent inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              Novo NPC
            </button>
          ) : null
        }
      />

      {/* Filter bar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative min-w-0 flex-1 sm:min-w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, cargo ou afiliação"
            aria-label="Buscar NPC"
            className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] pr-3 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
        {(
          [
            {
              value: filterRel,
              set: setFilterRel,
              label: "Relação",
              options: [
                ["all", "Todas as relações"],
                ["ally", "Aliado"],
                ["neutral", "Neutro"],
                ["hostile", "Hostil"],
                ["unknown", "Desconhecido"],
              ],
            },
            {
              value: filterStatus,
              set: setFilterStatus,
              label: "Status",
              options: [
                ["all", "Todos os status"],
                ["alive", "Vivo"],
                ["dead", "Morto"],
                ["missing", "Desaparecido"],
                ["torpor", wikiLabels.incapacitatedLabel],
              ],
            },
          ] as const
        ).map((f) => (
          <select
            key={f.label}
            value={f.value}
            onChange={(e) => f.set(e.target.value)}
            aria-label={f.label}
            className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
          >
            {f.options.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        ))}
        {factions.length > 0 ? (
          <select
            value={filterFaction}
            onChange={(e) => setFilterFaction(e.target.value)}
            aria-label={wikiLabels.groupLabel}
            className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="all">{wikiLabels.groupLabel}: todas</option>
            {factions.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      {/* Dossier card grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]" />
          ))}
        </div>
      ) : filteredNpcs.length === 0 ? (
        <div className="rpg-panel flex min-h-[280px] flex-col items-center justify-center px-6 text-center">
          <Users className="mb-3 h-9 w-9 text-[var(--accent-muted)]" strokeWidth={1.5} />
          <p className="font-display text-xl text-[var(--text-primary)]">
            {npcs.length === 0 ? "Nenhum NPC na crônica ainda" : "Nenhum NPC encontrado com esses filtros"}
          </p>
          <p className="mt-1 max-w-md text-sm text-[var(--text-secondary)]">
            {npcs.length === 0
              ? isStoryteller
                ? "Crie o primeiro personagem do mundo. Você decide o que a mesa vê pela Névoa de Guerra."
                : "Quando vocês encontrarem personagens na história, eles aparecerão aqui."
              : "Limpe a busca ou troque os filtros para ver todos os NPCs."}
          </p>
          {npcs.length === 0 && isStoryteller ? (
            <button
              type="button"
              onClick={openCreateModal}
              className="btn-accent mt-4 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              Criar primeiro NPC
            </button>
          ) : null}
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredNpcs.map((npc, idx) => {
            const relMeta = RELATION_META[npc.relationship];
            const isPartial = !isStoryteller && npc.visibilityState === "partial";
            const faction = !isPartial && npc.details?.factionId ? factionMap.get(npc.details.factionId) : undefined;
            return (
              <li key={npc.id} className="cv-card">
                <RpgPanel
                  interactive
                  dossierLabel={`ARQUIVO #${String(idx + 1).padStart(2, "0")}`}
                  className={cn("h-full", npc.visibilityState === "hidden" && "border-dashed")}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(npc.id)}
                    aria-label={`Abrir página de ${npc.name}`}
                    className="flex h-full w-full flex-col gap-4 p-4 text-left focus-visible:outline-offset-[-3px]"
                  >
                    <div className="flex items-start gap-4">
                      <Portrait url={npc.avatarUrl} name={npc.name} className="h-28 w-24 shrink-0 sm:h-32 sm:w-28" textClass="text-5xl" />
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-balance text-xl leading-tight font-semibold text-[var(--text-primary)]">
                            {npc.name}
                          </h3>
                          <FogSeal state={npc.visibilityState} className="shrink-0" />
                        </div>
                        <p className="text-sm text-[var(--text-secondary)]">
                          {isPartial
                            ? "[CONFIDENCIAL / ???]"
                            : npc.details?.roleTitle || npc.details?.affiliation || "Sem cargo público"}
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          <span className={cn("rounded-full border px-2 py-0.5 text-[11px] font-semibold", relMeta.badgeClass)}>
                            {relMeta.label}
                          </span>
                          <span className="rounded-full border border-[var(--border)] bg-black/30 px-2 py-0.5 text-[11px] text-[var(--text-secondary)]">
                            {STATUS_LABEL[npc.status]}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div
                      className="h-1 w-full rounded-full"
                      style={{ background: `linear-gradient(90deg, ${RELATION_COLOR[npc.relationship]}, transparent)` }}
                      aria-hidden="true"
                    />
                    <div className="mt-auto flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                        <span className="truncate">{faction ? faction.name : isPartial ? "???" : "Sem " + wikiLabels.groupLabel.toLowerCase()}</span>
                      </span>
                      <span className="shrink-0 text-[var(--accent-muted)]">Abrir página</span>
                    </div>
                  </button>
                </RpgPanel>
              </li>
            );
          })}
        </ul>
      )}

      {/* Encyclopedia drawer */}
      {selectedNpc ? (
        <DetailDrawer
          open={Boolean(selectedNpc)}
        onClose={() => setSelectedId(null)}
        title={selectedNpc?.name ?? ""}
        seed={selectedNpc?.id}
        subtitle={
          selectedNpc
            ? activeIsPartialForPlayer
              ? "[CONFIDENCIAL / ???]"
              : [selectedNpc.details?.roleTitle, selectedNpc.details?.affiliation].filter(Boolean).join(" · ") ||
                "Sem título ou afiliação pública"
            : undefined
        }
        coverFallbackIcon={<Users className="h-20 w-20" strokeWidth={1} />}
        badges={selectedNpc ? <FogSeal state={selectedFogState} /> : null}
        headerActions={
          selectedNpc && isStoryteller ? (
            <>
              <button
                type="button"
                onClick={() => {
                  if (!user) return;
                  void publishSpotlight(campaign.id, {
                    kind: "npc",
                    title: selectedNpc.name,
                    subtitle: [selectedNpc.details?.roleTitle, selectedNpc.details?.affiliation]
                      .filter(Boolean)
                      .join(" · "),
                    imageUrl: selectedNpc.avatarUrl,
                    body: selectedNpc.details?.publicBio ?? "",
                    triggeredBy: user.uid,
                  });
                  pushToast({ title: "NPC exibido para toda a mesa!", variant: "success" });
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-950/70 px-3 text-xs font-medium text-amber-200 transition hover:bg-amber-900"
              >
                <Radio className="h-3.5 w-3.5" /> Mostrar p/ mesa
              </button>
              <button
                type="button"
                onClick={() => openEditModal(selectedNpc)}
                className="inline-flex h-10 items-center rounded-xl border border-white/[0.14] bg-black/60 px-3.5 text-sm font-medium text-white transition hover:bg-black/80"
              >
                Editar
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(selectedNpc)}
                aria-label="Excluir NPC"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.14] bg-black/60 text-zinc-300 transition hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          ) : null
        }
        infoboxHeader={
          selectedNpc ? (
            <Portrait url={selectedNpc.avatarUrl} name={selectedNpc.name} className="aspect-[4/5] w-full" textClass="text-7xl" />
          ) : null
        }
        infobox={
          selectedNpc ? (
            <>
              <InfoboxRow label="Status">{STATUS_LABEL[selectedNpc.status]}</InfoboxRow>
              <InfoboxRow label="Relação com o grupo">{RELATION_META[selectedNpc.relationship].label}</InfoboxRow>
              <InfoboxRow label="Cargo / título">
                {activeIsPartialForPlayer ? "[CONFIDENCIAL / ???]" : selectedNpc.details?.roleTitle || "—"}
              </InfoboxRow>
              <InfoboxRow label={wikiLabels.affiliationLabel}>
                {activeIsPartialForPlayer ? "[CONFIDENCIAL / ???]" : selectedNpc.details?.affiliation || "—"}
              </InfoboxRow>
              <InfoboxRow label={wikiLabels.groupLabel}>
                {activeIsPartialForPlayer ? (
                  "[CONFIDENCIAL / ???]"
                ) : activeFaction ? (
                  <Link
                    href={`/c/${campaign.id}/factions?selected=${encodeURIComponent(activeFaction.id)}`}
                    className="inline-flex items-center gap-1 text-[var(--accent-muted)] underline-offset-2 hover:underline"
                  >
                    <Building2 className="h-3 w-3 shrink-0" />
                    {activeFaction.name}
                  </Link>
                ) : (
                  "—"
                )}
              </InfoboxRow>
              <InfoboxRow label={wikiLabels.locationLabel}>
                {activeIsPartialForPlayer ? (
                  "[CONFIDENCIAL / ???]"
                ) : activeLocation ? (
                  <Link
                    href={`/c/${campaign.id}/locations?selected=${encodeURIComponent(activeLocation.id)}`}
                    className="inline-flex items-center gap-1 text-[var(--accent-muted)] underline-offset-2 hover:underline"
                  >
                    <MapPin className="h-3 w-3 shrink-0" />
                    {activeLocation.name}
                  </Link>
                ) : (
                  "—"
                )}
              </InfoboxRow>
            </>
          ) : null
        }
        secrets={
          selectedNpc && isStoryteller ? (
            <SecretNotesPanel
              campaignId={campaign.id}
              entityType="npc"
              entityId={selectedNpc.id}
              entityTitle={selectedNpc.name}
            />
          ) : null
        }
      >
        {selectedNpc ? (
          <>
            {isStoryteller ? (
              <div className="space-y-2 rounded-xl border border-[var(--border)] bg-black/25 p-3">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Névoa de Guerra: o que a mesa enxerga
                </span>
                <div className="grid grid-cols-3 gap-1.5 text-xs font-semibold">
                  {(
                    [
                      { id: "hidden", label: "Oculto", icon: EyeOff },
                      { id: "partial", label: "Parcial", icon: HelpCircle },
                      { id: "revealed", label: "Revelado", icon: Eye },
                    ] as const
                  ).map((opt) => {
                    const Icon = opt.icon;
                    const active = selectedNpc.visibilityState === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => void setNpcVisibility(campaign.id, selectedNpc.id, opt.id)}
                        aria-pressed={active}
                        className={cn(
                          "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border transition",
                          active
                            ? opt.id === "hidden"
                              ? "border-zinc-500 bg-zinc-800 text-[var(--text-primary)]"
                              : opt.id === "partial"
                                ? "border-amber-500/60 bg-amber-950 text-amber-200"
                                : "border-emerald-500/60 bg-emerald-950 text-emerald-200"
                            : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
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

            {activeIsPartialForPlayer ? (
              <div className="rounded-xl border border-amber-700/50 bg-amber-950/30 p-5 text-amber-100">
                <p className="flex items-center gap-2 font-semibold">
                  <Lock className="h-4 w-4 text-amber-300" />
                  [CONFIDENCIAL / ???]
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-amber-200/80">
                  A mesa viu este personagem, mas ocupação, afiliação, conexões e história seguem protegidas pela
                  Névoa de Guerra.
                </p>
              </div>
            ) : (
              <>
                <section>
                  <h3 className="font-display mb-2 text-xl font-semibold text-[var(--text-primary)]">
                    Dossiê e história pública
                  </h3>
                  <div className="rpg-prose">
                    <MentionText
                      text={selectedNpc.details?.publicBio ?? ""}
                      targets={mentionTargets}
                      emptyFallback="Nenhuma descrição pública registrada."
                    />
                  </div>
                </section>

                {controlledLocations.length > 0 || bioMentions.length > 0 ? (
                  <section className="space-y-2">
                    <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-secondary)]">
                      <Link2 className="h-4 w-4" /> Conexões e backlinks
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {controlledLocations.map((loc) => (
                        <Link
                          key={loc.id}
                          href={`/c/${campaign.id}/locations?selected=${encodeURIComponent(loc.id)}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--accent-soft)] px-2.5 py-1 text-xs text-[var(--text-primary)] hover:border-[var(--accent)]"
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
                  </section>
                ) : null}
              </>
            )}
          </>
        ) : null}
        </DetailDrawer>
      ) : null}

      {/* Create / Edit NPC Modal (Storyteller) */}
      {editorOpen ? (
        <Modal
          open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingNpc ? `Editar ${editingNpc.name}` : "Novo NPC"}
        subtitle="Configure os dados públicos, Infobox e Névoa de Guerra."
        maxWidthClass="max-w-xl"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="btn-ghost-glass rounded-xl px-4 py-2 text-sm font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="npc-editor-form"
              disabled={saving || !name.trim()}
              className="btn-accent rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar NPC"}
            </button>
          </div>
        }
      >
        <form id="npc-editor-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Nome</label>
              <input
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Visibilidade</label>
              <select
                value={visibilityState}
                onChange={(e) => setVisibilityState(e.target.value as NpcVisibilityState)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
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
            aspect={1}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as NpcLifeStatus)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value="alive">Vivo</option>
                <option value="dead">Morto</option>
                <option value="missing">Desaparecido</option>
                <option value="torpor">{wikiLabels.incapacitatedLabel}</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Relação com o Grupo</label>
              <select
                value={relationship}
                onChange={(e) => setRelationship(e.target.value as NpcRelationship)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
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
              <label className="text-xs font-medium text-[var(--text-secondary)]">Título / Cargo</label>
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder={wikiLabels.rolePlaceholder}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                {wikiLabels.affiliationLabel}
              </label>
              <input
                type="text"
                value={affiliation}
                onChange={(e) => setAffiliation(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                {wikiLabels.groupLabel}
              </label>
              <select
                value={factionId}
                onChange={(e) => setFactionId(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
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
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                {wikiLabels.locationLabel}
              </label>
              <select
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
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
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              História / Descrição Pública (use @ para vincular)
            </label>
            <MentionTextarea
              rows={4}
              value={publicBio}
              onChange={setPublicBio}
              targets={mentionTargets}
            />
          </div>
        </form>
        </Modal>
      ) : null}
    </div>
  );
}
